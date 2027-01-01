import path from 'node:path';import {isIP} from 'node:net'; import {fileURLToPath} from 'node:url';
export const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export function config(env=process.env) {
 const production=env.NODE_ENV==='production', host=env.HOST||'127.0.0.1', port=Number(env.PORT||3000);
 if(!Number.isInteger(port)||port<1||port>65535) throw Error('Invalid PORT');
 const paymentMode=env.PAYMENT_MODE||'disabled';
 if(!['disabled','demo','provider'].includes(paymentMode)) throw Error('Unsupported PAYMENT_MODE');
 if(paymentMode==='demo'&&(production||!['localhost','127.0.0.1','::1'].includes(host)))throw Error('Demo payments require loopback HOST and non-production mode.');
 let publicOrigin=env.PUBLIC_ORIGIN||('http://'+(host==='::1'?'[::1]':host)+':'+port);
 const u=new URL(publicOrigin);
 if(paymentMode==='demo'&&(!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||env.TRUST_PROXY==='1'))throw Error('Demo requires a loopback PUBLIC_ORIGIN without proxy trust');
 if(paymentMode==='provider'&&!production)throw Error('Provider requires explicit production configuration');
 if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('PUBLIC_ORIGIN must be the exact origin without a path.');
 if(production && (!env.PUBLIC_ORIGIN||u.protocol!=='https:')) throw Error('Production requires PUBLIC_ORIGIN=https://your-domain');
 const dataDir=path.resolve(env.DATA_DIR||path.join(root,'data')),publicDir=path.resolve(root,'public');if(dataDir===publicDir||dataDir.startsWith(publicDir+path.sep))throw Error('DATA_DIR must be outside public/');
 if(paymentMode==='provider'&&(!env.PAYMENT_ALLOWED_HOST||u.protocol!=='https:'))throw Error('Provider requires HTTPS PUBLIC_ORIGIN and PAYMENT_ALLOWED_HOST');
 const proxyIp=String(env.TRUST_PROXY_IP||'').trim();if(proxyIp&&!isIP(proxyIp))throw Error('TRUST_PROXY_IP must be a single exact trusted reverse proxy peer IP');
 if(env.REGISTRATION_MAILER&&!path.isAbsolute(env.REGISTRATION_MAILER))throw Error('REGISTRATION_MAILER must be an absolute executable path');
 return {registrationMailer:env.REGISTRATION_MAILER,host,port,publicOrigin:u.origin,dataDir,publicDir,paymentMode,production,allowedHost:env.PAYMENT_ALLOWED_HOST||'',checkoutApproved:env.CATALOG_CONFIRMED==='1',secureCookies:u.protocol==='https:',trustProxy:env.TRUST_PROXY==='1',proxyIp};
}
