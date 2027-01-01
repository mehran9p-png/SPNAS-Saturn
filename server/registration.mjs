import {randomInt} from 'node:crypto';
import {execFile} from 'node:child_process';
import {digest,fail,limit} from './security.mjs';

// A private executable receives one JSON object on stdin. Codes never enter argv or logs.
function deliver(path,payload){
 return new Promise((resolve,reject)=>{
  const proc=execFile(path,[],{timeout:12000,maxBuffer:4096,env:{PATH:'/usr/local/bin:/usr/bin:/bin'}},err=>err?reject(err):resolve());
  proc.stdin.on('error',reject);
  proc.stdin.end(JSON.stringify(payload));
 });
}
export async function verifySignup(db,cfg,session,email,code){
 if(!cfg.production)return true;
 const key=digest(session.hash+'|'+email);
 const now=Date.now();
 db.prepare('DELETE FROM signup_codes WHERE expires<=?').run(now);
 if(!code){
  if(!cfg.registrationMailer)fail(503,'ارسال کد تأیید هنوز راه‌اندازی نشده است. ثبت‌نام موقتاً بسته است.','signup_disabled');
  limit(db,'signup-send:'+email,4,3600000);
  const value=String(randomInt(10000000,100000000));
  const hash=digest(key+value);
  db.prepare('INSERT OR REPLACE INTO signup_codes(id,hash,expires) VALUES(?,?,?)').run(key,hash,now+600000);
  try{await deliver(cfg.registrationMailer,{email,code:value})}
  catch{
   db.prepare('DELETE FROM signup_codes WHERE id=? AND hash=?').run(key,hash);
   fail(503,'ارسال کد ممکن نشد. دوباره تلاش کنید.','mail_failed');
  }
  return false;
 }
 limit(db,'signup-check:'+key,6,600000);
 if(typeof code!=='string'||!/^\d{8}$/.test(code)||!db.prepare('DELETE FROM signup_codes WHERE id=? AND hash=? AND expires>?').run(key,digest(key+code),now).changes)
  fail(422,'کد نامعتبر یا منقضی است.','invalid_code');
 return true;
}
