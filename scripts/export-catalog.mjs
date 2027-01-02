import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {config} from '../server/config.mjs';
import {openDB} from '../server/db.mjs';
import {settings,getCatalog} from '../server/catalog.mjs';
const dir=mkdtempSync(join(tmpdir(),'spnas-'));
try{
 const cfg=config({DATA_DIR:dir,PAYMENT_MODE:'disabled'});
 const db=openDB(cfg);
 const data={settings:{...settings(db,cfg),registrationEnabled:false},...getCatalog(db),user:null};
 db.close();
 if(data.settings.checkoutEnabled||data.settings.paymentMode!=='disabled')throw Error('Unsafe public catalog');
 console.log(JSON.stringify(data,null,2));
}finally{rmSync(dir,{recursive:true,force:true})}
