import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {openDB} from '../server/db.mjs';
import {createOrder,order,transition} from '../server/orders.mjs';
import {startPayment,verifyPayment,adapter} from '../server/payments.mjs';
import {config} from '../server/config.mjs';

function fixture(t) {
  const dataDir=mkdtempSync(path.join(tmpdir(),'nova-provider-contract-'));
  const cfg={dataDir,publicDir:path.resolve('public'),paymentMode:'provider',checkoutApproved:true,production:true,publicOrigin:'https://shop.example.invalid',allowedHost:'psp.example.invalid'};
  const db=openDB(cfg);
  t.after(()=>{db.close();rmSync(dataDir,{recursive:true,force:true})});
  const u1=Number(db.prepare("INSERT INTO users(email,name,hash,role,created) VALUES('buyer@example.invalid','Fixture','not-a-login-hash','customer',?)").run(Date.now()).lastInsertRowid);
  const u2=Number(db.prepare("INSERT INTO users(email,name,hash,role,created) VALUES('other@example.invalid','Fixture','not-a-login-hash','customer',?)").run(Date.now()).lastInsertRowid);
  const who={id:u1}, other={id:u2}, v=db.prepare('SELECT id,price FROM variants ORDER BY id LIMIT 1').get();
  const make=(key='one')=>createOrder(db,cfg,who,{items:[{variantId:v.id,quantity:1}],expectedTotal:v.price,idempotencyKey:'test-'+key+'-unique'}).order;
  return {cfg,db,who,other,make};
}
test('provider contract rejects false success, stale callback and mismatched amount, settles once only',async t=>{
  const {cfg,db,who,other,make}=fixture(t),o=make();
  let starts=0,verifies=0,amount=o.total+10,ref='CONTRACT-REF-ONE';
  const gw={
    async createPayment(received,{callbackUrl,requestId}){
      starts++;assert.equal(received.total,o.total); assert.equal(callbackUrl,cfg.publicOrigin+'/api/payments/callback'); assert.ok(requestId);
      return {authority:'AUTH-ONE',redirectUrl:'https://psp.example.invalid/pay/AUTH-ONE'};
    },
    async verifyPayment({authority,order:received}){
      verifies++;assert.equal(received.id,o.id);
      return {verified:true,currency:"TOMAN", authority, amountToman:amount,reference:ref};
    }
  };
  await assert.rejects(startPayment(db,cfg,gw,other,o.id),e=>e.status===404);
  const started=await startPayment(db,cfg,gw,who,o.id);assert.equal(started.redirectUrl,'https://psp.example.invalid/pay/AUTH-ONE');
  assert.equal((await startPayment(db,cfg,gw,who,o.id)).redirectUrl,started.redirectUrl);assert.equal(starts,1);
  assert.throws(()=>transition(db,who,o.id,'cancelled'),e=>e.code==='payment_in_progress');
  await assert.rejects(verifyPayment(db,cfg,gw,{authority:'FORGED',Status:'OK'}),e=>e.status===404);
  await assert.rejects(verifyPayment(db,cfg,gw,{Authority:'AUTH-ONE',Status:'OK'}),e=>e.code==='payment_unverified');
  assert.equal(order(db,o.id,who).status,'pending_payment');
  amount=o.total;assert.equal((await verifyPayment(db,cfg,gw,{authority:'AUTH-ONE'})).verified,true);
  assert.equal(order(db,o.id,who).status,'paid');
  assert.equal((await verifyPayment(db,cfg,gw,{authority:'AUTH-ONE'})).verified,true);
  assert.equal(verifies,2);assert.equal(db.prepare("SELECT count(*) n FROM payments WHERE state='settled'").get().n,1);
});
test('untrusted redirect and unknown PSP result fail closed; repeat payment and cancel blocked',async t=>{
  const {cfg,db,who,make}=fixture(t),o=make();let calls=0;
  const gw={async createPayment(){calls++;return {authority:'AUTH-UNSAFE',redirectUrl:'https://other.example.invalid/pay'}},async verifyPayment(){throw Error('not called')}};
  await assert.rejects(startPayment(db,cfg,gw,who,o.id),e=>e.code==='gateway_unconfirmed');
  assert.equal(order(db,o.id,who).status,'pending_payment');
  await assert.rejects(startPayment(db,cfg,gw,who,o.id),e=>e.code==='payment_in_progress');
  assert.throws(()=>transition(db,who,o.id,'cancelled'),e=>e.code==='payment_in_progress');
  assert.equal(calls,1);
});
test('duplicate verified reference cannot settle a second order',async t=>{
  const {cfg,db,who,make}=fixture(t),a=make('a'),b=make('b');
  const gw={async createPayment(o){return{authority:'AUTH-'+o.id,redirectUrl:'https://psp.example.invalid/pay/'+o.id}},async verifyPayment({authority,order:o}){return{verified:true,currency:"TOMAN",authority,amountToman:o.total,reference:'DUPLICATE-REF'}}};
  await startPayment(db,cfg,gw,who,a.id);await startPayment(db,cfg,gw,who,b.id);
  await verifyPayment(db,cfg,gw,{authority:'AUTH-'+a.id});
  await assert.rejects(verifyPayment(db,cfg,gw,{authority:'AUTH-'+b.id}),e=>e.code==='gateway_unconfirmed');
  assert.equal(order(db,a.id,who).status,'paid');assert.equal(order(db,b.id,who).status,'pending_payment');
});
test('production rejects demo and HTTP; without configured adapter provider refuses startup',async ()=>{
  assert.throws(()=>config({NODE_ENV:'production',PAYMENT_MODE:'demo',PUBLIC_ORIGIN:'https://shop.example.invalid'}));
  assert.throws(()=>config({NODE_ENV:'production',PAYMENT_MODE:'disabled',PUBLIC_ORIGIN:'http://shop.example.invalid'}));
  await assert.rejects(adapter({paymentMode:'provider'}),/Missing merchant adapter/);
});

test('currency, authority, changed redirect policy and interrupted verification',async t=>{
 const {cfg,db,who,make}=fixture(t),o=make();
 const gw={createPayment:async()=>({authority:'A',redirectUrl:'https://psp.example.invalid/pay'})};
 await startPayment(db,cfg,gw,who,o.id);
 await assert.rejects(startPayment(db,{...cfg,allowedHost:'changed.example.invalid'},gw,who,o.id),{code:'gateway_redirect'});
 const verify=()=>verifyPayment(db,cfg,gw,{authority:'A',success:true});
 for(const currency of ['IRR',undefined]){
   gw.verifyPayment=async()=>({verified:true,authority:'A',reference:'R',amountToman:o.total,currency});
   await assert.rejects(verify(),{code:'payment_unverified'});
 }
 gw.verifyPayment=async()=>({verified:false,authority:'B',terminalFailure:true});
 await assert.rejects(verify(),{code:'payment_unverified'});
 gw.verifyPayment=async()=>{throw Object.assign(Error('private adapter detail'),{status:401})};
 await assert.rejects(verify(),{code:'gateway_unconfirmed',status:502});
 assert.throws(()=>transition(db,who,o.id,'cancelled'),{code:'payment_in_progress'});
 let complete;
 gw.verifyPayment=()=>new Promise(resolve=>{complete=resolve});
 const attempt=verify();
 await assert.rejects(verify(),{code:'invalid_state'});
 assert.throws(()=>transition(db,who,o.id,'cancelled'),{code:'payment_in_progress'});
 complete({verified:true,authority:'A',amountToman:o.total,currency:'TOMAN',reference:'R'});
 await attempt;
 assert.equal(order(db,o.id,who).status,'paid');
});

test('interrupted creation blocks retry and cancel, confirmed failure permits cancellation',async t=>{
 const {cfg,db,who,make}=fixture(t),a=make('first'),b=make('second');
 let stop;
 const gw={createPayment:()=>new Promise((_,reject)=>{stop=reject})};
 const pending=startPayment(db,cfg,gw,who,a.id);
 await assert.rejects(startPayment(db,cfg,gw,who,a.id),{code:'payment_in_progress'});
 assert.throws(()=>transition(db,who,a.id,'cancelled'),{code:'payment_in_progress'});
 stop(Error('offline'));
 await assert.rejects(pending,{code:'gateway_unconfirmed'});
 assert.equal(db.prepare('SELECT state FROM payments WHERE order_id=?').get(a.id).state,'unknown');
 gw.createPayment=async()=>({authority:'B',redirectUrl:'https://psp.example.invalid/pay'});
 gw.verifyPayment=async()=>({verified:false,terminalFailure:true,authority:'B'});
 await startPayment(db,cfg,gw,who,b.id);
 await assert.rejects(verifyPayment(db,cfg,gw,{authority:'B'}),{code:'payment_unverified'});
 assert.equal(transition(db,who,b.id,'cancelled').order.status,'cancelled');
});

test('offline recovery keeps unresolved attempts locked and verifies an exact provider match once',async t=>{
 const {reconcile,unresolved}=await import('../server/payments.mjs');
 const {cfg,db,who,make}=fixture(t), o=make();
 const gw={createPayment:async()=>{throw Error('interrupted')}};
 await assert.rejects(startPayment(db,cfg,gw,who,o.id));
 const [p]=unresolved(db);
 await assert.rejects(reconcile(db,cfg,gw,p.id),{code:'manual_review'});
 gw.lookupPayment=async({requestId})=>({requestId,orderNumber:o.number,amountToman:o.total+1,authority:'fixture'});
 await assert.rejects(reconcile(db,cfg,gw,p.id),{code:'manual_review'});
 assert.equal(order(db,o.id,who).status,'pending_payment');
 let calls=0;
 gw.lookupPayment=async({requestId})=>({requestId,orderNumber:o.number,amountToman:o.total,authority:'fixture'});
 gw.verifyPayment=async({authority})=>{calls++;return {authority,amountToman:o.total,currency:'TOMAN',reference:'paid-fixture',verified:true}};
 for(let i=0;i<2;i++)assert((await reconcile(db,cfg,gw,p.id)).verified);
 assert.equal(calls,1);assert.equal(unresolved(db).length,0);
 assert.equal(order(db,o.id,who).status,'paid');
});

test('field conflicts, term changes, immutable product history and private settings',async t=>{
 const {settings,getCatalog,editCatalog,changeSettings}=await import('../server/catalog.mjs');
 const {cfg,db,who}=fixture(t);
 db.prepare("INSERT INTO settings VALUES('internal','test-only')").run();
 assert.equal(settings(db,cfg).internal,undefined);
 const original=settings(db,cfg).brand;
 changeSettings(db,cfg,who,{brand:'Edited',expected:{brand:original}});
 assert.throws(()=>changeSettings(db,cfg,who,{brand:'Stale',expected:{brand:original}}),{code:'edit_conflict'});
 const v=getCatalog(db).products[0].variants[0];
 const body={items:[{variantId:v.id,quantity:1,quoteVersion:v.quoteVersion}],expectedTotal:v.price,idempotencyKey:'immutable-fixture'};
 editCatalog(db,who,'variants',v.id,{terms:'term snapshot',expected:{terms:v.terms}});
 assert.throws(()=>editCatalog(db,who,'variants',v.id,{terms:'stale',expected:{terms:v.terms}}),{code:'edit_conflict'});
 assert.throws(()=>createOrder(db,cfg,who,body),{code:'terms_changed'});
 body.items[0].quoteVersion=getCatalog(db).products[0].variants[0].quoteVersion;
 const saved=createOrder(db,cfg,who,body).order;
 assert.match(saved.items[0].details,/term snapshot/);
 assert.throws(()=>editCatalog(db,who,'variants',v.id,{productId:v.productId+1}),{code:'variant_in_use'});
});
