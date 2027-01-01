// Read-only storefront smoke test. Never follows redirects or submits a purchase.
import assert from 'node:assert/strict';
const base=new URL(process.argv[2]||process.env.PUBLIC_ORIGIN||'http://127.0.0.1:3000');
assert(base.href===base.origin+'/','Provide a root origin');
assert(base.protocol==='https:'||['127.0.0.1','localhost','[::1]'].includes(base.hostname));
async function get(path,type){
 const r=await fetch(new URL(path,base),{redirect:'error',signal:AbortSignal.timeout(10000)});
 assert.equal(r.status,200,path);
 assert(r.headers.get('content-type')?.includes(type),path);
 if(path.startsWith('/api/'))assert.equal(r.headers.get('cache-control'),'no-store');
 if(type==='text/html')assert(r.headers.get('content-security-policy')?.includes("script-src 'self'"));
 return type==='application/json'?r.json():r.text();
}
assert((await get('/api/health','application/json')).ok);
const bootstrap=await get('/api/bootstrap','application/json');
assert(!bootstrap.user&&bootstrap.csrfToken);
const html=await get('/','text/html');
for(const name of ['store.css','motion.css','app.js']){
 const asset=[...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].find(x=>x[1].startsWith('/assets/'+name+'?v='));
 assert(asset,name);
 assert((await get(asset[1],name.endsWith('.js')?'javascript':'text/css')).length>100);
}
const product=bootstrap.products[0];
assert(product,'No saleable product');
const path='/product/'+product.slug;
const page=await get(path,'text/html');
assert(page.includes('rel="canonical" href="'+base.origin+path+'"'));
assert.match(page,/<main[^>]*><article>[\s\S]+<h1>[^<]+<\/h1>/);
assert.match(page,/<title>[^<]+ \| [^<]+<\/title>/);
console.log('PASS: health, bootstrap, assets, CSP, product HTML and canonical');
