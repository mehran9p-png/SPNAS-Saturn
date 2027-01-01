// Optional sample data for a local preview only. Do not overwrite edited bundles.
import {basename} from 'node:path';
import {openDB,tx} from '../server/db.mjs';
import {config} from '../server/config.mjs';
const cfg=config();
if(cfg.production || cfg.checkoutApproved || cfg.paymentMode==='provider' || basename(cfg.dataDir)!=='data-preview')
  throw Error('Sample offers require unconfirmed local data-preview');
const db=openDB(cfg);
try {
 tx(db,()=>{
  const rows=db.prepare("SELECT v.*,p.slug FROM variants v JOIN products p ON p.id=v.product_id WHERE p.slug IN ('chatgpt','claude','gemini','perplexity')").all();
  const write=db.prepare("UPDATE variants SET delivery=?,duration=?,access_type=?,list_price=?,warranty=? WHERE id=? AND duration='' AND delivery='' AND access_type='' AND warranty='' AND list_price=0");
  for(const v of rows){
   if(!v.description.includes('قیمت نمونه')) continue;
   const credit=/کردیت|API/.test(v.name);
   const team=/تیمی|^ChatGPT Business/.test(v.name);
   const before=({'chatgpt:ChatGPT Plus':7500000,'gemini:بسته شخصی':1000000,'claude:بسته تیمی':3750000,'perplexity:بسته ماهانه':900000})[v.slug+':'+v.name]||0;
   write.run(team?'۱ روز کاری':'۱ تا ۳ ساعت کاری',credit?'تا پایان اعتبار':'۱ ماه',credit?'اعتبار مصرفی':team?'تیمی':'شخصی',before>v.price?before:0,'نمونه برای پیش‌نمایش · شرایط واقعی هنوز اعلام نشده است.',v.id);
  }
 });
}finally{db.close()}
