import test from 'node:test';
import assert from 'node:assert/strict';
import {zarinpal} from '../server/zarinpal.mjs';
import {openDB} from '../server/db.mjs';
import {getCatalog,editCatalog} from '../server/catalog.mjs';
import {createOrder,order} from '../server/orders.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';

test('Zarinpal: fixed host, rial conversion, repeat verification and failures', async()=>{
 const merchant='12345678-1234-1234-1234-123456789012', authority='A'+'0'.repeat(35);
 const data={code:100,authority,ref_id:123};
 const gw=zarinpal('payment.zarinpal.com',merchant,async(url,opts)=>{
   const body=JSON.parse(opts.body);
   assert.equal(body.merchant_id,merchant);
   assert.equal(body.amount,120000);
   assert.equal(opts.redirect,'error');
   assert.equal(url,'https://payment.zarinpal.com/pg/v4/payment/'+(body.authority?'verify':'request')+'.json');
   if(!body.authority)assert.equal(body.currency,'IRR');
   return {ok:true,json:async()=>({data})};
 });
 const order={number:'NV-TEST',total:12000};
 assert.throws(()=>zarinpal('wrong',merchant));
 assert.throws(()=>zarinpal('payment.zarinpal.com',''));
 assert.equal((await gw.createPayment(order,{callbackUrl:'https://example.invalid/api/payments/callback'})).redirectUrl,'https://payment.zarinpal.com/pg/StartPay/'+authority);
 for(const code of [100,101]){
   data.code=code;
   assert.equal((await gw.verifyPayment({order,authority})).amountToman,12000);
 }
 data.amount=1;
 await assert.rejects(gw.verifyPayment({order,authority}));
 data.code=-50;
 assert.equal((await gw.verifyPayment({order,authority})).verified,false);
});
test('Offer terms persist with order, paid rankings exclude demo and pending orders',t=>{
 const cfg={dataDir:mkdtempSync(path.join(tmpdir(),'nova-meta-')),publicDir:path.resolve('public'),paymentMode:'provider',checkoutApproved:true};
 const db=openDB(cfg);
 t.after(()=>{db.close();rmSync(cfg.dataDir,{recursive:true,force:true})});
 const user={id:Number(db.prepare("INSERT INTO users(email,name,hash,role,created) VALUES('test@example.invalid','Test','x','customer',1)").run().lastInsertRowid)};
 const v=getCatalog(db).products[0].variants[0];
 assert.throws(()=>editCatalog(db,user,'variants',v.id,{listPrice:v.price}));
 editCatalog(db,user,'variants',v.id,{duration:'ماهانه',listPrice:v.price+500,delivery:'دو روز',accessType:'شخصی',warranty:'آزمایشی'});
 const o=createOrder(db,cfg,user,{items:[{variantId:v.id,quantity:1}],expectedTotal:v.price,idempotencyKey:'nova-details-001'}).order;
 editCatalog(db,user,'variants',v.id,{duration:'سالانه'});
 assert.match(order(db,o.id,user).items[0].details,/ماهانه/);
 const rank=()=>getCatalog(db).products[0].salesRank;
 assert.equal(rank(),0);
 db.exec("UPDATE orders SET payment_mode='demo',status='paid'");
 assert.equal(rank(),0);
 db.exec("UPDATE orders SET payment_mode='provider'");
 assert.equal(rank(),1);
});
