import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,symlinkSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {config} from '../server/config.mjs';
import {makeApp} from '../server.mjs';
import {api} from '../server/api.mjs';
import {digest,peer} from '../server/security.mjs';
import {orders,createOrder} from '../server/orders.mjs';
import {tickets} from '../server/tickets.mjs';

async function setup(t){
 const dataDir=mkdtempSync(path.join(os.tmpdir(),'nova-release-'));
 const cfg={...config({DATA_DIR:dataDir}),publicDir:path.join(dataDir,'site')};
 mkdirSync(cfg.publicDir);
 const {db,server}=await makeApp(cfg);
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port;
 t.after(async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));rmSync(dataDir,{recursive:true,force:true})});
 db.exec("INSERT INTO users(email,name,hash,role,created)VALUES('user@example.test','Test','unused','customer',0),('admin@example.test','Admin','unused','admin',0)");
 const headersFor=async id=>{
   const res=await fetch(base+'/api/session');
   const cookie=res.headers.get('set-cookie').split(';')[0];
   db.prepare('UPDATE sessions SET user_id=? WHERE hash=?').run(id,digest(cookie.split('=')[1]));
   return {cookie,'x-csrf-token':(await res.json()).csrfToken,'content-type':'application/json'};
 };
 const customer=await headersFor(1),admin=await headersFor(2);
 const send=(url,body,headers=customer,method='POST')=>fetch(base+'/api/'+url,{method,headers,body:JSON.stringify(body)});
 return {base,db,cfg,send,customer,admin};
}
test('demo origin, explicit peer and provider gates',()=>{
 for(const env of [{PAYMENT_MODE:'demo',PUBLIC_ORIGIN:'https://example.test'},{PAYMENT_MODE:'demo',TRUST_PROXY:'1'},{PAYMENT_MODE:'provider',PUBLIC_ORIGIN:'https://example.test',PAYMENT_ALLOWED_HOST:'psp.example.test'}])assert.throws(()=>config(env));
 assert.equal(peer({socket:{remoteAddress:'127.0.0.1'},headers:{'x-forwarded-for':'192.0.2.4'}},config({TRUST_PROXY:'1',TRUST_PROXY_IP:'192.0.2.1'})),'127.0.0.1');
});
test('session revoked while body is awaiting completion cannot write',async t=>{
 const {db,cfg,customer,send,base}=await setup(t);
 const req={headers:customer,socket:{remoteAddress:'127.0.0.1'},method:'PATCH',
 async *[Symbol.asyncIterator](){
   assert.equal((await send('logout',{})).status,200);
   yield Buffer.from(JSON.stringify({name:'stale name'}));
 }};
 await assert.rejects(api(db,cfg,null,req,{},new URL(base+'/api/account')),{code:'csrf'});
 assert.equal(db.prepare('SELECT name FROM users WHERE id=1').get().name,'Test');
});
test('invalid JSON, size and media type rejected before mutation',async t=>{
 const {customer,base}=await setup(t);
 for(const [body,status,type] of [['',400],['{',400],['[]',400],[Buffer.from([255]),400],['x'.repeat(65537),413],['{}',415,'application/jsonx']]){
  const r=await fetch(base+'/api/logout',{method:'POST',headers:{...customer,'content-type':type||'application/json'},body});
  assert.equal(r.status,status);
 }
});
test('equal totals with changed lines, key replay, and exact page boundary',async t=>{
 const {db,cfg}=await setup(t),who={id:1};
 const rows=db.prepare('SELECT id,price FROM variants ORDER BY id LIMIT 2').all();
 const b={idempotencyKey:'release-order',expectedTotal:rows[0].price+rows[1].price,items:rows.map(x=>({variantId:x.id,quantity:1,expectedUnitPrice:x.price}))};
 const change=db.prepare('UPDATE variants SET price=price+? WHERE id=?');
 change.run(1,rows[0].id);change.run(-1,rows[1].id);
 assert.throws(()=>createOrder(db,cfg,who,b),{code:'price_changed'});
 b.items[0].expectedUnitPrice++;b.items[1].expectedUnitPrice--;
 createOrder(db,cfg,who,b);
 assert.throws(()=>createOrder(db,cfg,who,{...b,expectedTotal:b.expectedTotal+1}),{code:'idempotency_conflict'});
 assert.throws(()=>createOrder(db,cfg,who,{...b,items:b.items.map((x,i)=>({...x,expectedUnitPrice:x.expectedUnitPrice+(i?1:-1)}))}),{code:'idempotency_conflict'});
 for(let i=1;i<=100;i++){
  if(i>1)createOrder(db,cfg,who,{...b,idempotencyKey:'release-key-'+i});
  db.exec("INSERT INTO tickets(user_id,subject,status,created,updated) VALUES(1,'Test','open',0,0)");
 }
 for(const read of [orders,tickets])assert.equal(read(db,who,false).hasMore,false);
 db.exec("INSERT INTO tickets(user_id,subject,status,created,updated) VALUES(1,'Test','open',0,0)");
 assert.equal(tickets(db,who,false).hasMore,true);
 assert.equal(tickets(db,who,false,100).tickets[0].id,1);
});
test('stale moderation rejected, archive hides listing, editor content rendered as text',async t=>{
 const {send,base,admin,customer,cfg}=await setup(t);
 const review={rating:4,body:'first'};
 await send('products/1/reviews',review);
 await send('products/1/reviews',{...review,body:'updated'});
 const patch=(p,b)=>send('admin/'+p,b,admin,'PATCH');
 assert.equal((await patch('reviews/1',{status:'approved',expected:{...review,status:'pending'}})).status,409);
 assert.equal((await fetch(base+'/api/products/1/reviews').then(r=>r.json())).reviews.length,0);
 assert.equal((await patch('reviews/1',{status:'approved',expected:{...review,status:'pending',body:'updated'}})).status,200);
 for(const p of ['settings','products/1','articles/1','orders/1','reviews/1','tickets/1'])assert.equal((await send('admin/'+p,{},customer,'PATCH')).status,403);
 const html='<strong>Only text</strong>';
 const article=(await (await send('admin/articles',{title:html,body:html,slug:'test-article'},admin)).json()).article;
 await patch('settings',{brand:html});
 await patch('products/1',{name:html});
 // Temporary public shell used only by the isolated fixture.
 writeFileSync(path.join(cfg.publicDir,'index.html'),'<title>old</title><main></main>');
 assert.equal((await fetch(base+'/product/chatgpt')).status,500,'incomplete template must fail closed');
 writeFileSync(path.join(cfg.publicDir,'index.html'),'<title>old</title><meta name="description" content="old"><main></main>');
 for(const url of ['/product/chatgpt','/blog/test-article']){const doc=await fetch(base+url).then(r=>r.text());assert.ok(doc.includes('&lt;strong&gt;Only text'));assert.ok(!doc.includes(html));}
 assert.ok(article.id);
 await patch('articles/'+article.id,{active:false});
 assert.equal((await fetch(base+'/blog/test-article')).status,404);
});
test('SSR and static assets reject external links, backup rejects dangling link',async t=>{
 const {base,cfg}=await setup(t);
 const external=path.join(cfg.dataDir,'outside.html');
 writeFileSync(external,'private');
 symlinkSync(external,path.join(cfg.publicDir,'index.html'));
 for(const url of ['/','/product/chatgpt','/server.mjs','/.env','/store.sqlite'])assert.equal((await fetch(base+url)).status,404);
 const target=path.join(cfg.dataDir,'new.sqlite'),dest=target+'.link';
 symlinkSync(target,dest);
 const run=spawnSync(process.execPath,['scripts/backup.mjs',dest],{env:{DATA_DIR:cfg.dataDir},encoding:'utf8'});
 assert.match(run.stderr,/NEW backup/);assert.equal(existsSync(target),false);
});
