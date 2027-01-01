import {DatabaseSync,backup} from 'node:sqlite';import path from 'node:path';import fs from 'node:fs';import {config} from '../server/config.mjs';
let db,check;try{const cfg=config(),raw=process.argv[2];if(!raw)throw Error('Usage: npm run backup -- /private/path/backup.sqlite');let dest=path.resolve(raw),source=path.join(cfg.dataDir,'store.sqlite');if(!fs.existsSync(source))throw Error('Database does not exist.');if(fs.lstatSync(dest,{throwIfNoEntry:false})||dest===cfg.publicDir||dest.startsWith(cfg.publicDir+path.sep))throw Error('Choose a NEW backup path outside public/.');
 if(!fs.existsSync(path.dirname(dest)))throw Error('Create a private destination directory first.');const parent=fs.realpathSync(path.dirname(dest));const pub=fs.realpathSync(cfg.publicDir);if(parent===pub||parent.startsWith(pub+path.sep))throw Error('Public destination forbidden.');
 process.umask(0o077);
 if(fs.lstatSync(source).isSymbolicLink())throw Error('Refusing linked database');
 dest=path.join(parent,path.basename(dest));
 fs.closeSync(fs.openSync(dest,'wx',0o600));
 db=new DatabaseSync(source,{readOnly:true});await backup(db,dest);fs.chmodSync(dest,0o600);check=new DatabaseSync(dest,{readOnly:true});if(check.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Database integrity check failed');console.log('Verified SQLite backup:',dest);
}catch(e){console.error(e.message);process.exitCode=1}finally{check?.close();db?.close()}
