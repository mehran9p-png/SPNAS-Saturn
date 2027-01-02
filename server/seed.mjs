export const cats=[['ai','هوش مصنوعی','✳'],['music','موسیقی','♫'],['games','گیم','◈'],['vpn','محصول','◇']];
export const guarantee='ضمانت تا روز آخر؛ در صورت قطع، فعال‌سازی مجدد یا جایگزینی';
export const delivery='معمولاً ۱۰ دقیقه تا ۱٫۵ ساعت';
const ip='آی‌پی ثابت، مناسب ترید';
const apple='فعال‌سازی روی Apple ID خودتان؛ قابل استفاده در اندروید با Gmail';
export const items=[
 ['chatgpt','اشتراک ChatGPT','ai','AI','نوشتن، تحلیل و برنامه‌نویسی',[['اشتراک ماهانه',1200000,'یک ماه']]],
 ['gemini','اشتراک Gemini','ai','AI','تصویر و تحلیل داده',[['Gemini Plus',500000,'یک ماه'],['Gemini Pro',810000,'یک ماه']]],
 ['claude','اشتراک Claude','ai','AI','تحلیل سند و کدنویسی',[]],
 ['perplexity','اشتراک Perplexity','ai','AI','جست‌وجو با ذکر منابع',[]],
 ['spotify','اشتراک Spotify Premium','music','♫','موسیقی و پادکست',[]],
 ['apple-music','اشتراک Apple Music','music','♫',apple,[['ترکیه',600000,'دو ماه'],['آمریکا',700000,'دو ماه']]],
 ['youtube-premium','اشتراک YouTube Premium','music','▷','ویدیو و موسیقی',[['اشتراک ماهانه',300000,'یک ماه']]],
 ['roblox','اعتبار Roblox','games','◈','استعلام اعتبار بازی',[]],
 ['surfshark','اشتراک Surfshark','vpn','◇',ip,[['دوماهه',580000,'دو ماه']]],
 ['windscribe','اشتراک Windscribe','vpn','◇',ip,[['یک‌ساله',1760000,'یک سال']]]
];
export const inquiries=items.filter(row=>!row[5].length).map(row=>row[0]);
export const posts=[
 ['choose-plan','چطور اشتراک مناسب را انتخاب کنم؟','کاربرد، مدت و بودجه را مقایسه کنید.','از بخش انتخاب هوشمند شروع کنید. مدت هر بسته را کنار قیمت کل آن بخوانید. برای سفارش، بسته را به سبد اضافه کنید و خلاصه را در تلگرام بفرستید.'],
 ['api-vs-subscription','کدام منطقه برای Apple Music مناسب است؟','کشور حساب را پیش از انتخاب بررسی کنید.',apple+'. کشور بسته باید با منطقهٔ Apple ID یکی باشد. پیش از سفارش ترکیه یا آمریکا، کشور حساب را در تنظیمات بررسی کنید.'],
 ['safe-digital-purchase','چطور از حسابم محافظت کنم؟','اطلاعات حساس را در پیام سفارش ننویسید.','نام سرویس، بسته و مدت را ارسال کنید. رمز عبور، کد ورود و اطلاعات نشست را در پیام نفرستید.'],
 ['order-tracking','چطور سفارشم را پیگیری کنم؟','پشتیبانی و سفارش در تلگرام','پس از ارسال خلاصه، سفارش را در همان گفتگو با @vaslkar پیگیری کنید. زمان فعال‌سازی '+delivery+' است. '+guarantee+' انجام می‌شود.']
];
// Replace only the original demo installation. Never rewrite historical order snapshots.
export function installCatalog(db,fresh){
 if(!fresh){
  const legacy=db.prepare("SELECT count(*) n FROM variants v JOIN products p ON p.id=v.product_id WHERE p.slug='chatgpt' AND v.description LIKE '%قیمت نمونه%'").get();
  if(legacy.n!==18)return;
  db.exec(`UPDATE products SET active=0 WHERE slug IN ('office-tools','design-kit','learning-pass','api-tools','digital-card','team-setup','digital-pass','security-kit');
    UPDATE categories SET active=0 WHERE slug IN ('office','design','learning','developer','gift','team','security','premium','video');
    UPDATE variants SET active=0 WHERE product_id IN (SELECT id FROM products WHERE slug IN ('office-tools','design-kit','learning-pass','api-tools','digital-card','team-setup','digital-pass','security-kit'));`);
 }
 for(const cat of cats)db.prepare('INSERT INTO categories(slug,name,icon) VALUES(?,?,?) ON CONFLICT(slug) DO UPDATE SET name=excluded.name').run(...cat);
 let id=Math.max(100,db.prepare('SELECT coalesce(max(id),0) n FROM variants').get().n);
 for(const [slug,name,cat,icon,desc,plans] of items){
  const p=db.prepare(`INSERT INTO products(slug,name,category_id,icon,description,featured)
   VALUES(?,?,(SELECT id FROM categories WHERE slug=?),?,?,?) ON CONFLICT(slug) DO UPDATE SET
   category_id=excluded.category_id,description=excluded.description,name=excluded.name RETURNING id`).get(slug,name,cat,icon,desc,Number(cat==='ai'));
  db.prepare('UPDATE variants SET active=0 WHERE product_id=?').run(p.id);
  for(const [label,price,duration] of plans)db.prepare(`INSERT INTO variants(id,product_id,name,grp,price,duration,description,terms,faq,warranty,delivery)
   VALUES(?,?,?,'بسته‌های پایه',?,?,?,?,'',?,?)`).run(++id,p.id,label,price,duration,desc,'زمان فعال‌سازی '+delivery+' است.',guarantee,delivery);
 }
 for(const post of posts)db.prepare('INSERT INTO articles(slug,title,summary,body) VALUES(?,?,?,?) ON CONFLICT(slug) DO UPDATE SET title=excluded.title,summary=excluded.summary,body=excluded.body').run(...post);
 db.prepare("UPDATE settings SET value=? WHERE key='terms'").run(guarantee+' انجام می‌شود. سفارش و پشتیبانی در تلگرام @vaslkar');
}
