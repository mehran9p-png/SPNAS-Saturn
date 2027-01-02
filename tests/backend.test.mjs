import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import os from 'node:os';import path from 'node:path';import {once} from 'node:events';import {randomUUID} from 'node:crypto';import {execFileSync} from 'node:child_process';
import {makeApp} from '../server.mjs';import {config,root} from '../server/config.mjs';import {openDB} from '../server/db.mjs';import {createOrder} from '../server/orders.mjs';import {startPayment,verifyPayment} from '../server/payments.mjs';
function browser(base){let cookie='',csrf='';
 async function call(method,url,body,over={}){const headers={'Accept':'application/json',...(cookie?{Cookie:cookie}:{}),...(method==='GET'?{}:{'content-type':'application/json','x-csrf-token':csrf}),...over};const r=await fetch(base+url,{method,headers,body:method==='GET'?undefined:JSON.stringify(body||{}),redirect:'manual'});const c=r.headers.get('set-cookie');if(c)cookie=c.split(';')[0];const j=await r.json();if(j.csrfToken)csrf=j.csrfToken;return{status:r.status,...j,headers:r.headers}}
 return{get:p=>call('GET',p),post:(p,b,h)=>call('POST',p,b,h),patch:(p,b)=>call('PATCH',p,b),cookie:()=>cookie,csrf:()=>csrf}}
test('production configuration and payment gates',()=>{assert.throws(()=>config({NODE_ENV:'production'}));assert.throws(()=>config({NODE_ENV:'production',PUBLIC_ORIGIN:'https://example.test',PAYMENT_MODE:'demo'}));assert.throws(()=>config({HOST:'0.0.0.0',PAYMENT_MODE:'demo'}));assert.throws(()=>config({PAYMENT_MODE:'provider'}));assert.throws(()=>config({DATA_DIR:path.join(root,'public','private')}));assert.equal(config({}).paymentMode,'disabled')});
test('HTTP storefront lifecycle on disposable persisted database',async t=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'nova-api-test-')),cfg=config({DATA_DIR:dir,PAYMENT_MODE:'demo'});const adminPwd=randomUUID()+'xA';
 execFileSync(process.execPath,['scripts/admin.mjs','create-admin','--email','admin@example.test','--name','مدیر تست'],{cwd:root,env:{...process.env,DATA_DIR:dir,NOVA_ADMIN_PASSWORD:adminPwd,NODE_ENV:'test'}});
 const a=await makeApp(cfg);a.server.listen(0,'127.0.0.1');await once(a.server,'listening');const base='http://127.0.0.1:'+a.server.address().port;const user=browser(base),other=browser(base),admin=browser(base);let variant,orderId,items,key,orderTotal,ticketId,oldCookie;const pw=randomUUID()+'Pw';
 t.after(async()=>{a.server.closeAllConnections();await new Promise(r=>a.server.close(r));await fs.rm(dir,{recursive:true,force:true})});
 await t.test('healthy start, confirmed catalog, durations and inquiry-only products',async()=>{assert.equal((await user.get('/api/health')).ok,true);let r=await user.get('/api/bootstrap');assert.equal(r.status,200);assert.equal(r.settings.paymentMode,'demo');assert.equal(r.user,null);assert.match(r.headers.get('set-cookie'),/HttpOnly/);let chat=r.products.find(x=>x.slug==='chatgpt');assert.equal(chat.variants.length,1);
 assert.equal(r.settings.demoCatalog,false);
 assert.equal(r.products.length,10);
 assert.deepEqual(r.categories.map(c=>c.name),['هوش مصنوعی','موسیقی','گیم','محصول']);
 assert.deepEqual(Object.fromEntries(r.products.map(p=>[p.slug,p.variants.map(v=>[v.name,v.price,v.duration])])),{
  chatgpt:[['اشتراک ماهانه',1200000,'یک ماه']],gemini:[['Gemini Plus',500000,'یک ماه'],['Gemini Pro',810000,'یک ماه']],
  claude:[],perplexity:[],spotify:[],roblox:[],
  'youtube-premium':[['اشتراک ماهانه',300000,'یک ماه']],
  'apple-music':[['ترکیه',600000,'دو ماه'],['آمریکا',700000,'دو ماه']],
  surfshark:[['دوماهه',580000,'دو ماه']],windscribe:[['یک‌ساله',1760000,'یک سال']]
 });
 assert.equal(r.settings.brand,'SPNAS');assert.equal(r.categories.length,4);assert.ok(!r.categories.some(c=>['console','mobile','pc','xbox'].includes(c.slug)));assert.ok(r.articles.length>=4);variant=chat.variants[0];items=[{variantId:variant.id,quantity:2}];orderTotal=variant.price*2});
 await t.test('signup/login CSRF, origin guard, session rotation and role isolation',async()=>{let pre=user.cookie();assert.equal((await user.post('/api/register',{},{'x-csrf-token':''})).status,403);assert.equal((await user.post('/api/register',{},{origin:'https://elsewhere.test'})).status,403);let result=await user.post('/api/register',{email:'Buyer@example.test',name:'کاربر اول',password:pw,role:'admin'});assert.equal(result.status,201);assert.equal(result.user.role,'customer');assert.equal(result.user.email,'buyer@example.test');assert.notEqual(user.cookie(),pre);assert.equal((await user.get('/api/admin/summary')).status,403);
 await other.get('/api/session');await other.post('/api/register',{email:'other@example.test',name:'کاربر دوم',password:pw});await admin.get('/api/session');assert.equal((await admin.post('/api/login',{email:'admin@example.test',password:adminPwd})).user.role,'admin');assert.equal((await admin.get('/api/admin/summary')).summary.users,3)});
 await t.test('order pricing, required quote, idempotency, ownership',async()=>{key=randomUUID();let proto={items,idempotencyKey:key};assert.equal((await user.post('/api/orders',proto)).status,422);assert.equal((await user.post('/api/orders',{...proto,expectedTotal:orderTotal-1})).status,409);let r=await user.post('/api/orders',{...proto,expectedTotal:orderTotal,total:1,items:items.map(x=>({...x,price:1}))});assert.equal(r.status,201);orderId=r.order.id;assert.equal(r.order.total,orderTotal);assert.equal(r.order.status,'pending_payment');assert.equal(r.order.items[0].lineTotal,orderTotal);assert.equal((await user.post('/api/orders',{...proto,expectedTotal:orderTotal})).order.id,orderId);assert.equal((await user.post('/api/orders',{...proto,items:[{variantId:variant.id,quantity:3}],expectedTotal:orderTotal})).status,409);assert.equal((await other.get('/api/orders/'+orderId)).status,404);assert.equal((await other.post('/api/orders/'+orderId+'/payment')).status,404);assert.equal((await user.get('/api/orders')).orders.length,1)});
 await t.test('no double charge; verified demo clearly marked, admin fulfills but cannot override unpaid',async()=>{let pending=await admin.patch('/api/admin/orders/'+orderId,{status:'paid'});assert.equal(pending.status,422);let r=await user.post('/api/orders/'+orderId+'/payment');assert.equal(r.order.status,'paid');assert.equal(r.order.paymentMode,'demo');assert.equal((await user.post('/api/orders/'+orderId+'/payment')).alreadyPaid,true);assert.equal((await user.post('/api/orders/'+orderId+'/cancel')).status,409);assert.equal((await admin.patch('/api/admin/orders/'+orderId,{status:'processing'})).order.status,'processing');assert.equal((await admin.patch('/api/admin/orders/'+orderId,{status:'fulfilled',deliveryNote:'رسید تحویل آزمایشی'})).order.status,'fulfilled');assert.equal((await user.get('/api/orders/'+orderId)).order.deliveryNote,'رسید تحویل آزمایشی');assert.equal((await admin.get('/api/admin/summary')).summary.paidTotal,0);assert.equal((await admin.get('/api/admin/summary')).summary.demoPaidTotal,orderTotal);let r2=await user.post('/api/orders',{items,idempotencyKey:randomUUID(),expectedTotal:orderTotal});assert.equal((await user.post('/api/orders/'+r2.order.id+'/cancel')).order.status,'cancelled');assert.equal((await user.post('/api/orders/'+r2.order.id+'/payment')).status,409)});
 await t.test('ticket replies, privacy, close/reopen',async()=>{ticketId=(await user.post('/api/tickets',{subject:'پیگیری سفارش',message:'لطفاً وضعیت سفارش را بررسی کنید.'})).ticket.id;assert.equal((await other.get('/api/tickets/'+ticketId)).status,404);let r=await admin.post('/api/admin/tickets/'+ticketId+'/replies',{message:'تحویل ثبت شد.'});assert.equal(r.ticket.status,'answered');assert.equal(r.ticket.messages.length,2);assert.equal((await user.post('/api/tickets/'+ticketId+'/replies',{message:'سپاس'})).ticket.status,'open');await admin.patch('/api/admin/tickets/'+ticketId,{status:'closed'});assert.equal((await user.post('/api/tickets/'+ticketId+'/replies',{message:'پیام'})).status,409);assert.equal((await admin.patch('/api/admin/tickets/'+ticketId,{status:'open'})).ticket.status,'open')});
 await t.test('moderated reviews and editable products/catalog; old order retains price snapshot',async()=>{let p=await user.post('/api/products/1/reviews',{rating:4,body:'توضیحات کاربردی بود.'});assert.equal(p.status,'pending');assert.equal((await user.get('/api/products/1/reviews')).reviews.length,0);let r=await admin.get('/api/admin/reviews');assert.equal(r.reviews.length,1);await admin.patch('/api/admin/reviews/'+r.reviews[0].id,{status:'approved'});assert.equal((await user.get('/api/products/1/reviews')).reviews[0].rating,4);
 let c=(await admin.post('/api/admin/categories',{slug:'new-group',name:'دسته تازه'})).category;let product=(await admin.post('/api/admin/products',{slug:'test-demo',name:'محصول تازه',categoryId:c.id})).product;let v=(await admin.post('/api/admin/variants',{productId:product.id,name:'بسته',price:1200})).variant;assert.equal((await user.get('/api/bootstrap')).products.find(p=>p.id===product.id).variants.length,1);
 await admin.patch('/api/admin/variants/'+v.id,{active:false});assert.ok(!(await user.get('/api/bootstrap')).products.some(p=>p.id===product.id));assert.equal((await user.post('/api/orders',{items:[{variantId:v.id,quantity:1}],expectedTotal:1200,idempotencyKey:randomUUID()})).status,409);
 await admin.patch('/api/admin/variants/'+variant.id,{price:500});assert.equal((await user.get('/api/orders/'+orderId)).order.total,orderTotal);let article=(await admin.post('/api/admin/articles',{title:'راهنمای نو',slug:'brand-new',body:'متن راهنما'})).article;await admin.patch('/api/admin/articles/'+article.id,{active:false});assert.ok(!(await user.get('/api/bootstrap')).articles.some(x=>x.id===article.id));assert.equal((await admin.patch('/api/admin/settings',{brand:'فروشگاه آزمایشی'})).settings.brand,'فروشگاه آزمایشی')});
 await t.test('profile and password updates, revocation of previous session, logout',async()=>{assert.equal((await user.patch('/api/account',{name:'نام تازه'})).user.name,'نام تازه');oldCookie=user.cookie();let changed=await user.post('/api/account/password',{currentPassword:pw,newPassword:pw+'b'});assert.equal(changed.status,200);assert.notEqual(oldCookie,user.cookie());let stale=await fetch(base+'/api/orders',{headers:{cookie:oldCookie}});assert.equal(stale.status,401);await user.post('/api/logout');assert.equal((await user.get('/api/orders')).status,401);let wrong=await user.post('/api/login',{email:'buyer@example.test',password:pw});assert.equal(wrong.status,401);assert.equal((await user.post('/api/login',{email:'buyer@example.test',password:pw+'b'})).status,200)});
 await t.test('consistent live backup and schema version',async()=>{let dest=path.join(dir,'backup.sqlite');execFileSync(process.execPath,['scripts/backup.mjs',dest],{cwd:root,env:{...process.env,NODE_ENV:'test',DATA_DIR:dir}});let {DatabaseSync}=await import('node:sqlite');let backup=new DatabaseSync(dest,{readOnly:true});assert.equal(backup.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(backup.prepare('SELECT count(*) n FROM orders').get().n,2);backup.close()});
});
test('provider adapter contract using deterministic local fixture only (not real PSP)',async t=>{
 let dir=await fs.mkdtemp(path.join(os.tmpdir(),'nova-provider-test-'));let cfg={...config({DATA_DIR:dir}),paymentMode:'provider',publicOrigin:'https://store.example.test',allowedHost:'pay.example.test',checkoutApproved:true};const db=openDB(cfg);t.after(async()=>{db.close();await fs.rm(dir,{recursive:true,force:true})});db.prepare("INSERT INTO users(email,name,hash,role,created)VALUES('user@example.test','کاربر','unused','customer',0)").run();let who={id:1};const v=db.prepare('SELECT id,price FROM variants LIMIT 1').get();let o=createOrder(db,cfg,who,{items:[{variantId:v.id,quantity:1}],expectedTotal:v.price,idempotencyKey:randomUUID()}).order;
 let n=0,calls=0;let provider={async createPayment(order,{callbackUrl,requestId}){n++;assert.equal(order.total,v.price);assert.ok(requestId);assert.match(callbackUrl,/\/api\/payments\/callback$/);return{authority:'TEST-AUTHORITY',redirectUrl:'https://pay.example.test/order'}},async verifyPayment({authority,order,query}){calls++;return{verified:true,currency:"TOMAN",authority,reference:'TEST-REF',amountToman:calls===1?order.total-1:order.total}}};
 assert.equal((await startPayment(db,cfg,provider,who,o.id)).mode,'provider');assert.equal((await startPayment(db,cfg,provider,who,o.id)).redirectUrl,'https://pay.example.test/order');assert.equal(n,1);await assert.rejects(verifyPayment(db,cfg,provider,{authority:'TEST-AUTHORITY',status:'success'}),{status:409});assert.equal(db.prepare('SELECT status FROM orders WHERE id=?').get(o.id).status,'pending_payment');await verifyPayment(db,cfg,provider,{authority:'TEST-AUTHORITY'});assert.equal(db.prepare('SELECT status FROM orders WHERE id=?').get(o.id).status,'paid');await verifyPayment(db,cfg,provider,{authority:'TEST-AUTHORITY'});assert.equal(calls,2);assert.equal(db.prepare("SELECT count(*) n FROM payments WHERE state='settled'").get().n,1);
});
test('SSR links, noindex gates, static font HEAD and restart persistence',async t=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'nova-pages-test-'));let running;
 t.after(async()=>{if(running)await close();await fs.rm(dir,{recursive:true,force:true})});
 async function start(env){const a=await makeApp(config({DATA_DIR:dir,...env}));running=a.server;running.listen(0,'127.0.0.1');await once(running,'listening');return'http://127.0.0.1:'+running.address().port}
 async function close(){const s=running;running=null;s.closeAllConnections();await new Promise(r=>s.close(r))}
 let base=await start({});let headers=(await fetch(base+'/',{method:'HEAD'})).headers;assert.match(headers.get('x-robots-tag'),/noindex/);
 let page=await fetch(base+'/product/chatgpt');assert.equal(page.status,200);assert.match(await page.text(),/<link rel="canonical"[^>]+product\/chatgpt/);
 page=await fetch(base+'/blog/choose-plan');assert.match(await page.text(),/<h1>چطور اشتراک مناسب را انتخاب کنم/);
 assert.equal((await fetch(base+'/product/unknown-nova-product')).status,404);assert.match(await (await fetch(base+'/robots.txt')).text(),/^Disallow: \/$/m);assert.doesNotMatch(await (await fetch(base+'/sitemap.xml')).text(),/<loc>/);
 // Keep the complete HEAD contract on every font shipped by the storefront.
 for(const file of ['pari-regular.woff2','pari-bold.woff2','spnas-display.woff']){
  const font=await fetch(base+'/assets/fonts/'+file,{method:'HEAD'});
  assert.equal(font.status,200);
  assert.equal(font.headers.get('content-type'),file.endsWith('.woff2')?'font/woff2':'font/woff');
  assert.equal(await font.text(),'');
  assert.ok(Number(font.headers.get('content-length'))>0);
  assert.match(font.headers.get('cache-control'),/max-age/);
 }
 const u=browser(base);await u.get('/api/session');const pw=randomUUID()+'x';assert.equal((await u.post('/api/register',{name:'کاربر آزمون',email:'restart@example.test',password:pw})).status,201);
 await close();base=await start({NODE_ENV:'production',PUBLIC_ORIGIN:'https://merchant.example.test',CATALOG_CONFIRMED:'1'});assert.match(await (await fetch(base+'/robots.txt')).text(),/Sitemap: https:\/\/merchant.example.test\/sitemap.xml/);assert.match(await (await fetch(base+'/sitemap.xml')).text(),/<loc>https:\/\/merchant.example.test\/product\/chatgpt<\/loc>/);let who=browser(base);await who.get('/api/session');const signed=await who.post('/api/login',{email:'restart@example.test',password:pw});assert.equal(signed.user.email,'restart@example.test');assert.match(signed.headers.get('set-cookie'),/Secure/);
});
test('proxy identification only trusts expressly configured immediate peers',async()=>{
 const {peer}=await import('../server/security.mjs');let r={socket:{remoteAddress:'::ffff:172.18.0.1'},headers:{'x-forwarded-for':'203.0.113.1, 198.51.100.9'}};
 assert.equal(peer(r,config({TRUST_PROXY:'1'})),'172.18.0.1');assert.equal(peer(r,config({TRUST_PROXY:'1',TRUST_PROXY_IP:'172.18.0.1'})),'198.51.100.9');
 r.headers['x-forwarded-for']='invalid';assert.equal(peer(r,config({TRUST_PROXY:'1',TRUST_PROXY_IP:'172.18.0.1'})),'172.18.0.1');assert.throws(()=>config({TRUST_PROXY_IP:'*'}));
});

test('production signup needs an expiring single-use code bound to browser and address',async t=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'spnas-mail-'));
 const cfg=config({NODE_ENV:'production',PUBLIC_ORIGIN:'https://store.example.invalid',DATA_DIR:dir});
 const {server,db}=await makeApp(cfg);
 server.listen(0,'127.0.0.1');await once(server,'listening');
 t.after(async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));await fs.rm(dir,{recursive:true,force:true})});
 const base='http://127.0.0.1:'+server.address().port;
 const a=browser(base),b=browser(base);
 await a.get('/api/session');await b.get('/api/session');
 const fresh={name:'Fixture',email:'fixture@example.invalid',password:randomUUID()};
 const signup=(client,body)=>client.post('/api/register',body);
 assert.equal((await signup(a,fresh)).status,503);
 const inbox=path.join(dir,'inbox');
 cfg.registrationMailer=path.join(dir,'fake-mailer');
 await fs.writeFile(cfg.registrationMailer,'#!/bin/sh\ncat > "'+inbox+'"\n',{mode:0o700});
 const requestCode=async client=>{
   const r=await signup(client,fresh);
   assert.equal(r.status,202);assert.equal(r.verificationRequired,true);
   assert(!r.user&&!r.headers.get('set-cookie'));
   const {code,email}=JSON.parse(await fs.readFile(inbox,'utf8'));
   assert.equal(email,fresh.email);
   return code;
 };
 const code=await requestCode(a);
 assert.equal((await signup(b,{...fresh,code})).status,422);
 assert.equal((await signup(a,{...fresh,code,email:'different@example.invalid'})).status,422);
 assert.equal((await signup(a,{...fresh,code})).status,201);
 const reserved=await requestCode(b);
 db.exec('UPDATE signup_codes SET expires=0');
 assert.equal((await signup(b,{...fresh,code:reserved})).status,422);
 const second=await requestCode(b);
 assert.equal((await signup(b,{...fresh,code:second})).status,409);
 assert.equal((await signup(b,{...fresh,code:second})).status,422);
});

test('v4 migration preserves merchant visibility and a pre-upgrade backup restores independently',async t=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'spnas-upgrade-'));
 t.after(()=>fs.rm(dir,{recursive:true,force:true}));
 const cfg=config({DATA_DIR:dir});
 let db=openDB(cfg);
 db.exec("INSERT INTO categories(slug,name,icon,active) VALUES('console','کنسول','x',1); PRAGMA user_version=4;");
 db.close();
 const copy=path.join(dir,'previous.sqlite');
 execFileSync(process.execPath,['scripts/backup.mjs',copy],{cwd:root,env:{DATA_DIR:dir}});
 db=openDB(cfg);
 assert.equal(db.prepare("SELECT active FROM categories WHERE slug='console'").get().active,1);
 assert.equal(db.prepare("PRAGMA user_version").get().user_version,7);
 db.close();
 const {DatabaseSync}=await import('node:sqlite');
 const restored=new DatabaseSync(copy,{readOnly:true});
 assert.equal(restored.prepare('PRAGMA user_version').get().user_version,4);
 assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
 restored.close();
});

test('Pages export is deterministic, uses confirmed pricing and cannot enable payments',()=>{
 const snapshot=()=>JSON.parse(execFileSync(process.execPath,['scripts/export-catalog.mjs'],{cwd:root,encoding:'utf8'}));
 const data=snapshot();
 assert.deepEqual(snapshot(),data);
 assert.equal(data.settings.checkoutEnabled,false);
 assert.equal(data.settings.paymentMode,'disabled');
 assert.equal(data.settings.demoCatalog,false);
 assert.equal(data.settings.registrationEnabled,false);
 assert.equal(data.user,null);
 const offers=data.products.flatMap(p=>p.variants);
 assert.equal(offers.length,8);
 assert.equal(new Set(offers.map(v=>v.id)).size,8);
 assert.ok(offers.every(v=>v.id>100 && !v.listPrice && v.warranty.includes('روز آخر') && v.delivery.includes('۱٫۵')));
 assert.doesNotMatch(JSON.stringify(data),/نمونه|ChatGPT (Go|Plus|Pro|Business)/);
});
