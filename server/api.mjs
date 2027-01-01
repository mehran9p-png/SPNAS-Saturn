import {verifySignup} from './registration.mjs';
import {auth,checkCSRF,readSession,refresh,packSession,limit,peer,jsonBody,fail,text,email,pwd,makeHash,matches,integer,id} from './security.mjs';
import {getCatalog,settings,changeSettings,editCatalog,catalogKinds} from './catalog.mjs';import {createOrder,order,orders,transition,iso} from './orders.mjs';import {tickets,ticket,reply,createTicket,setTicket} from './tickets.mjs';import {startPayment,verifyPayment} from './payments.mjs';import {audit,stamp,tx} from './db.mjs';
const offset=(u)=>{let o=u.searchParams.get('offset');return o===null?0:integer(/^\d{1,8}$/.test(o)?Number(o):-1,0,99999999,'صفحه')};
const reviewPage=(rs,admin=false)=>({reviews:rs.slice(0,100).map(r=>reviewShape(r,admin)),hasMore:rs.length>100});
const num=(db,sql)=>db.prepare(sql).get().n;
function reviewShape(r,admin=false){return{id:r.id,productId:r.product_id,...(admin?{name:r.name?.trim().split(/\s+/)[0]||'مشتری'}:{}),rating:r.rating,body:r.body,createdAt:iso(r.created),...(admin?{status:r.status}:{})}}
export async function api(db,cfg,gw,req,res,u){const method=req.method,p=u.pathname,ip=peer(req,cfg);
 if(p==='/api/health'&&method==='GET'){db.prepare('SELECT 1').get();return{ok:true}}
 limit(db,'api:'+ip,950,60000);
 if(p==='/api/payments/callback'&&method==='GET'){limit(db,'callbacks:'+ip,90,60000);
   let confirmed=false;
   try {
     await verifyPayment(db,cfg,gw,Object.fromEntries(u.searchParams));
     confirmed=true;
   } catch(error) {
     if(cfg.allowedHost!=='payment.zarinpal.com' || !['gateway_unconfirmed','payment_unverified','invalid_state'].includes(error.code)) throw error;
   }
   res.statusCode=303;
   res.setHeader('Location',cfg.publicOrigin+'/#/orders'+(confirmed?'':'?payment=review'));
   return{confirmed}}
 let s=readSession(db,req);if(['GET','HEAD'].includes(method)&&['/api/bootstrap','/api/session'].includes(p)&&!s){limit(db,'sessions:'+ip,160,3600000);s=refresh(db,res,cfg,null)}
 if(p==='/api/bootstrap'&&method==='GET')return{...getCatalog(db),settings:settings(db,cfg),...packSession(s)};
 if(p==='/api/session'&&method==='GET')return packSession(s);
 let isWrite=['POST','PATCH','DELETE','PUT'].includes(method),b={};if(isWrite){checkCSRF(req,cfg,s);limit(db,'write:'+ip,240,60000);b=await jsonBody(req,method==='PATCH'&&s?.user?.role==='admin'?262144:65536)}
 // Reading a body and deriving a password both yield to other requests.
 const recheck=()=>{s=readSession(db,req);checkCSRF(req,cfg,s)};
 if(isWrite)recheck();
 if(p==='/api/register'&&method==='POST'){limit(db,'register:'+ip,12,3600000);const e=email(b.email),n=text(b.name,2,80,'نام');
 pwd(b.password);
 if(!await verifySignup(db,cfg,s,e,b.code)){res.statusCode=202;return {verificationRequired:true}}
 const h=await makeHash(b.password);recheck();
 if(db.prepare('SELECT 1 FROM users WHERE email=?').get(e))fail(409,'این ایمیل قابل ثبت نیست.','email_in_use');return tx(db,()=>{recheck();let uid=Number(db.prepare("INSERT INTO users(email,name,hash,role,created)VALUES(?,?,?,'customer',?)").run(e,n,h,stamp()).lastInsertRowid);res.statusCode=201;return packSession(refresh(db,res,cfg,s,uid))})}
 if(p==='/api/login'&&method==='POST'){limit(db,'login-ip:'+ip,50,900000);const e=email(b.email);limit(db,'login-combo:'+ip+':'+e,12,900000);let who=db.prepare('SELECT id,hash FROM users WHERE email=?').get(e);const valid=await matches(b.password,who?.hash);return tx(db,()=>{recheck();if(!valid||!who||db.prepare('SELECT hash FROM users WHERE id=?').get(who.id)?.hash!==who.hash)fail(401,'ایمیل یا رمز فروشگاه صحیح نیست.','invalid_credentials');return packSession(refresh(db,res,cfg,s,who.id))})}
 if(p==='/api/logout'&&method==='POST')return packSession(refresh(db,res,cfg,s,null));
 if(p==='/api/account'&&method==='PATCH'){const who=auth(s),name=text(b.name,2,80,'نام');db.prepare('UPDATE users SET name=? WHERE id=?').run(name,who.id);audit(db,who,'account.profile',who.id);return{user:{...who,name},csrfToken:s.csrf}}
 if(p==='/api/account/password'&&method==='POST'){const who=auth(s);limit(db,'pwd:'+who.id,10,3600000);const prior=db.prepare('SELECT hash FROM users WHERE id=?').get(who.id)?.hash;if(!prior||!await matches(b.currentPassword,prior))fail(403,'رمز فعلی صحیح نیست.','wrong_password');const hash=await makeHash(b.newPassword);return tx(db,()=>{recheck();if(!db.prepare('UPDATE users SET hash=? WHERE id=? AND hash=?').run(hash,who.id,prior).changes)fail(409,'رمز قبلاً تغییر کرده؛ دوباره وارد شوید.','stale_credentials');db.prepare('DELETE FROM sessions WHERE user_id=?').run(who.id);audit(db,who,'account.password_changed',who.id);return packSession(refresh(db,res,cfg,null,who.id))})}
 let m=p.match(/^\/api\/products\/(\d+)\/reviews$/);if(m){let idx=id(m[1]);if(!db.prepare('SELECT p.id FROM products p JOIN categories c ON c.id=p.category_id WHERE p.id=? AND p.active=1 AND c.active=1').get(idx))fail(404,'محصول یافت نشد.','not_found');
 if(method==='GET')return reviewPage(db.prepare("SELECT id,product_id,body,rating,created FROM reviews r WHERE product_id=? AND status='approved' ORDER BY r.id DESC LIMIT 101 OFFSET ?").all(idx,offset(u)));
 if(method==='POST'){let who=auth(s);limit(db,'review:'+who.id,10,3600000);let rating=integer(b.rating,1,5),body=text(b.body,2,2000,'دیدگاه');db.prepare("INSERT INTO reviews(product_id,user_id,rating,body,status,created)VALUES(?,?,?,?,'pending',?) ON CONFLICT(product_id,user_id) DO UPDATE SET rating=excluded.rating,body=excluded.body,status='pending',created=excluded.created").run(idx,who.id,rating,body,stamp());return{status:'pending'}}}
 if(p==='/api/orders'&&method==='POST'){let who=auth(s);limit(db,'orders:'+who.id,50,3600000);if(cfg.production&&Array.isArray(b.items)&&b.items.some(x=>!x?.quoteVersion))fail(409,'برای بررسی شرایط، سبد را تازه کنید.','terms_changed');
 let r=createOrder(db,cfg,who,b);res.statusCode=r.replayed?200:201;return r}
 if(p==='/api/orders'&&method==='GET')return orders(db,auth(s),false,offset(u));
 m=p.match(/^\/api\/orders\/(\d+)(?:\/(payment|cancel))?$/);if(m){let who=auth(s),idx=id(m[1]);if(method==='GET'&&!m[2])return{order:order(db,idx,who)};if(method==='POST'&&m[2]==='payment'){limit(db,'pay:'+who.id,30,600000);return startPayment(db,cfg,gw,who,idx)}if(method==='POST'&&m[2]==='cancel')return transition(db,who,idx,'cancelled')}
 if(p==='/api/tickets'&&method==='GET')return tickets(db,auth(s),false,offset(u));
 if(p==='/api/tickets'&&method==='POST'){const who=auth(s);limit(db,'ticket:'+who.id,20,3600000);res.statusCode=201;return createTicket(db,who,b)}
 m=p.match(/^\/api\/tickets\/(\d+)(?:\/(replies))?$/);if(m){let who=auth(s),idx=id(m[1]);if(method==='GET'&&!m[2])return{ticket:ticket(db,who,idx)};if(method==='POST'&&m[2]){limit(db,'reply:'+who.id,60,3600000);return reply(db,who,idx,b)}}
 if(p.startsWith('/api/admin/')){let who=auth(s,true);let [cat,raw,action,...extra]=p.slice(11).split('/');if(extra.length)fail(404,'یافت نشد.','not_found');let idx=raw?id(raw):null;
 if(cfg.production&&method==='PATCH'&&(catalogKinds.includes(cat)||cat==='settings')&&!b.expected)
  fail(409,'صفحه را برای دریافت نسخهٔ تازه بارگذاری کنید.','edit_conflict');
 if(cat==='summary'&&!idx&&method==='GET')return{summary:{users:num(db,'SELECT count(*) n FROM users'),products:num(db,'SELECT count(*) n FROM products'),orders:num(db,'SELECT count(*) n FROM orders'),tickets:num(db,'SELECT count(*) n FROM tickets'),pendingOrders:num(db,"SELECT count(*) n FROM orders WHERE status='pending_payment'"),openTickets:num(db,"SELECT count(*) n FROM tickets WHERE status='open'"),paidTotal:num(db,"SELECT coalesce(sum(total),0) n FROM orders WHERE status IN('paid','processing','fulfilled') AND payment_mode='provider'"),demoPaidTotal:num(db,"SELECT coalesce(sum(total),0) n FROM orders WHERE status IN('paid','processing','fulfilled') AND payment_mode='demo'")}};
 if(cat==='settings'&&!idx&&method==='GET')return{settings:settings(db,cfg)};if(cat==='settings'&&!idx&&method==='PATCH')return changeSettings(db,cfg,who,b);
 if(catalogKinds.includes(cat)&&!action){if(!idx&&method==='GET')return{[cat]:getCatalog(db,true)[cat]};if(!idx&&method==='POST'){res.statusCode=201;return editCatalog(db,who,cat,null,b)};if(idx&&method==='PATCH')return editCatalog(db,who,cat,idx,b)}
 if(cat==='orders'&&!action){if(method==='GET')return idx?{order:order(db,idx,who,true)}:orders(db,who,true,offset(u));if(idx&&method==='PATCH')return transition(db,who,idx,b.status,true,b.deliveryNote)}
 if(cat==='tickets'){if(!action&&method==='GET')return idx?{ticket:ticket(db,who,idx,true)}:tickets(db,who,true,offset(u));if(idx&&!action&&method==='PATCH')return setTicket(db,who,idx,b.status);if(idx&&action==='replies'&&method==='POST')return reply(db,who,idx,b,true)}
 if(cat==='reviews'&&!action){if(!idx&&method==='GET')return reviewPage(db.prepare('SELECT r.*,u.name FROM reviews r JOIN users u ON u.id=r.user_id ORDER BY r.id DESC LIMIT 101 OFFSET ?').all(offset(u)),true);if(idx&&method==='PATCH'){if(!['approved','rejected'].includes(b.status))fail(422,'وضعیت نامعتبر.');return tx(db,()=>{
 const current=db.prepare('SELECT body,rating,status FROM reviews WHERE id=?').get(idx);
 if(b.expected && current && ['body','rating','status'].some(k=>current[k]!==b.expected[k]))fail(409,'دیدگاه تغییر کرده است؛ فهرست را تازه کنید.','stale_review');
 let result=db.prepare('UPDATE reviews SET status=? WHERE id=?').run(b.status,idx);if(!result.changes)fail(404,'دیدگاه یافت نشد.','not_found');audit(db,who,'review.'+b.status,idx);return{status:b.status}})}}}
 fail(404,'مسیر یافت نشد.','not_found')}
