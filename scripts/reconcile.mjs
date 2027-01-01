import {config} from '../server/config.mjs';
import {openDB} from '../server/db.mjs';
import {adapter,reconcile,unresolved} from '../server/payments.mjs';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
const cfg=config();
if(!existsSync(join(cfg.dataDir,'store.sqlite')))throw Error('Database missing');
const db=openDB(cfg);
try{
 const [cmd,id]=process.argv.slice(2);
 if(cmd==='list')console.table(unresolved(db));
 else if(cmd==='verify'&&/^[1-9]\d*$/.test(id)&&process.argv[4]==='--offline')
  console.log(await reconcile(db,cfg,await adapter(cfg),Number(id)));
 else throw Error('Use list or verify ID --offline after stopping all workers');
}catch(e){console.error(e.status?e.message:'Reconciliation failed. Check configuration and provider records.');process.exitCode=1}
finally{db.close()}
