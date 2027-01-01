import {isIP} from 'node:net';import {randomBytes,createHash,timingSafeEqual,scrypt as sc} from 'node:crypto';import {promisify} from 'node:util';
const scrypt=promisify(sc), opts={N:32768,r:8,p:1,maxmem:64*1024*1024}, cookie='nova_sid', ttl=86400000*7;let activeHashes=0;
export const fail=(status,error,code='invalid_request')=>{throw Object.assign(new Error(error),{status,code})};
export const digest=s=>createHash('sha256').update(s).digest('hex');
export const token=()=>randomBytes(32).toString('base64url');
export function text(v,min,max,label='مقدار'){if(typeof v!=='string')fail(422,label+' معتبر نیست.');v=v.trim();if(v.length<min||v.length>max||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v))fail(422,'طول یا قالب '+label+' معتبر نیست.');return v}
export function email(v){v=text(v,3,254,'ایمیل').toLowerCase();if(!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i.test(v))fail(422,'نشانی ایمیل معتبر نیست.');return v}
export function pwd(v){if(typeof v!=='string'||v.length<10||v.length>128)fail(422,'رمز فروشگاه باید بین ۱۰ تا ۱۲۸ نویسه باشد.');return v}
async function derive(v,salt){if(activeHashes>=6)fail(503,'لطفاً چند لحظه بعد تلاش کنید.','busy');activeHashes++;try{return await scrypt(v,salt,64,opts)}finally{activeHashes--}}
export async function makeHash(v){const salt=randomBytes(16).toString('hex');return 's1:'+salt+':'+(await derive(pwd(v),salt)).toString('hex')}
const dummy='s1:'+'0'.repeat(32)+':'+'0'.repeat(128);
export async function matches(v,stored){if(typeof v!=='string'||v.length>128)return false;const [,salt,key]=(stored||dummy).split(':');const a=await derive(v,salt),b=Buffer.from(key,'hex');return b.length===a.length&&timingSafeEqual(a,b)&&!!stored}
export function integer(v,min=1,max=Number.MAX_SAFE_INTEGER,label='عدد'){if(!Number.isSafeInteger(v)||v<min||v>max)fail(422,label+' معتبر نیست.');return v}
export function id(v){const s=String(v);return /^[1-9]\d{0,14}$/.test(s)?Number(s):fail(404,'یافت نشد.','not_found')}
export function slug(v){v=text(v,1,100,'نامک');if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v))fail(422,'نامک فقط حروف کوچک انگلیسی، عدد و خط تیره است.');return v}
export function media(v){v=text(v,0,500,'نشانی تصویر');if(!v)return '';if(/^\/assets\/(?!.*\.\.)[\w/.-]+\.(?:png|jpe?g|webp|gif|avif|svg)$/i.test(v))return v;fail(422,'تصویر باید از مسیر محلی /assets/ باشد.')}
export function bit(v){if(typeof v==='boolean')return +v;if(v===0||v===1)return v;fail(422,'مقدار باید بله یا خیر باشد.')}
export function limit(db,key,max,period){const now=Date.now();const rec=db.prepare('INSERT INTO limits(key,n,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET n=CASE WHEN expires<=? THEN 1 ELSE n+1 END, expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING n').get(digest(key),now+period,now,now);if(rec.n>max)fail(429,'تعداد درخواست‌ها زیاد است؛ کمی بعد تلاش کنید.','rate_limited')}
function normalizedIP(s){if(typeof s!=='string'||!isIP(s))return '';const v=s.toLowerCase();return v.startsWith('::ffff:')&&isIP(v.slice(7))===4?v.slice(7):v}
export function peer(req,cfg){const ip=normalizedIP(req.socket.remoteAddress)||'unknown';if(cfg.trustProxy&&(cfg.proxyIp?ip===normalizedIP(cfg.proxyIp):ip==='127.0.0.1'||ip==='::1')){const xs=String(req.headers['x-forwarded-for']||'').split(',');return normalizedIP(xs.at(-1)?.trim())||ip}return ip}
export function readSession(db,req){const raw=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1);if(!raw||!/^[a-zA-Z0-9_-]{43}$/.test(raw))return null;
 const s=db.prepare('SELECT s.hash,s.csrf,s.expires,u.id,u.name,u.email,u.role FROM sessions s LEFT JOIN users u ON u.id=s.user_id WHERE s.hash=? AND s.expires>?').get(digest(raw),Date.now());return s?{hash:s.hash,csrf:s.csrf,user:s.id?{id:s.id,name:s.name,email:s.email,role:s.role}:null}:null}
export function refresh(db,res,cfg,prev,userId=null){const raw=token(),csrf=token();if(prev)db.prepare('DELETE FROM sessions WHERE hash=?').run(prev.hash);
 db.prepare('INSERT INTO sessions(hash,csrf,user_id,expires)VALUES(?,?,?,?)').run(digest(raw),csrf,userId,Date.now()+ttl);
 res.setHeader('Set-Cookie',cookie+'='+raw+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+Math.floor(ttl/1000)+(cfg.secureCookies?'; Secure':''));
 return{hash:digest(raw),csrf,user:userId?db.prepare('SELECT id,name,email,role FROM users WHERE id=?').get(userId):null}}
export const packSession=s=>({user:s.user,csrfToken:s.csrf});
export function checkCSRF(req,cfg,session){if(req.headers.origin&&req.headers.origin!==cfg.publicOrigin)fail(403,'منشأ درخواست مجاز نیست.','origin');if(req.headers['sec-fetch-site']==='cross-site')fail(403,'درخواست مجاز نیست.','origin');const inToken=req.headers['x-csrf-token'];if(!session||typeof inToken!=='string'||inToken.length!==43||inToken!==session.csrf)fail(403,'نشست را تازه‌سازی کنید.','csrf')}
export function auth(s,admin=false){if(!s?.user)fail(401,'ابتدا وارد حساب فروشگاه شوید.','unauthorized');if(admin&&s.user.role!=='admin')fail(403,'دسترسی مدیر لازم است.','forbidden');return s.user}
export async function jsonBody(req,max=65536){if(String(req.headers['content-type']||'').split(';')[0].trim().toLowerCase()!=='application/json')fail(415,'نوع داده باید JSON باشد.');if(Number(req.headers['content-length']||0)>max)fail(413,'حجم درخواست زیاد است.');let n=0,buf=[];for await(const chunk of req){n+=chunk.length;if(n>max)fail(413,'حجم درخواست زیاد است.');buf.push(chunk)}try{const r=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(buf)));if(!r||Array.isArray(r)||typeof r!=='object')throw Error();return r}catch{fail(400,'JSON معتبر نیست.')}}
