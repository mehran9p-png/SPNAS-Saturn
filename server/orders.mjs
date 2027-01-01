import {quoteVersion} from './catalog.mjs';
import {randomBytes} from 'node:crypto';import {fail,text,integer,digest,id} from './security.mjs';import {tx,stamp,audit} from './db.mjs';
export const iso=t=>new Date(t).toISOString();
// Hydrate only authorized headers, preserving item order with one batched read.
function hydrate(db,rows,admin){
 const byId=new Map(rows.map(r=>[r.id,{
  id:r.id,number:r.number,status:r.status,paymentMode:r.payment_mode,deliveryNote:r.delivery_note,
  total:r.total,createdAt:iso(r.created),updatedAt:iso(r.updated),items:[],
  ...(admin?{user:{id:r.user_id,email:r.email,name:r.name}}:{})
 }]));
 if(rows.length){
  const sql='SELECT order_id,details,variant_id AS variantId,product_name AS productName,variant_name AS variantName,quantity,unit_price AS unitPrice,unit_price*quantity AS lineTotal FROM order_items WHERE order_id IN ('+rows.map(()=>'?').join(',')+') ORDER BY order_id,id';
  for(const {order_id,...item} of db.prepare(sql).all(...byId.keys()))byId.get(order_id).items.push(item);
 }
 return [...byId.values()];
}
const headers=admin=>admin?'SELECT o.*,u.email,u.name FROM orders o JOIN users u ON u.id=o.user_id':'SELECT o.* FROM orders o';
export function order(db,idx,who,admin=false){
 const row=db.prepare(headers(admin)+' WHERE o.id=?'+(admin?'':' AND o.user_id=?')).get(...(admin?[idx]:[idx,who.id]));
 if(!row)fail(404,'سفارش یافت نشد.','not_found');
 return hydrate(db,[row],admin)[0];
}
export function orders(db,who,admin,offset=0){
 const rows=db.prepare(headers(admin)+(admin?'':' WHERE o.user_id=?')+' ORDER BY o.id DESC LIMIT 101 OFFSET ?').all(...(admin?[offset]:[who.id,offset]));
 return {orders:hydrate(db,rows.slice(0,100),admin),offset,hasMore:rows.length>100};
}
export function createOrder(db,cfg,who,b){if(cfg.production&&(!cfg.checkoutApproved||cfg.paymentMode!=='provider'))fail(503,'فروش زنده هنوز فعال نشده است.','catalog_unconfirmed');
 integer(b.expectedTotal,1,Number.MAX_SAFE_INTEGER,'جمع مورد انتظار');const key=text(b.idempotencyKey,8,128,'شناسه درخواست');if(!/^[a-zA-Z0-9._:-]+$/.test(key))fail(422,'شناسه درخواست معتبر نیست.');if(!Array.isArray(b.items)||!b.items.length||b.items.length>30)fail(422,'سبد خرید باید ۱ تا ۳۰ ردیف داشته باشد.');
 let items=b.items.map(x=>{if(!x||typeof x!=='object')fail(422,'ردیف سبد معتبر نیست.');return {id:integer(x.variantId),qty:integer(x.quantity,1,20,'تعداد')}}).sort((a,b)=>a.id-b.id);if(new Set(items.map(x=>x.id)).size!==items.length)fail(422,'بسته تکراری در سبد خرید.');const h=digest(JSON.stringify(items));
 return tx(db,()=>{let prev=db.prepare('SELECT id,total,request_hash FROM orders WHERE user_id=? AND request_key=?').get(who.id,key);if(prev){if(prev.request_hash!==h||prev.total!==b.expectedTotal)fail(409,'شناسه درخواست قبلاً با سبد دیگری استفاده شده.','idempotency_conflict');const saved=order(db,prev.id,who);
 for(const row of b.items)if(row.expectedUnitPrice!==undefined&&saved.items.find(x=>x.variantId===row.variantId)?.unitPrice!==row.expectedUnitPrice)fail(409,'قیمت‌های درخواست با سفارش ثبت‌شده یکسان نیست.','idempotency_conflict');
 return{order:saved,replayed:true}}
 let lines=items.map(x=>{let r=db.prepare('SELECT v.id,p.name AS productName,v.name AS variantName,v.price,v.duration,v.access_type,v.delivery,v.warranty,v.terms FROM variants v JOIN products p ON p.id=v.product_id JOIN categories c ON c.id=p.category_id WHERE v.id=? AND v.active=1 AND p.active=1 AND c.active=1').get(x.id);if(!r)fail(409,'یکی از بسته‌ها دیگر قابل سفارش نیست.','unavailable');const quoted=b.items.find(i=>i.variantId===x.id);
 if(quoted.quoteVersion!==undefined&&quoted.quoteVersion!==quoteVersion({...r,name:r.variantName,accessType:r.access_type}))
   fail(409,'شرایط بسته تغییر کرده است. دوباره بررسی کنید.','terms_changed');
 if(quoted.expectedUnitPrice!==undefined&&integer(quoted.expectedUnitPrice)!==r.price)fail(409,'قیمت بسته تغییر کرده است.','price_changed');
 return{...r,quantity:x.qty}});
 let total=lines.reduce((n,x)=>n+x.price*x.quantity,0);if(!Number.isSafeInteger(total))fail(422,'مجموع سفارش معتبر نیست.');if(b.expectedTotal!==undefined&&b.expectedTotal!==total)fail(409,'قیمت سبد تغییر کرده؛ دوباره بررسی کنید.','price_changed');
 let now=stamp(),idx=Number(db.prepare("INSERT INTO orders(number,user_id,status,payment_mode,total,request_key,request_hash,created,updated)VALUES(?,?,'pending_payment',?,?,?,?,?,?)").run('NV-'+randomBytes(6).toString('hex').toUpperCase(),who.id,cfg.paymentMode,total,key,h,now,now).lastInsertRowid);
 for(let l of lines)db.prepare('INSERT INTO order_items(order_id,variant_id,product_name,variant_name,quantity,unit_price,details)VALUES(?,?,?,?,?,?,?)').run(idx,l.id,l.productName,l.variantName,l.quantity,l.price,
 [l.duration && 'اعتبار: '+l.duration,l.access_type && 'دسترسی: '+l.access_type,l.delivery && 'تحویل: '+l.delivery,l.warranty && 'ضمانت: '+l.warranty,l.terms && 'شرایط: '+l.terms].filter(Boolean).join(' · '));
 audit(db,who,'order.create',idx);return{order:order(db,idx,who),replayed:false}})}
export function transition(db,who,idx,to,admin=false,note){return tx(db,()=>{const o=order(db,idx,who,admin);if(!['processing','fulfilled','cancelled'].includes(to)||(!admin&&to!=='cancelled'))fail(422,'وضعیت مجاز نیست.');if(note!==undefined&&!admin)fail(403,'عدم دسترسی.');const deliveryNote=note!==undefined?text(note,0,2000,'یادداشت تحویل'):o.deliveryNote;if(o.status===to){if(note!==undefined){db.prepare('UPDATE orders SET delivery_note=?,updated=? WHERE id=?').run(deliveryNote,stamp(),idx);audit(db,who,'order.note',idx)}return{order:order(db,idx,who,admin)}};
 const transitions={pending_payment:['cancelled'],paid:['processing'],processing:['fulfilled']};if(!(transitions[o.status]||[]).includes(to))fail(409,'این تغییر وضعیت مجاز نیست.','invalid_state');
 if(to==='cancelled'&&db.prepare("SELECT id FROM payments WHERE order_id=? AND state IN('creating','pending','unknown','verifying')").get(idx))fail(409,'پرداخت در جریان یا نیازمند بررسی است؛ اکنون قابل لغو نیست.','payment_in_progress');
 db.prepare('UPDATE orders SET status=?,delivery_note=?,updated=? WHERE id=?').run(to,deliveryNote,stamp(),idx);audit(db,who,'order.'+to,idx);return{order:order(db,idx,who,admin)}})}
