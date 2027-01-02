import fs from 'node:fs/promises';import path from 'node:path';import {getCatalog,settings} from './catalog.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const send=(res,req,status,type,body)=>{res.statusCode=status;res.setHeader('Content-Type',type+'; charset=utf-8');res.setHeader('Cache-Control','no-cache');res.end(req.method==='HEAD'?undefined:body);return true};
export async function publicPage(db,cfg,req,res,u){
 if(!['GET','HEAD'].includes(req.method))return false;
 const published=cfg.production&&cfg.checkoutApproved;
 if(!published)res.setHeader('X-Robots-Tag','noindex, nofollow');
 if(u.pathname==='/robots.txt'){return send(res,req,200,'text/plain',published?'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+cfg.publicOrigin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')}
 if(u.pathname==='/sitemap.xml'){let urls=[];if(published){const cat=getCatalog(db);urls=['/',...cat.products.map(p=>'/product/'+p.slug),...cat.articles.map(a=>'/blog/'+a.slug)]}return send(res,req,200,'application/xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(s=>'<url><loc>'+esc(cfg.publicOrigin+s)+'</loc></url>').join('')+'</urlset>')}
 let m=u.pathname.match(/^\/(product|blog)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/);if(!m)return false;
 const store=settings(db,cfg),cat=getCatalog(db),prod=m[1]==='product',item=(prod?cat.products:cat.articles).find(x=>x.slug===m[2]);
 if(!item)return send(res,req,404,'text/html','<!doctype html><html dir="rtl" lang="fa"><meta charset="utf-8"><title>یافت نشد</title><h1>این صفحه در دسترس نیست</h1><a href="/">بازگشت به فروشگاه</a></html>');
 const name=prod?item.name:item.title,desc=prod?item.description:item.summary,canonical=cfg.publicOrigin+'/'+m[1]+'/'+m[2];
 const body='<article><p><a href="/">فروشگاه</a> / '+(prod?'محصولات':'مجله')+'</p><h1>'+esc(name)+'</h1><p>'+esc(desc)+'</p>'+(prod?!item.variants.length?'<a href="https://t.me/vaslkar">استعلام قیمت در تلگرام</a>':'<ul>'+item.variants.map(v=>'<li>'+esc(v.name)+' · '+esc(v.duration)+' · '+esc(v.price.toLocaleString('fa-IR'))+' تومان</li>').join('')+'</ul><a href="/#/product/'+m[2]+'">انتخاب بسته</a>':item.body.split(/\n+/).map(s=>'<p>'+esc(s)+'</p>').join(''))+'</article>';
 const shellPath=path.join(cfg.publicDir,'index.html');
 if((await fs.lstat(shellPath)).isSymbolicLink())return send(res,req,404,'text/plain','یافت نشد');
 const shell=await fs.readFile(shellPath,'utf8');const head='<title>'+esc(name)+' | '+esc(store.brand)+'</title><link rel="canonical" href="'+esc(canonical)+'"><meta property="og:type" content="'+(prod?'website':'article')+'"><meta property="og:title" content="'+esc(name)+'"><meta property="og:url" content="'+esc(canonical)+'">';
 // Function replacements deliberately avoid interpreting $-sequences in editor-controlled content.
 for(const marker of [/<title>[\s\S]*?<\/title>/gi,/<meta name="description" content="[^"]*">/gi,/<main\b[^>]*>[\s\S]*?<\/main>/gi]){
  if(shell.match(marker)?.length!==1)throw Error('Invalid storefront shell');
 }
 let page=shell.replace(/<title>[\s\S]*?<\/title>/i,()=>head).replace(/<meta name="description" content="[^"]*">/i,()=>'<meta name="description" content="'+esc(desc.slice(0,320))+'">').replace(/(<main\b[^>]*>)[\s\S]*?(<\/main>)/i,(_a,open,close)=>open+body+close);
 return send(res,req,200,'text/html',page);
}
