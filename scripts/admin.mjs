import {createInterface} from 'node:readline/promises';import {Writable} from 'node:stream';import {config} from '../server/config.mjs';import {openDB,tx,audit} from '../server/db.mjs';import {email,makeHash,text} from '../server/security.mjs';
function arg(flag){const i=process.argv.indexOf(flag);return i<0?undefined:process.argv[i+1]}
async function secret(){
 if(process.env.NOVA_ADMIN_PASSWORD){const v=process.env.NOVA_ADMIN_PASSWORD;delete process.env.NOVA_ADMIN_PASSWORD;return v}
 if(!process.stdin.isTTY){if(!process.argv.includes('--password-stdin'))throw Error('Use an interactive terminal or explicitly pass --password-stdin.');let data='';for await(let c of process.stdin){data+=c;if(data.length>512)throw Error('Input too long.')}return data.replace(/\r?\n$/,'')}
 // No terminal echo or command-line password. A muted output stream prevents readline echo.
 const out=new Writable({write(_chunk,_enc,cb){cb()}});const rl=createInterface({input:process.stdin,output:out,terminal:true});try{process.stderr.write('New store password (10–128 characters, hidden): ');const first=await rl.question('');process.stderr.write('\nConfirm password: ');const second=await rl.question('');process.stderr.write('\n');if(first!==second)throw Error('Passwords do not match.');return first}finally{rl.close()}
}
let db;try{let cmd=process.argv[2];if(!['init','create-admin','reset-password'].includes(cmd))throw Error('Commands: init | create-admin --email EMAIL --name NAME | reset-password --email EMAIL');
 db=openDB(config());if(cmd==='init'){console.log('Initialized database and catalog. No default administrator.')}else{const e=email(arg('--email')||''),usr=db.prepare('SELECT id FROM users WHERE email=?').get(e);
 if(cmd==='reset-password'&&!usr)throw Error('Account not found.');if(cmd==='create-admin'&&usr)throw Error('Email already exists; choose an unused admin address. No account was promoted.');
 const name=cmd==='create-admin'?text(arg('--name')||'مدیر فروشگاه',2,80,'نام'):null;
 const hash=await makeHash(await secret());tx(db,()=>{if(cmd==='create-admin'){let r=db.prepare("INSERT INTO users(email,name,hash,role,created)VALUES(?,?,?,'admin',?)").run(e,name,hash,Date.now());audit(db,null,'cli.admin.create',r.lastInsertRowid)}else{db.prepare('UPDATE users SET hash=? WHERE id=?').run(hash,usr.id);db.prepare('DELETE FROM sessions WHERE user_id=?').run(usr.id);audit(db,null,'cli.password.reset',usr.id)}});
 console.log(cmd==='create-admin'?'Administrator created.':'Password reset. Existing sessions revoked.');
 }}catch(e){console.error(e.message);process.exitCode=1}finally{db?.close()}
