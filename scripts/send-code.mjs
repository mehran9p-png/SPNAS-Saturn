#!/usr/bin/env node
// Optional Linux transport. Configure the local MTA and sender domain before enabling it.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {email as validate} from '../server/security.mjs';
let input='';
for await(const part of process.stdin) input+=part;
const {email,code}=JSON.parse(input);
if(validate(email)!==email || !/^[0-9]{8}$/.test(code))process.exit(1);
const mail=spawn('/usr/sbin/sendmail',['-i','-t'],{stdio:['pipe','ignore','ignore']});
mail.stdin.on('error',()=>process.exit(1));
const result=once(mail,'close');
mail.stdin.end([
 'To: '+email,
 'Subject: SPNAS verification code',
 'MIME-Version: 1.0',
 'Content-Type: text/plain; charset=UTF-8',
 'Content-Transfer-Encoding: 8bit','',
 'کد تأیید ثبت‌نام فروشگاه SPNAS',
 code,
 'این کد تا ده دقیقه معتبر است. آن را در اختیار دیگری نگذارید.',
 'اگر درخواست ثبت‌نام نداده‌اید، این پیام را نادیده بگیرید.',''
].join('\n'));
const [status]=await result;
if(status!==0)process.exit(1);
