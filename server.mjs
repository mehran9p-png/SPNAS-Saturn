import http from 'node:http';import path from 'node:path';import {fileURLToPath} from 'node:url';import fs from 'node:fs';import {pipeline} from 'node:stream/promises';import {config} from './server/config.mjs';import {openDB} from './server/db.mjs';import {api} from './server/api.mjs';import {adapter} from './server/payments.mjs';import {publicPage} from './server/public-pages.mjs';
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.ttf':'font/ttf','.woff2':'font/woff2','.woff':'font/woff','.avif':'image/avif','.gif':'image/gif','.webmanifest':'application/manifest+json'};
export async function makeApp(cfg=config()){
 const gw=await adapter(cfg),db=openDB(cfg);
 const cleanup=()=>{let now=Date.now();db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);db.prepare('DELETE FROM signup_codes WHERE expires<=?').run(now);db.prepare('DELETE FROM limits WHERE expires<=?').run(now)};cleanup();let timer=setInterval(cleanup,600000);timer.unref();
 const server=http.createServer({maxHeaderSize:16000,requestTimeout:30000,headersTimeout:12000},async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=(), payment=()');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
 if(cfg.production)res.setHeader('Strict-Transport-Security','max-age=31536000');
 try{let u=new URL(req.url,cfg.publicOrigin);if(u.origin!==cfg.publicOrigin){res.writeHead(400);res.end();return}
 if(u.pathname.startsWith('/api/')){res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');const r=await api(db,cfg,gw,req,res,u);res.end(JSON.stringify(r));return}
 if(await publicPage(db,cfg,req,res,u))return;
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return}
 let pathname;try{pathname=decodeURIComponent(u.pathname)}catch{res.writeHead(400);res.end();return}
 if(pathname==='/')pathname='/index.html';
 if(pathname.includes('\\')||pathname.includes('\0')||pathname.split('/').some(s=>s.startsWith('.'))){res.writeHead(404);res.end();return}
 const ext=path.extname(pathname).toLowerCase();if(!types[ext]){res.writeHead(404);res.end();return}
 const target=path.resolve(cfg.publicDir,'.'+pathname);
 if(!target.startsWith(cfg.publicDir+path.sep)){res.writeHead(404);res.end();return}
 let real,st;try{real=await fs.promises.realpath(target);if(!real.startsWith(cfg.publicDir+path.sep))throw Error();st=await fs.promises.stat(real);if(!st.isFile())throw Error()}catch{res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',types[ext]);res.setHeader('Content-Length',st.size);res.setHeader('Cache-Control',ext==='.html'?'no-cache':'public, max-age=300');if(req.method==='HEAD'){res.end();return}
 await pipeline(fs.createReadStream(real),res);
 }catch(e){if(res.headersSent){res.destroy();return}let status=e.status||500,code=e.code||'internal',message=e.status?e.message:'خطای داخلی؛ لطفاً بعداً دوباره تلاش کنید.';
 if(String(e.message).includes('UNIQUE constraint failed')){status=409;message='این مقدار از قبل ثبت شده است.';code='duplicate'}
 if(String(e.message).includes('FOREIGN KEY constraint failed')){status=422;message='رکورد وابسته یافت نشد.';code='invalid_reference'}
 if(!e.status&&status===500)console.error('Request error:',e.name,e.code||'unknown');res.statusCode=status;if(status===429)res.setHeader('Retry-After','60');res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify({error:message,code}))}
 });server.keepAliveTimeout=5000;server.on('close',()=>{clearInterval(timer);db.close()});return{server,db,cfg}}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){let {server,cfg}=await makeApp();server.listen(cfg.port,cfg.host,()=>console.log('SPNAS: '+cfg.publicOrigin+' | payments='+cfg.paymentMode));let closing=false;for(let sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{if(closing)return;closing=true;server.close(()=>process.exit(0));setTimeout(()=>process.exit(1),10000).unref()})}
