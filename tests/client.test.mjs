// Unit tests only. The in-memory environment is not a rendering engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
const src=readFileSync('public/assets/app.js','utf8');
function client(){
 const values=new Map(), target={addEventListener(){},dataset:{}};
 const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 const context=vm.createContext({document:{querySelector:()=>target,documentElement:target},window:target,localStorage:storage,sessionStorage:storage,crypto:webcrypto,URLSearchParams,location:{pathname:'/product/chatgpt',hash:''}});
 const run=code=>vm.runInContext(code,context);
 run(src.slice(0,src.indexOf('(async function init()')));
 return run;
}
test('client: stable checkout keys, stale cart cleanup and busy protection',()=>{
 const run=client();
 run("db.user={id:1};cart=cleanCart([{variantId:1,quantity:4},{variantId:1,quantity:19},{quantity:-1}]);");
 assert.equal(run('cart.length'),1);assert.equal(run('cart[0].quantity'),20);
 const k=run('checkoutKey(cart,100)');
 assert.equal(run('checkoutKey(cart,100)'),k);
 assert.notEqual(run('db.user.id=2;checkoutKey(cart,100)'),k);
 assert.equal(run('toast=()=>{};checkoutBusy=true;setQty(1,0);addCart(2);cart.length'),1);
 assert.equal(run("statuses.answered"),'پاسخ داده شده');
});
test('client: direct pages, catalog search, Persian normalization and tab identity changes',async()=>{
 const run=client();
 assert.equal(run('route().s[0]'),'chatgpt');
 assert.equal(run("location.pathname='/blog/choose-plan';route().p"),'article');
 assert.equal(run("location.hash='#/catalog?q=ChatGPT';route().query.get('q')"),'ChatGPT');
 assert.equal(run("norm('كي')"),'کی');
 run(`db.user={id:1,role:'customer'};shell=()=>{};toast=()=>{};
 fetch=async path=>path==='/api/session'?{json:async()=>({csrfToken:'fresh',user:{id:2,role:'customer'}})}:{status:403,ok:false,json:async()=>({code:'csrf'})};`);
 await assert.rejects(run("request('orders','POST',{})"),{code:'csrf'});
 assert.equal(run('db.user.id'),2);
 assert.equal(run('location.hash'),'#/account');
});

test('blocked session storage reuses a key per user and checkout',()=>{
 const run=client();
 run("sessionStorage={getItem(){throw Error()},setItem(){throw Error()}};toast=()=>{};db.user={id:1}");
 const first=run('checkoutKey([],100)');
 assert.equal(run('checkoutKey([],100)'),first);
 assert.notEqual(run('checkoutKey([],200)'),first);
 assert.notEqual(run('db.user.id=2;checkoutKey([],100)'),first);
 assert.equal(run("localStorage.setItem=()=>{throw Error()};saveLocal('theme','light')"),false);
 assert.equal(run("JSON.stringify(changedFields({price:1,name:'a'},{price:1,name:'b'}))"),'{"name":"b","expected":{"name":"a"}}');
});
