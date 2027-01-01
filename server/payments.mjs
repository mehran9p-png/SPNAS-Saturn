import {zarinpal} from './zarinpal.mjs';
// The merchant implements createPayment/verifyPayment in server/gateway-custom.mjs using the PSP's official server SDK.
// This module controls amounts, order transitions, ownership and replay protection. Never trust a browser 'success' flag.
import fs from 'node:fs';import {randomUUID} from 'node:crypto';import {fail,text} from './security.mjs';import {tx,stamp,audit} from './db.mjs';import {order} from './orders.mjs';
const adapterURL=new URL('./gateway-custom.mjs',import.meta.url);
export async function adapter(cfg){if(cfg.paymentMode!=='provider')return null;if(cfg.allowedHost==='payment.zarinpal.com')return zarinpal(cfg.allowedHost,process.env.ZARINPAL_MERCHANT_ID);if(!fs.existsSync(adapterURL))throw Error('Missing merchant adapter: server/gateway-custom.mjs');const a=await import(adapterURL.href);if(typeof a.createPayment!=='function'||typeof a.verifyPayment!=='function')throw Error('Invalid gateway adapter');return a}
function checkoutURL(raw,cfg){
 const url=new URL(raw);
 if(url.protocol!=='https:'||url.host!==cfg.allowedHost||url.username||url.password)throw Error('Invalid gateway redirect');
 return url.href;
}
export async function startPayment(db,cfg,gw,w,idx){const o=order(db,idx,w);
 if(o.status==='cancelled')fail(409,'سفارش لغو شده.','invalid_state');
 if(o.status!=='pending_payment')return{order:o,mode:o.paymentMode,alreadyPaid:true};
 if(cfg.paymentMode==='disabled')fail(503,'درگاه فروشگاه هنوز فعال نیست. سفارش محفوظ است.','payment_disabled');
 if(o.paymentMode!==cfg.paymentMode)fail(409,'روش پرداخت سفارش با تنظیمات فعلی یکسان نیست؛ سفارش تازه بسازید.','mode_mismatch');
 if(cfg.paymentMode==='demo'){return tx(db,()=>{let x=order(db,idx,w);if(x.status!=='pending_payment')return{order:x,mode:'demo',alreadyPaid:true};let n=stamp();db.prepare("INSERT INTO payments(order_id,mode,state,attempt_key,reference,created,updated)VALUES(?,'demo','settled',?,?,?,?)").run(idx,randomUUID(),'DEMO-'+randomUUID(),n,n);db.prepare("UPDATE orders SET status='paid',updated=? WHERE id=?").run(n,idx);audit(db,w,'payment.demo',idx);return{order:order(db,idx,w),mode:'demo',demo:true}})}
 if(!gw||!cfg.checkoutApproved)fail(503,'فروش زنده فعال نیست.','payment_disabled');
 const reserved=tx(db,()=>{
 if(order(db,idx,w).status!=='pending_payment')fail(409,'وضعیت سفارش تغییر کرده است.','invalid_state');
 let existing=db.prepare("SELECT * FROM payments WHERE order_id=? AND state IN('creating','pending','unknown','verifying') ORDER BY id DESC LIMIT 1").get(idx);if(existing){if(existing.state==='pending'&&existing.redirect){
   try{return{redirectUrl:checkoutURL(existing.redirect,cfg)}}catch{fail(409,'نشانی پرداخت نیاز به بررسی دارد.','gateway_redirect')}
 }fail(409,'پرداخت در حال آماده‌سازی یا نیازمند بررسی است.','payment_in_progress')}
 let key=randomUUID(),n=stamp(),pid=Number(db.prepare("INSERT INTO payments(order_id,mode,state,attempt_key,created,updated)VALUES(?,'provider','creating',?,?,?)").run(idx,key,n,n).lastInsertRowid);return{pid,key}});
 if(reserved.redirectUrl)return{order:o,mode:'provider',redirectUrl:reserved.redirectUrl};
 try{let r=await gw.createPayment(o,{callbackUrl:cfg.publicOrigin+'/api/payments/callback',requestId:reserved.key});let au=text(r.authority,1,200,'شناسه پرداخت');const redirect=checkoutURL(r.redirectUrl,cfg);db.prepare("UPDATE payments SET state='pending',authority=?,redirect=?,updated=? WHERE id=?").run(au,redirect,stamp(),reserved.pid);return{order:o,mode:'provider',redirectUrl:redirect}}
 catch{db.prepare("UPDATE payments SET state='unknown',updated=? WHERE id=?").run(stamp(),reserved.pid);fail(502,'پاسخ قطعی از درگاه دریافت نشد؛ پیش از تلاش دوباره پرداخت را بررسی کنید.','gateway_unconfirmed')}}
export async function verifyPayment(db,cfg,gw,query){if(cfg.paymentMode!=='provider'||!gw)fail(404,'مسیر فعال نیست.','not_found');let authority=text(query.authority||query.Authority,1,200,'شناسه پرداخت');let p=db.prepare("SELECT * FROM payments WHERE authority=? AND mode='provider'").get(authority);
 if(!p)fail(404,'پرداخت یافت نشد.','not_found');if(p.state==='settled')return{verified:true};if(p.state!=='pending')fail(409,'نیاز به بررسی پرداخت.','invalid_state');let o=order(db,p.order_id,null,true);if(o.status!=='pending_payment')fail(409,'سفارش قابل تأیید نیست.');
 const lock=db.prepare("UPDATE payments SET state='verifying',updated=? WHERE id=? AND state='pending'").run(stamp(),p.id);if(!lock.changes)fail(409,'در حال بررسی.');try{let result=await gw.verifyPayment({authority,order:o,query});
 if(result?.verified!==true||result.authority!==authority||result.currency!=='TOMAN'||result.amountToman!==o.total){if(result?.verified===false&&result?.terminalFailure===true&&result.authority===authority){db.prepare("UPDATE payments SET state='failed',updated=? WHERE id=?").run(stamp(),p.id)}else{db.prepare("UPDATE payments SET state='pending',updated=? WHERE id=?").run(stamp(),p.id)}fail(409,'پرداخت از سمت درگاه تأیید نشد.','payment_unverified')}
 let ref=text(result.reference,1,200,'مرجع پرداخت');tx(db,()=>{const c=db.prepare("UPDATE orders SET status='paid',updated=? WHERE id=? AND status='pending_payment'").run(stamp(),p.order_id);if(c.changes!==1)fail(409,'وضعیت سفارش تغییر کرده.');db.prepare("UPDATE payments SET state='settled',reference=?,updated=? WHERE id=?").run(ref,stamp(),p.id);audit(db,null,'payment.verified',p.order_id)});return{verified:true}}
 catch(e){db.prepare("UPDATE payments SET state='pending',updated=? WHERE id=? AND state='verifying'").run(stamp(),p.id);if(e.code==='payment_unverified'&&e.status===409)fail(409,'پرداخت تأیید نشد.','payment_unverified');fail(502,'تأیید پرداخت کامل نشد.','gateway_unconfirmed')}}

// Maintenance only. Stop workers first. Never accept a manually supplied payment result.
export function unresolved(db){
 return db.prepare(`SELECT p.id,o.number,p.attempt_key,p.state,p.updated
 FROM payments p JOIN orders o ON p.order_id=o.id
 WHERE p.mode='provider' AND p.state IN ('unknown','pending','creating','verifying')
 ORDER BY p.updated`).all();
}
export async function reconcile(db,cfg,gw,id){
 const p=db.prepare("SELECT * FROM payments WHERE id=? AND mode='provider'").get(id);
 if(!p||!gw||cfg.paymentMode!=='provider')fail(409,'پرداخت قابل بررسی نیست.');
 if(p.state==='settled')return {verified:true};
 if(!['creating','unknown','verifying','pending'].includes(p.state))fail(409,'وضعیت نهایی است.');
 const o=order(db,p.order_id,null,true);
 if(o.status!=='pending_payment'||o.paymentMode!=='provider')fail(409,'وضعیت سفارش تغییر کرده است.');
 let authority=p.authority;
 if(!authority){
  if(typeof gw.lookupPayment!=='function')fail(409,'تطبیق دستی با گزارش پذیرنده لازم است. قفل حفظ شد.','manual_review');
  const match=await gw.lookupPayment({requestId:p.attempt_key,order:o});
  if(match?.requestId!==p.attempt_key||match?.orderNumber!==o.number||match?.amountToman!==o.total)
   fail(409,'تطبیق قطعی نیست.','manual_review');
  authority=text(match.authority,1,200);
 }
 tx(db,()=>{
  const r=db.prepare("UPDATE payments SET state='pending',authority=?,updated=? WHERE id=? AND state=? AND updated=?").run(authority,stamp(),id,p.state,p.updated);
  if(!r.changes)fail(409,'وضعیت تغییر کرده است.');
  audit(db,null,'payment.reconcile',id);
 });
 return verifyPayment(db,cfg,gw,{authority,Authority:authority});
}
