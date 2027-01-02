import {cats,inquiries} from './seed.mjs';
import {digest,text,slug,media,integer,bit,fail} from './security.mjs';import {audit,tx} from './db.mjs';
export const quoteVersion = v => digest(JSON.stringify([v.name,v.price,v.duration,v.accessType,v.delivery,v.warranty,v.terms]));
const publicKeys=['brand','description','supportEmail','supportPhone','about','terms','privacy'];
function checkOriginal(body,row,keys){
 if(body.expected===undefined)return;
 if(!body.expected || keys.some(k=>!Object.hasOwn(body.expected,k)||body.expected[k]!==row[k]))
  fail(409,'این فیلد در جای دیگری تغییر کرده است. متن خود را نگه دارید و نسخهٔ جدید را بررسی کنید.','edit_conflict');
}
function rename(row,map){if(!row)return null;return Object.fromEntries(Object.keys(map).map(k=>[k,['active','featured'].includes(k)?!!row[map[k][0]]:row[map[k][0]]]))}
const str=(min,max,label)=>v=>text(v,min,max,label);
const specs={
 categories:{slug:['slug',slug],name:['name',str(1,100,'نام دسته')],icon:['icon',str(0,30,'نشانه'), '◇'],active:['active',bit,1]},
 products:{slug:['slug',slug],name:['name',str(1,160,'نام محصول')],description:['description',str(0,6000,'توضیحات'),''],categoryId:['category_id',v=>integer(v)],icon:['icon',str(0,30,'نشانه'),'✳'],image:['image',media,''],featured:['featured',bit,0],active:['active',bit,1]},
 variants:{
 duration:['duration',str(0,80,'مدت اعتبار'),''],
 accessType:['access_type',str(0,100,'نوع دسترسی'),''],
 delivery:['delivery',str(0,100,'زمان تحویل'),''],
 warranty:['warranty',str(0,500,'ضمانت'),''],
 listPrice:['list_price',v=>integer(v,0,10000000000,'قیمت قبلی'),0],
 productId:['product_id',v=>integer(v)],name:['name',str(1,160,'نام بسته')],group:['grp',str(1,80,'گروه'),'بسته‌های پایه'],price:['price',v=>integer(v,1,10000000000,'قیمت')],description:['description',str(0,6000,'توضیحات'),''],terms:['terms',str(0,6000,'شرایط'),''],faq:['faq',str(0,6000,'پرسش‌ها'),''],active:['active',bit,1]},
 articles:{slug:['slug',slug],title:['title',str(1,180,'عنوان')],summary:['summary',str(0,700,'خلاصه'),''],body:['body',str(1,25000,'متن مقاله')],cover:['cover',media,''],active:['active',bit,1]}
};
const singular={products:'product',variants:'variant',categories:'category',articles:'article'};
export const catalogKinds=Object.keys(specs);
function shape(kind,row){let r=rename(row,specs[kind]);return r?{id:row.id,...r}:null}
export function getCatalog(db,all=false){let categories=db.prepare('SELECT * FROM categories '+(all?'':'WHERE active=1')+' ORDER BY id').all().map(r=>shape('categories',r));
 if(!all){
  const rank=c=>cats.findIndex(([key])=>key===c.slug);
  categories.sort((a,b)=>(rank(a)<0?Infinity:rank(a))-(rank(b)<0?Infinity:rank(b)));
 }
 let products=db.prepare('SELECT p.* FROM products p JOIN categories c ON p.category_id=c.id '+(all?'':'WHERE p.active=1 AND c.active=1')+' ORDER BY p.featured DESC,p.id').all().map(r=>({...shape('products',r),variants:[]}));
 let variants=db.prepare("SELECT * FROM variants "+(all?'':'WHERE active=1')+" ORDER BY id").all().map(r=>{const v=shape('variants',r);return {...v,quoteVersion:quoteVersion(v)}});
 if(!all){
   const top = db.prepare(`SELECT v.product_id FROM order_items i JOIN orders o ON i.order_id=o.id JOIN variants v ON i.variant_id=v.id
      JOIN products p ON p.id=v.product_id JOIN categories c ON c.id=p.category_id
      WHERE p.active=1 AND c.active=1 AND EXISTS (SELECT 1 FROM variants a WHERE a.product_id=p.id AND a.active=1)
      AND o.payment_mode='provider' AND o.status IN ('paid','processing','fulfilled')
      GROUP BY v.product_id ORDER BY SUM(i.quantity) DESC,v.product_id LIMIT 8`).all();
   for(const p of products) p.salesRank=top.findIndex(r=>r.product_id===p.id)+1;
 }
 let lookup=new Map(products.map(p=>[p.id,p]));for(let v of variants)lookup.get(v.productId)?.variants.push(v);
 let articles=db.prepare('SELECT * FROM articles '+(all?'':'WHERE active=1')+' ORDER BY id DESC').all().map(r=>shape('articles',r));
 return{categories,products:all?products:products.filter(p=>p.variants.length||inquiries.includes(p.slug)),articles,...(all?{variants}:{})}}
export function settings(db,cfg){return {...Object.fromEntries(db.prepare('SELECT key,value FROM settings WHERE key IN ('+publicKeys.map(()=>'?').join(',')+')').all(...publicKeys).map(r=>[r.key,r.value])),registrationEnabled:!cfg.production||!!cfg.registrationMailer,paymentMode:cfg.paymentMode,catalogConfirmed:cfg.checkoutApproved,checkoutEnabled:(cfg.paymentMode==='demo'&&!cfg.production)||(cfg.checkoutApproved&&cfg.paymentMode==='provider'),demoCatalog:false}}
export function changeSettings(db,cfg,user,b){const allowed={brand:80,description:400,supportEmail:254,supportPhone:40,about:8000,terms:12000,privacy:12000};const entries=Object.entries(b).filter(([k])=>Object.hasOwn(allowed,k));if(!entries.length)fail(422,'فیلدی برای تغییر مشخص نشده.');tx(db,()=>{checkOriginal(b,settings(db,cfg),entries.map(([k])=>k));for(const [k,v] of entries){const value=text(v,k==='brand'?1:0,allowed[k],k);if(k==='supportEmail'&&value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))fail(422,'ایمیل پشتیبانی معتبر نیست.');db.prepare('INSERT INTO settings(key,value)VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k,value)}audit(db,user,'settings.update','store')});return {settings:settings(db,cfg)}}
export function editCatalog(db,user,kind,idx,b){if(!Object.hasOwn(specs,kind))fail(404,'یافت نشد.');const spec=specs[kind], entries=[];
 for(const[k,[col,validate,def]]of Object.entries(spec)){if(Object.hasOwn(b,k))entries.push([col,validate(b[k])]);else if(!idx){if(def===undefined)fail(422,'فیلد '+k+' الزامی است.');entries.push([col,def])}}
 if(!entries.length)fail(422,'فیلدی برای تغییر مشخص نشده.');
 return tx(db,()=>{let target=idx;
 if(idx){
   const current=shape(kind,db.prepare('SELECT * FROM '+kind+' WHERE id=?').get(idx));
   if(!current)fail(404,'یافت نشد.');
   checkOriginal(b,current,Object.keys(spec).filter(k=>Object.hasOwn(b,k)));
   if(kind==='variants'&&b.productId!==undefined&&b.productId!==current.productId&&db.prepare('SELECT 1 FROM order_items WHERE variant_id=? LIMIT 1').get(idx))
     fail(409,'این بسته سابقهٔ سفارش دارد. برای محصول دیگر بستهٔ تازه بسازید.','variant_in_use');
 }
 if(kind==='variants'){
    const previous=idx?db.prepare('SELECT price,list_price FROM variants WHERE id=?').get(idx):null;
    const price=b.price??previous?.price, original=b.listPrice??previous?.list_price;
    if(original && original<=price)fail(422,'قیمت قبل از تخفیف باید بیشتر از قیمت فروش باشد.');
 }
 if(idx){if(!db.prepare('SELECT id FROM '+kind+' WHERE id=?').get(idx))fail(404,'یافت نشد.','not_found');db.prepare('UPDATE '+kind+' SET '+entries.map(([col])=>col+'=?').join(',')+' WHERE id=?').run(...entries.map(x=>x[1]),idx)}else{target=Number(db.prepare('INSERT INTO '+kind+'('+entries.map(x=>x[0]).join(',')+')VALUES('+entries.map(()=>'?').join(',')+')').run(...entries.map(x=>x[1])).lastInsertRowid)}audit(db,user,kind+(idx?'.update':'.create'),target);const record=shape(kind,db.prepare('SELECT * FROM '+kind+' WHERE id=?').get(target));if(kind==='products')record.variants=db.prepare('SELECT * FROM variants WHERE product_id=? ORDER BY id').all(target).map(r=>{const v=shape('variants',r);return {...v,quoteVersion:quoteVersion(v)}});return{[singular[kind]]:record}})}
