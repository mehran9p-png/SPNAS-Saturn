import {DatabaseSync} from 'node:sqlite';import fs from 'node:fs';import path from 'node:path';import {cats,items,posts,nextCategories,nextProducts} from './seed.mjs';
export const stamp=()=>Date.now();
export function tx(db,fn){db.exec('BEGIN IMMEDIATE');try{let result=fn();db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}}
export function openDB(cfg){
 process.umask(0o077);fs.mkdirSync(cfg.dataDir,{recursive:true,mode:0o700});
 const realData=fs.realpathSync(cfg.dataDir),realPublic=fs.existsSync(cfg.publicDir)?fs.realpathSync(cfg.publicDir):cfg.publicDir;
 if(realData===realPublic||realData.startsWith(realPublic+path.sep))throw Error('DATA_DIR must not resolve inside public/');
 let fn=path.join(realData,'store.sqlite');for(const file of [fn,fn+'-wal',fn+'-shm'])if(fs.lstatSync(file,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Database file symlinks are not supported.');
 let db=new DatabaseSync(fn);fs.chmodSync(fn,0o600);
 db.exec("PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;");
 const version=db.prepare("PRAGMA user_version").get().user_version;if(version>6)throw Error('Database newer than app');
 if(version===0)tx(db,()=>{db.exec(`
 CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 CREATE TABLE users(id INTEGER PRIMARY KEY,email TEXT NOT NULL UNIQUE COLLATE NOCASE,name TEXT NOT NULL,hash TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN('customer','admin')),created INTEGER NOT NULL);
 CREATE TABLE sessions(hash TEXT PRIMARY KEY,csrf TEXT NOT NULL,user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);CREATE INDEX sessions_exp ON sessions(expires);
 CREATE TABLE categories(id INTEGER PRIMARY KEY,slug TEXT UNIQUE NOT NULL,name TEXT NOT NULL,icon TEXT NOT NULL DEFAULT '',active INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE products(id INTEGER PRIMARY KEY,slug TEXT UNIQUE NOT NULL,name TEXT NOT NULL,description TEXT NOT NULL,category_id INTEGER NOT NULL REFERENCES categories(id),icon TEXT NOT NULL,image TEXT NOT NULL DEFAULT '',featured INTEGER NOT NULL DEFAULT 0,active INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE variants(id INTEGER PRIMARY KEY,product_id INTEGER NOT NULL REFERENCES products(id),name TEXT NOT NULL,grp TEXT NOT NULL,price INTEGER NOT NULL CHECK(price>0 AND price<=10000000000),active INTEGER NOT NULL DEFAULT 1,description TEXT NOT NULL,terms TEXT NOT NULL,faq TEXT NOT NULL);
 CREATE INDEX variant_parent ON variants(product_id);
 CREATE TABLE articles(id INTEGER PRIMARY KEY,slug TEXT UNIQUE NOT NULL,title TEXT NOT NULL,summary TEXT NOT NULL,body TEXT NOT NULL,cover TEXT NOT NULL DEFAULT '',active INTEGER NOT NULL DEFAULT 1);
 CREATE TABLE orders(id INTEGER PRIMARY KEY,number TEXT UNIQUE NOT NULL,user_id INTEGER NOT NULL REFERENCES users(id),status TEXT NOT NULL CHECK(status IN('pending_payment','paid','processing','fulfilled','cancelled')),payment_mode TEXT NOT NULL,total INTEGER NOT NULL CHECK(total>0),request_key TEXT NOT NULL,request_hash TEXT NOT NULL,created INTEGER NOT NULL,updated INTEGER NOT NULL, UNIQUE(user_id,request_key));
 CREATE INDEX orders_owner ON orders(user_id,id DESC);
 CREATE TABLE order_items(id INTEGER PRIMARY KEY,order_id INTEGER NOT NULL REFERENCES orders(id),variant_id INTEGER NOT NULL REFERENCES variants(id),product_name TEXT NOT NULL,variant_name TEXT NOT NULL,quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 20),unit_price INTEGER NOT NULL CHECK(unit_price>0));
 CREATE INDEX order_items_parent ON order_items(order_id);
 CREATE TABLE payments(id INTEGER PRIMARY KEY,order_id INTEGER NOT NULL REFERENCES orders(id),mode TEXT NOT NULL,state TEXT NOT NULL,attempt_key TEXT NOT NULL UNIQUE,authority TEXT UNIQUE,redirect TEXT NOT NULL DEFAULT '',reference TEXT UNIQUE,created INTEGER NOT NULL,updated INTEGER NOT NULL);
 CREATE INDEX payments_order ON payments(order_id,state);
 CREATE TABLE tickets(id INTEGER PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id),subject TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN('open','answered','closed')),created INTEGER NOT NULL,updated INTEGER NOT NULL);
 CREATE TABLE messages(id INTEGER PRIMARY KEY,ticket_id INTEGER NOT NULL REFERENCES tickets(id),user_id INTEGER NOT NULL REFERENCES users(id),role TEXT NOT NULL,message TEXT NOT NULL,created INTEGER NOT NULL);
 CREATE INDEX messages_ticket ON messages(ticket_id);
 CREATE TABLE reviews(id INTEGER PRIMARY KEY,product_id INTEGER NOT NULL REFERENCES products(id),user_id INTEGER NOT NULL REFERENCES users(id),rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),body TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending',created INTEGER NOT NULL,UNIQUE(product_id,user_id));
 CREATE TABLE audit(id INTEGER PRIMARY KEY,actor INTEGER REFERENCES users(id),action TEXT NOT NULL,target TEXT NOT NULL,created INTEGER NOT NULL);
 CREATE TABLE limits(key TEXT PRIMARY KEY,n INTEGER NOT NULL,expires INTEGER NOT NULL);CREATE INDEX limits_exp ON limits(expires);
 PRAGMA user_version=1;`);
 for(let [k,v] of Object.entries({brand:'SPNAS',description:'فروشگاه ابزار و خدمات دیجیتال',supportEmail:'',supportPhone:'',about:'فروشگاه مستقل ابزارها و خدمات دیجیتال.',terms:'قیمت، نوع بسته و شرایط تحویل را پیش از ثبت سفارش بررسی کنید. برای پیگیری سفارش از تیکت استفاده کنید.',privacy:'اطلاعات حساب فروشگاه و سابقه سفارش برای پردازش سفارش و پشتیبانی نگهداری می‌شود. اطلاعات ورود به سرویس‌های دیگر را ارسال نکنید.'}))db.prepare('INSERT INTO settings VALUES(?,?)').run(k,v);
 for(let [slug,name,icon] of cats)db.prepare('INSERT INTO categories(slug,name,icon)VALUES(?,?,?)').run(slug,name,icon);
 for(let [slug,name,cat,icon,desc,variants] of items){let c=db.prepare('SELECT id FROM categories WHERE slug=?').get(cat).id;let p=db.prepare('INSERT INTO products(slug,name,description,category_id,icon,featured)VALUES(?,?,?,?,?,?)').run(slug,name,desc,c,icon,cat==='ai'?1:0).lastInsertRowid;for(let [n,pr,g] of variants)db.prepare('INSERT INTO variants(product_id,name,grp,price,description,terms,faq)VALUES(?,?,?,?,?,?,?)').run(p,n,g,pr,'اطلاعات اولیه و قیمت نمونه؛ مدیر فروشگاه باید مشخصات واقعی را تأیید کند.','شرایط تحویل و بازگشت وجه باید پیش از فروش نهایی مشخص شود.','چطور پیگیری کنم؟ از بخش سفارش‌ها و پشتیبانی حساب خود استفاده کنید.')}
 for(let a of posts)db.prepare('INSERT INTO articles(slug,title,summary,body)VALUES(?,?,?,?)').run(...a);
 });if(version<2)tx(db,()=>db.exec("ALTER TABLE orders ADD COLUMN delivery_note TEXT NOT NULL DEFAULT ''; PRAGMA user_version=2;"));
 if(version<3)tx(db,()=>db.exec(`
 ALTER TABLE variants ADD COLUMN duration TEXT NOT NULL DEFAULT '';
 ALTER TABLE variants ADD COLUMN access_type TEXT NOT NULL DEFAULT '';
 ALTER TABLE variants ADD COLUMN delivery TEXT NOT NULL DEFAULT '';
 ALTER TABLE variants ADD COLUMN warranty TEXT NOT NULL DEFAULT '';
 ALTER TABLE variants ADD COLUMN list_price INTEGER NOT NULL DEFAULT 0;
 ALTER TABLE order_items ADD COLUMN details TEXT NOT NULL DEFAULT '';
 PRAGMA user_version=3;`));
 if(version<4)tx(db,()=>db.exec("UPDATE settings SET value='SPNAS' WHERE key='brand' AND value='نوا مارکت'; PRAGMA user_version=4;"));
 // Only apply sample catalog visibility defaults to a brand new database.
 if(version<5)tx(db,()=>{
 if(version===0)db.exec(`
 UPDATE categories SET active=0 WHERE slug IN ('console','mobile','pc','xbox');
 UPDATE products SET active=0 WHERE category_id IN (SELECT id FROM categories WHERE slug IN ('console','mobile','pc','xbox'));
 `);
 db.exec('PRAGMA user_version=5');
 });
 if(version<6)tx(db,()=>{
  const addCategory=db.prepare('INSERT INTO categories(slug,name,icon) VALUES(?,?,?) ON CONFLICT(slug) DO NOTHING');
  for(const category of nextCategories)addCategory.run(...category);
  const addProduct=db.prepare(`INSERT INTO products(slug,name,category_id,icon,description)
    VALUES(?,?,(SELECT id FROM categories WHERE slug=?),?,?)
    ON CONFLICT(slug) DO NOTHING RETURNING id`);
  const addPlan=db.prepare(`INSERT INTO variants(product_id,name,grp,price,duration,description,terms,faq)
    VALUES(?,?,'بسته‌های پایه',?,?,'','','')`);
  for(const [slug,name,category,icon,description,plans] of nextProducts){
   const row=addProduct.get(slug,name,category,icon,description);
   if(row)for(const plan of plans)addPlan.run(row.id,...plan);
  }
  db.exec('PRAGMA user_version=6');
 });
 db.exec('CREATE TABLE IF NOT EXISTS signup_codes(id TEXT PRIMARY KEY,hash TEXT NOT NULL,expires INTEGER NOT NULL)');
 return db}
export function audit(db,user,action,target){db.prepare('INSERT INTO audit(actor,action,target,created)VALUES(?,?,?,?)').run(user?.id||null,action,String(target),stamp())}
