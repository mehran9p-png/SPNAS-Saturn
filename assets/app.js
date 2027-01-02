/* SPNAS: framework-free, same-origin storefront. User-supplied values become text nodes, never HTML. */
'use strict';
// Normal and prefixed deployments use the directory containing the app bundle.
const storefrontBase=(document.currentScript?.src||'').split('/assets/app.js')[0].replace(/^https?:\/\/[^/]+/,'').replace(/\/+$/,'');
// Freeze relative asset URLs before replaceState changes the document base on deep links.
if(document.currentScript?.src){
 for(const link of document.head.querySelectorAll('link[rel="icon"],link[rel="stylesheet"],link[rel="preload"]')){
  if(link.getAttribute('href')?.startsWith('../'))link.setAttribute('href',link.href);
 }
}
const assetPath=src=>(src.startsWith('/assets/')?storefrontBase+src:src);
const $ = s => document.querySelector(s), fa = new Intl.NumberFormat('fa-IR'), fmt = n => fa.format(Number(n) || 0), date = x => { let d = new Date(x); return isNaN(d) ? '—' : new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short', timeZone:'Asia/Tehran' }).format(d)+' (تهران)'; }, enc = encodeURIComponent;
const D = (tag, attrs = {}, ...children) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null)
        continue;
    if (k === 'class')
        e.className = v;
    else if (k.startsWith('on') && typeof v === 'function')
        e.addEventListener(k.slice(2), v);
    else if (k === 'checked' || k === 'disabled' || k === 'selected' || k === 'required' || k === 'open')
        e[k] = !!v;
    else
        e.setAttribute(k,k==='src'?assetPath(String(v)):String(v));
} for (const c of children.flat(Infinity)) {
    if (c !== null && c !== undefined && c !== false)
        e.append(c instanceof Node ? c : document.createTextNode(String(c)));
} return e; };
const paths = { moon:'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z', search: 'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0', cart: 'M3 4h3l2.2 11h10.3l2-8H7 M10 19h.1 M17 19h.1', user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21c0-5 3.5-8 8-8s8 3 8 8', menu: 'M3 6h18M3 12h18M3 18h18', sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M4.5 4.5l1.5 1.5m12 12 1.5 1.5m-15 0 1.5-1.5m12-12 1.5-1.5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0', arrow: 'm13 5-7 7 7 7M7 12h15', grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', box: 'm12 2 9 5v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', close: 'M5 5l14 14M19 5 5 19', note: 'M5 3h14v18H5z M8 8h8M8 12h8M8 16h5', tag: 'M3 3h9l9 9-9 9-9-9zM8 8h.1', bag: 'M4 8h16l1 13H3zM8 9V7a4 4 0 0 1 8 0v2', ticket: 'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z M14 7v2m0 3v2m0 2v1', check: 'm4 12 5 5 11-11', down: 'm6 9 6 6 6-6', lock: 'M4 10h16v11H4z M8 10V7a4 4 0 0 1 8 0v3', star: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z', spark: 'm12 2 2.7 6.8L21 12l-6.3 2.7L12 22l-3.1-7.3L2 12l6.9-3.2z', save: 'M4 3h14l3 3v15H3V3z M7 3v7h10V3M7 21v-7h10v7', trash: 'M3 6h18M6 6l1 15h10l1-15M9 5V3h6v2', edit: 'm4 15 11-11 5 5L9 20l-6 1z', list: 'M7 5h14M7 12h14M7 19h14M3 5h.1M3 12h.1M3 19h.1' };
function I(name) { let s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('class', 'i'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', paths[name] || paths.box); s.append(p); return s; }
const btn = (label, fn, cl = 'secondary', icon, attrs = {}) => D('button', { type: 'button', class: 'button ' + cl, onclick: fn, ...attrs }, icon && I(icon), label);
const iconbtn = (label, icon, fn, attrs = {}) => D('button', { type: 'button', class: 'iconbtn', 'aria-label': label, title: label, onclick: fn, ...attrs }, I(icon));
const A = (label, route, cl = '', icon, attrs = {}) => D('a', { href: '#/' + route, class: cl, ...attrs }, icon && I(icon), label);
const E = (t, c, ...x) => D(t, { class: c }, ...x), hint = t => E('p', 'hint', t), tag = t => E('span', 'tag', t), money = n => D('span', { class: 'money' }, D('bdi', { class: 'num' }, fmt(n)), ' تومان');
const head = (k, t, sub) => E('div', 'page-title', k && E('div', 'eyebrow', k), D('h1', {}, t), sub && D('p', {}, sub));
const sect = (t, sub, action) => E('div', 'section-title', D('div', {}, D('h2', {}, t), sub && D('p', {}, sub)), action);
const info = t => E('div', 'info', t), loading = () => D('div', { class: 'loading', role: 'status' }, 'در حال دریافت اطلاعات…'), empty = (msg, act) => E('div', 'empty', D('p', {}, msg), act);
const crumbs = (...xs) => D('nav', { class: 'crumb', 'aria-label': 'مسیر صفحه' }, A('خانه', 'home'), xs.map((x, i) => [' / ', Array.isArray(x) ? A(x[0], x[1]) : D('span', { 'aria-current': i === xs.length - 1 ? 'page' : null }, x)]));
const statuses = { pending_payment: 'در انتظار پرداخت', paid: 'پرداخت شده', processing: 'در حال آماده‌سازی', fulfilled: 'تحویل شده', cancelled: 'لغو شده', open: 'باز', answered: 'پاسخ داده شده', closed: 'بسته', pending: 'در انتظار بررسی', approved: 'تأییدشده', rejected: 'ردشده' };
const status = x => E('span', 'status ' + (['paid', 'fulfilled', 'approved'].includes(x) ? 'good' : x === 'cancelled' ? 'bad' : 'wait'), statuses[x] || x || '—');
let db = { settings: { brand: 'SPNAS' }, categories: [], products: [], articles: [], user: null, csrfToken: '' }, cart = [], epoch = 0, timer, theme = 'dark', backTo = 'account', checkoutBusy = false;
const MAIN = $('#main'), dlg = $('#dialog');
dlg.className = 'dialog';
let cartVolatile=false,storageWarning=false;
const readLocal = (k, d) => { try {
    return JSON.parse(localStorage.getItem('nova:v1:' + k)) ?? d;
}
catch {
    storageWarning=true;
    if(k==='cart')cartVolatile=true;
    return d;
} }, saveLocal = (k, v) => { try {
    localStorage.setItem('nova:v1:' + k, JSON.stringify(v));
    return true;
}
catch { return false; } };
function readTheme(){return readLocal('theme','dark')==='light'?'light':'dark'}
function applyTheme(){
 document.documentElement.dataset.theme=theme;
 $('meta[name=color-scheme]').content=theme;
 $('meta[name=theme-color]').content=theme==='light'?'#fbfaff':'#0e0d18';
}
theme=readTheme();
applyTheme();
function cleanCart(items) {
    if (!Array.isArray(items)) return [];
    const amounts = new Map();
    for (const row of items) {
        const id = Number(row?.variantId);
        if (!Number.isSafeInteger(id) || id < 1 || !Number.isInteger(row?.quantity) || row.quantity <= 0) continue;
        if (!amounts.has(id) && amounts.size >= 30) continue;
        amounts.set(id, Math.min(20, (amounts.get(id) || 0) + row.quantity));
    }
    return [...amounts].map(([variantId, quantity]) => ({ variantId, quantity }));
}

cart = cleanCart(readLocal('cart', []));
function toast(msg) { clearTimeout(timer); $('#toast').replaceChildren(E('div', 'toast', msg)); timer = setTimeout(() => $('#toast').replaceChildren(), 3500); }
function showDialog(title, ...body) { if (dlg.open)
    dlg.close(); dlg.replaceChildren(E('div', 'dialog-header', D('h2', { id: 'dialog-title' }, title), iconbtn('بستن', 'close', () => dlg.close())), E('div', 'dialog-body', ...body)); dlg.showModal(); }
dlg.addEventListener('click', e => { if (e.target === dlg)
    dlg.close(); });
function ask(title, body, yes, fn) { showDialog(title, D('p', {}, body), E('div', 'actions top-space', btn('بازگشت', () => dlg.close()), btn(yes, () => { dlg.close(); fn(); }, 'primary'))); }
function keyId() { if (globalThis.crypto?.randomUUID)
    return crypto.randomUUID(); let a = new Uint32Array(4); crypto.getRandomValues(a); return Array.from(a, x => x.toString(16).padStart(8, '0')).join(''); }
function route() { let u = currentPath(); let q = u.indexOf('?'); let a = (q < 0 ? u : u.slice(0, q)).split('/').filter(Boolean).map(x => { try {
    return decodeURIComponent(x);
}
catch {
    return x;
} }); return { p: a[0] || 'home', s: a.slice(1), query: new URLSearchParams(q < 0 ? '' : u.slice(q + 1)) }; }
function go(path) { const h = '#/' + path; if (location.hash === h)
    render();
else
    location.hash = h; }
function currentPath() { let h = location.hash.slice(1).replace(/^\//, ''); if (h)
    return h; let m = location.pathname.slice(storefrontBase.length).match(/^\/(product|blog)\/([^/]+)\/?$/); return m ? (m[1] === 'blog' ? 'article' : 'product') + '/' + m[2] : 'home'; }
function requireUser() { if (db.user)
    return true; backTo = currentPath(); go('login'); return false; }
function brand() { return D('a', { class: 'brand', href: '#/home', 'aria-label': db.settings.brand + '، صفحه اصلی' }, D('img', { src: '/assets/art/mark.svg?v=real20', alt: '', width: 38, height: 38 }), D('span', {}, D('strong', {}, db.settings.brand || 'SPNAS'), D('small', { class: 'english' }, 'DIGITAL STORE'))); }
function updateThemeIcons(){
 for(const button of document.querySelectorAll('.theme-toggle,.mobile-theme')){
  button.querySelector('svg')?.replaceWith(I(theme==='light'?'moon':'sun'));
  button.setAttribute('aria-label',theme==='light'?'فعال کردن حالت تیره':'فعال کردن حالت روشن');
 }
}
function toggleTheme() { theme = theme === 'dark' ? 'light' : 'dark'; applyTheme(); updateThemeIcons(); if(!saveLocal('theme', theme))return toast('پوسته فقط تا بازخوانی صفحه تغییر کرد.'); toast(theme === 'light' ? 'حالت روشن فعال شد' : 'حالت تیره فعال شد'); }

function closeNav(focus=false){
 const menu=$('#mobile-menu.open')
 if(!menu)return
 const toggle=$('[aria-controls="mobile-menu"]')
 menu.classList.remove('open')
 toggle?.setAttribute('aria-expanded','false')
 if(focus)toggle?.focus({preventScroll:true})
}
window.addEventListener('click',e=>{
 if(e.target.closest('[aria-controls="mobile-menu"],.mobile-theme'))return
 closeNav()
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dlg.open)closeNav(true)
})
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let sectionObserver,activityObserver
function revealSections(){
 sectionObserver?.disconnect()
 activityObserver?.disconnect()
 if(window.IntersectionObserver&&!reduceMotion()){
  activityObserver=new IntersectionObserver(entries=>{
   for(const e of entries)e.target.classList.toggle('off-view',!e.isIntersecting)
  },{rootMargin:'65px'})
  MAIN.querySelectorAll('.product-tile,.deck,.flight,.compass-art').forEach(el=>activityObserver.observe(el))
 }
 if(reduceMotion()||!window.IntersectionObserver||!Element.prototype.animate)return
 sectionObserver=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   const el=entry.target
   sectionObserver.unobserve(el)
   if(!reduceMotion()&&entry.boundingClientRect.top>40)
    el.animate([{opacity:.48,translate:'0 13px'},{opacity:1,translate:'0 0'}],
     {duration:340,easing:'cubic-bezier(.2,.75,.25,1)'})
  }
 })
 MAIN.querySelectorAll('.landing>.shelf,.pass-shop,.story-grid,.sub-questions,.sky-chat,.catalog-view .product-tile,.product-page>.section:not(.product-layout)').forEach(el=>sectionObserver.observe(el))
}
function cartFeedback(source){
 const target=matchMedia('(max-width:740px)').matches?$('#mobile-bar a[href="#/cart"]'): $('[data-testid="cart-link"]')
 if(!target||reduceMotion()||!target.animate)return
 const end=target.getBoundingClientRect()
 const bump=()=>target.animate([{scale:1},{scale:1.18},{scale:1}],{duration:280})
 if(!source?.isConnected||end.bottom<0)return bump()
 const start=source.getBoundingClientRect()
 if(start.top>innerHeight||start.bottom<0)return bump()
 const x=start.left+start.width/2,y=start.top+start.height/2
 const dx=end.left+end.width/2-x,dy=end.top+end.height/2-y
 const token=E('span','cart-flight',I('bag'))
 token.setAttribute('aria-hidden','true')
 document.body.append(token)
 const frame=(u,v,scale,opacity=1)=>({transform:'translate('+u+'px,'+v+'px) scale('+scale+')',opacity})
 const flight=token.animate([frame(x,y,.7),frame(x+dx*.45,y+dy*.58,1),frame(x+dx,y+dy,.46,.5)],
  {duration:410,easing:'ease-in-out'})
 flight.onfinish=()=>{token.remove();if(target.isConnected)bump()}
 flight.oncancel=()=>token.remove()
}
/* Persistent store header, navigation and footer */
function telegramLink(){
 return D('a',{href:'https://t.me/vaslkar',class:'telegram-link'},D('bdi',{dir:'ltr'},'@vaslkar'));
}
function shell() {
    let nav = [['فروشگاه', 'catalog'], ['تخفیف‌ها','sale'],['پرفروش‌ها','best'],['مجله', 'blog'], ['راهنما', 'faq'], ['تماس', 'contact']].filter(([,key])=>!['best','sale'].includes(key)||collection(key).length);
    let men = E('nav', 'mobile-nav wrap', nav.map(([l, r]) => A(l, r)), !previewOnly&&A('سفارش‌های من', 'orders'), A('پشتیبانی', previewOnly?'contact':'tickets'), btn('تغییر روشنایی', toggleTheme, 'secondary mobile-theme', theme==='light'?'moon':'sun'));
    men.id = 'mobile-menu';
    let bMenu = iconbtn('منوی اصلی', 'menu', () => { let on = men.classList.toggle('open'); bMenu.setAttribute('aria-expanded', String(on)); }, { class: 'iconbtn mobile-controls', 'aria-controls': 'mobile-menu', 'aria-expanded': 'false' });
    let ct = cart.reduce((n, x) => n + x.quantity, 0), cartLink = A('', 'cart', 'iconbtn', 'cart', { 'aria-label': 'سبد خرید، ' + fmt(ct) + ' عدد', 'data-testid': 'cart-link' });
    if (ct)
        cartLink.append(E('span', 'qtybadge', fmt(ct)));
    let account = A(D('span', { class: 'account-label' }, db.user ? db.user.name : previewOnly?'حساب من':'ورود / ثبت‌نام'), 'account', 'button secondary', 'user', { 'aria-label': db.user || previewOnly ? 'حساب کاربری' : 'ورود / ثبت‌نام' });
    $('#shell-head').replaceChildren(E('header', 'shellhead', E('div', 'wrap headrow', bMenu, brand(), D('nav', { class: 'headernav', 'aria-label': 'ناوبری اصلی' }, nav.map(([l, r]) => A(l, r))), E('div', 'headtools', btn(E('span', 'wide-label', 'جست‌وجو'), searchDialog, 'secondary search-open', 'search', { 'aria-label': 'جستجوی محصولات' }), iconbtn('تغییر روشنایی', theme==='light'?'moon':'sun', toggleTheme, { class: 'iconbtn theme-toggle' }), account, cartLink)), men, E('div', 'catrail', D('nav', { class: 'wrap rail', 'aria-label': 'دسته‌بندی محصولات' }, A('همه دسته‌ها', 'catalog', '', 'grid'), db.categories.map(c => A(categoryTitle(c), 'catalog?category=' + enc(c.id)))))));
    $('#shell-foot').replaceChildren(storeFooter());
    mobileBar()
}
function storeFooter(){
 const group=(title,links)=>D('nav',{'aria-label':title},D('h3',{},title),links.map(([label,url])=>A(label,url)))
 const top=D('button',{type:'button',class:'rise',onclick:()=>{
  document.querySelector('#shell-head a.brand')?.focus({preventScroll:true})
  shopScroller().scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }},'بالای صفحه',I('arrow'))
 return E('div','night-foot',E('div','wrap',
  E('div','night-bar',brand(),top),
  E('div','night-links',
   group('فروشگاه',[['همهٔ محصولات','catalog'],['مجله','blog'],['دربارهٔ ما','about'],['انتخاب هوشمند','finder']]),
   group('حساب من',[['داشبورد','account'],...(previewOnly?[['سبد خرید','cart'],['انتخاب اشتراک','finder']]:[['سفارش‌ها','orders'],['تیکت‌ها','tickets']])]),
   group('راهنما',[['پرسش‌ها','faq'],['پشتیبانی','contact'],['شرایط خرید','terms'],['حریم خصوصی','privacy']])),
  E('div','night-end',D('span',{},'© '+db.settings.brand+' · اشتراک‌های دیجیتال'),
   D('a',{href:'https://t.me/vaslkar',dir:'ltr'},'@vaslkar',I('paperPlane')))))

}

let identityGeneration=0;
const identityChannel=typeof BroadcastChannel==='function'?new BroadcastChannel('spnas-identity'):null;
function discardIdentity(){
 identityGeneration++;epoch++;
 if(dlg.open)dlg.close();
 dlg.replaceChildren();MAIN.replaceChildren(loading());
 db.user=null;db.csrfToken='';shell();location.reload();
}
if(identityChannel)identityChannel.onmessage=discardIdentity;
window.addEventListener('visibilitychange',async()=>{
 if(document.hidden||!db.csrfToken)return;
 const generation=identityGeneration;
 try{
  const r=await fetch(storefrontBase+'/api/session',{credentials:'same-origin',cache:'no-store'});
  if(!r.ok)throw Error();
  const s=await r.json();
  if(generation===identityGeneration&&s.csrfToken!==db.csrfToken)discardIdentity();
 }catch{if(db.user&&generation===identityGeneration)discardIdentity()}
});
/* Same-origin API, form and accessible feedback helpers */
async function request(path,method='GET'){
 if(method==='GET' && path==='bootstrap'){
   const response=await fetch(storefrontBase+'/catalog.json?v=real20')
   if(!response.ok)throw Error('فهرست محصولات دریافت نشد.')
   return response.json()
 }
 if(method==='GET' && path.includes('/reviews?'))return {reviews:[],hasMore:false}
 throw Error('این قابلیت در نسخهٔ نمایشی فعال نیست.')
}
async function refresh() { db = await request('bootstrap'); shell(); return db; }
function errorBox(e, fn) { return E('div', 'error', D('p', {}, e.message || 'خطای نامشخص'), fn && btn('تلاش دوباره', fn, 'secondary')); }
const formErr = f => { let e = f.querySelector('.formerr'); if (!e) {
    e = D('div', { class: 'formerr', role: 'alert' });
    f.append(e);
} return e; };
function wireForm(f, fn) { f.addEventListener('submit', async (e) => { e.preventDefault(); if (f.dataset.busy === '1' || !f.reportValidity())
    return; f.dataset.busy = '1'; let buttons = [...f.querySelectorAll('button[type=submit]')], err = formErr(f); err.textContent = ''; buttons.forEach(b => b.disabled = true); try {
    await fn(Object.fromEntries(new FormData(f)), f);
}
catch (e) {
    err.textContent = e.message;
    err.scrollIntoView({ block: 'nearest' });
}
finally {
    buttons.forEach(b => b.disabled = false);
    delete f.dataset.busy;
} }); return f; }
const input = (name, attrs = {}) => D('input', { name, ...attrs }), field = (title, control, help) => D('label', { class: 'field' }, D('span', {}, title), control, help && E('small', 'field-help', help)), submit = (s, test) => D('button', { type: 'submit', class: 'button primary', 'data-testid': test }, s);
const textArea = (name, val = '', attrs = {}) => D('textarea', { name, ...attrs }, val);
const select = (name, opts, value) => D('select', { name }, opts.map(([val, txt]) => D('option', { value: val, selected: String(val) === String(value) }, txt)));
const visibleVariants = p => (p.variants || []).filter(v => v.active !== false && v.active !== 0), catName = p => categoryTitle(db.categories.find(c => String(c.id) === String(p.categoryId)));
function categoryTitle(c){return c?.slug==='vpn'?'محصول':c?.slug==='games'?'گیم':c?.name||'محصول دیجیتال'}
const productPath = p => 'product/' + enc(p.slug), articlePath = a => 'article/' + enc(a.slug), findProduct = s => db.products.find(p => p.slug === s);

/* Catalog cards and locally hosted original cover art */
const coverIndex = k => ({ __proto__: null, 'chatgpt': 0, 'gemini': 3, 'claude': 1, 'perplexity': 2, 'console-credit': 4, 'office-tools': 5, 'choose-plan': 3, 'api-vs-subscription': 4, 'safe-digital-purchase': 0, 'order-tracking': 2 }[k] ?? digest(k) % 6);
const digest = s => [...String(s)].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 0);
function artPath(url, key) { if (typeof url === 'string' && url.startsWith('/assets/') && !url.includes('..') && !/[?#\\]/.test(url))
    return url;
    return '/assets/art/cover-' + coverIndex(key) + '.svg'; }
function img(url, key, cl, alt = '') { let fallback = '/assets/art/cover-' + coverIndex(key) + '.svg', el = D('img', { src: artPath(url, key), alt, loading: 'lazy', decoding: 'async', class: cl || '', referrerpolicy: 'no-referrer' }); el.addEventListener('error', () => { if (!el.src.endsWith(fallback))
    el.src = assetPath(fallback); }, { once: true }); return el; }
const brands = {
    chatgpt:['openai','نوشتن و برنامه‌نویسی',['نوشتن','برنامه‌نویسی','تحلیل داده']],
    gemini:['gemini-color','تصویر و تحلیل داده',['تصویر','تحلیل داده','نوشتن']],
    claude:['claude-color','تحلیل سند و کدنویسی',['پژوهش','نوشتن','برنامه‌نویسی']],
    perplexity:['perplexity-color','جست‌وجو با ذکر منابع',['پژوهش']]
};
const mainSlugs=['chatgpt','gemini','claude','perplexity','roblox','apple-music','youtube-premium','spotify','surfshark','windscribe'];
Object.assign(brands,{
 'apple-music':['apple-music','موسیقی و آلبوم',['موسیقی','اپل']],
 'youtube-premium':['youtube-premium','ویدیو و موسیقی',['ویدیو','یوتیوب']],
 spotify:['spotify','موسیقی و پادکست',['موسیقی','اسپاتیفای']],
 roblox:['roblox','اعتبار گیم',['بازی','روبلاکس']],
 surfshark:['surfshark','وی‌پی‌ان دوماهه',['وی‌پی‌ان','سرف‌شارک']],
 windscribe:['windscribe','وی‌پی‌ان یک‌ساله',['وی‌پی‌ان','ویندسکرایب']]
});
function displayProducts(){return db.products.slice()}
const telegram=(message)=>'https://t.me/vaslkar?text='+encodeURIComponent(message);
function askPrice(p){
 return D('a',{class:'button primary inquiry-action',href:telegram('سلام، لطفاً قیمت و موجودی '+p.name+' را اعلام کنید.')},I('paperPlane'),'استعلام در تلگرام')
}
const brandOf = p => Object.hasOwn(brands,p.slug) ? brands[p.slug] : null;
const logo = (p,lazy=false) => D('img',{loading:lazy?'lazy':'eager',decoding:'async',src:'/assets/brands/'+brandOf(p)[0]+'.svg',alt:'',class:'service-logo'});
function artwork(p) {
    if(p.image)return img(p.image,p.slug,'art');
    if(!brandOf(p)){
        const category=db.categories.find(c=>c.id===p.categoryId)?.slug;
        const key=({office:'office',gift:'gift',learning:'learning',design:'design',developer:'developer',security:'security',team:'user',premium:'star'})[category]||'box';
        return E('div','category-art art-'+key,E('span','category-symbol',I(key)));
    }
    return E('div','service-art '+p.slug,logo(p));
}
function discounted(v) { return v && v.listPrice>v.price; }
function priceTag(v) {
    if (!discounted(v)) return money(v.price);
    return E('span','marked-price',D('del',{},fmt(v.listPrice)),money(v.price));
}
function startingPlan(p) {
    if(p.offer)return p.offer;
    const variants=visibleVariants(p);
    const plans = p.slug==='chatgpt' && variants.some(v=>v.group==='بسته‌های پایه')
        ? variants.filter(v=>v.group==='بسته‌های پایه') : variants;
    return plans.reduce((best,v)=>!best||v.price<best.price?v:best,null);
}
// Ease toward the pointer along the shortest arc, including across the angle wrap.
function edgeLight(tile) {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rim = E('span','rim');
    rim.setAttribute('aria-hidden','true');
    tile.append(rim);
    let frame, angle=0, target=0, last=0;
    function paint(now) {
        frame=0;
        if (!tile.isConnected || motion.matches) return;
        const dt=Math.min(50,now-last);
        last=now;
        const delta=Math.atan2(Math.sin(target-angle),Math.cos(target-angle));
        angle+=delta*(1-Math.exp(-dt/72));
        tile.style.setProperty('--beam-x',(50+50*Math.cos(angle))+'%');
        tile.style.setProperty('--beam-y',(50+50*Math.sin(angle))+'%');
        if (Math.abs(delta)>.005) frame=requestAnimationFrame(paint);
    }
    function follow(e) {
        if (motion.matches) return;
        const r=tile.getBoundingClientRect();
        const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
        if (Math.hypot(x,y)>.055) target=Math.atan2(y,x);
        if (!tile.classList.contains('tracking')) angle=target;
        tile.classList.add('tracking');
        tile.style.setProperty('--drift-x',x*7+'px');
        tile.style.setProperty('--drift-y',y*6+'px');
        if (!frame) {
            last=performance.now();
            frame=requestAnimationFrame(paint);
        }
    }
    function clear(){
        cancelAnimationFrame(frame);
        frame=0;
        tile.classList.remove('tracking');
    }
    if(matchMedia('(hover:none)').matches)return tile;
    tile.addEventListener('pointerdown',follow);
    tile.addEventListener('pointermove',follow,{passive:true});
    tile.addEventListener('pointerleave',clear);
    tile.addEventListener('pointercancel',clear);
    tile.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse') clear();});
    return tile;
}
// Share the same vector artwork across all product cards.
// Reuse the local SVG paths even when a swipe happens before external assets load.
function cardMark(p){
 const id='sp-mark-'+brandOf(p)[0]
 if(!document.getElementById(id))return logo(p)
 const ns='http://www.w3.org/2000/svg'
 const svg=document.createElementNS(ns,'svg')
 const use=document.createElementNS(ns,'use')
 svg.setAttribute('class','service-logo')
 svg.setAttribute('aria-hidden','true')
 svg.setAttribute('viewBox',document.getElementById(id).getAttribute('viewBox'))
 use.setAttribute('href','#'+id)
 svg.append(use)
 return svg
}
function productVisual(p){
 if(p.image)return artwork(p)
 const category=db.categories.find(c=>c.id===p.categoryId)?.slug
 const icon=({team:'user',premium:'star'})[category]||category
 const mark=brandOf(p)?cardMark(p):I(icon)
 return D('div',{class:'product-visual','data-service':p.slug,'aria-hidden':'true'},
  E('span','light-trail'),E('span','plinth'),E('span','emblem',mark))
}
function productCard(p) {
    const target=p.offer || startingPlan(p);
    const inquiry=!target;
    const href = p.offer ? '#/'+productPath(p)+'?variant='+enc(target.id) : '#/'+productPath(p);
    return edgeLight(D('a',{class:'itemcard product-tile',href,'data-shape':p.slug,'data-testid':'product-card'},
        E('div','cardimage',productVisual(p),E('span','plan-count',inquiry?'استعلام':fmt(visibleVariants(p).length)+' بسته')),
        E('div','cardinfo',D('h3',{},p.name),E('span','purpose',p.offer?.name || (['surfshark','windscribe'].includes(p.slug)?'آی‌پی ثابت برای ترید':brandOf(p)?.[1]) || catName(p)),E('span','details-line',target?[target.duration,target.group==='بسته‌های پایه'?'':target.group].filter(Boolean).join(' · '):'استعلام از پشتیبانی')),
        E('div','cardfoot',target ? D('span',{},D('small',{},p.offer||visibleVariants(p).length===1?'قیمت':'شروع از'),priceTag(target)):E('strong','inquire','استعلام قیمت'),I('arrow'))));
}
function collection(kind) {
    if (kind==='sale') return db.products.flatMap(p=>visibleVariants(p).filter(discounted).map(offer=>({...p,offer})));
    return db.products.filter(p=>p.salesRank).sort((a,b)=>a.salesRank-b.salesRank);
}
function collectionPage(kind) {
    const sale=kind==='sale', items=collection(kind);
    const title=sale?'تخفیف‌ها':'پرفروش‌ها';
    return D('div',{},crumbs(title),head('SPNAS', title, sale ?
        ('قیمت نهایی هر بسته با تخفیف محاسبه شده است.') :
        'بر اساس سفارش‌های پرداخت‌شده.'),
        items.length ? E('div','cards',items.map(productCard)) : empty(sale?'در حال حاضر بستهٔ تخفیف‌دار نداریم.':'هنوز فروش کافی برای رتبه‌بندی ثبت نشده است.',A('مشاهده محصولات','catalog','button primary')));
}
function planDetails(v) {
    const facts=[['نوع دسترسی',v.accessType],['مدت اعتبار',v.duration],['فعال‌سازی',v.delivery],['ضمانت',v.warranty]];
    return E('div','facts',
        facts.filter(([,value])=>value?.trim()).map(([key,val])=>E('div','fact',D('span',{},key),D('b',{},val))),

        A('پرسش از پشتیبانی',previewOnly?'contact':'tickets','textlink','ticket'));
}
function articleImage(a){
    if(!a.cover&&a.slug==='api-vs-subscription')return '/assets/art/scene-apple-music.webp';
    const art={'choose-plan':'selectPlan','safe-digital-purchase':'privacy','order-tracking':'parcel'};
    return a.cover||(Object.hasOwn(art,a.slug)?'/assets/art/guide-'+art[a.slug]+'.svg':'');
}
function articleCard(a) { return D('a', { class: 'itemcard', href: '#/article/' + enc(a.slug) }, E('div', 'cardimage', img(articleImage(a), a.slug, 'art')), E('div', 'cardinfo', D('small', {}, 'مجله / راهنما'), D('h3', {}, a.title), D('p', {}, a.summary)), E('div', 'cardfoot', D('small', {}, 'خواندن مطلب'), I('arrow'))); }
function showcase(products, title, action) {
    if (!products.length) return empty('هنوز محصولی منتشر نشده است.');
    const strip = E('div', 'offer-strip', products.map(productCard));
    const step=()=>strip.firstChild.getBoundingClientRect().width+parseFloat(getComputedStyle(strip).columnGap);
    const slide = direction => strip.scrollBy({left:direction*step()});
    let drag;
    strip.addEventListener('dragstart',e=>e.preventDefault());
    strip.addEventListener('pointerdown',e=>{
        if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,start:strip.scrollLeft,id:e.pointerId};
    });
    strip.addEventListener('pointermove',e=>{
        if(!drag||drag.id!==e.pointerId||!(e.buttons&1))return;
        const dx=e.clientX-drag.x;
        if(!drag.moved&&Math.abs(dx)<6)return;
        if(!drag.moved){
            drag.moved=true;strip.setPointerCapture(e.pointerId);strip.classList.add('dragging');
        }
        strip.scrollLeft=drag.start-dx;
    });
    function finish(){
        if(!drag)return;
        const moved=drag.moved;drag=null;
        if(!moved)return;
        const target=Math.round(strip.scrollLeft/step())*step();
        strip.classList.remove('dragging');
        strip.scrollTo({left:target});
    }
    strip.addEventListener('pointerup',finish);
    strip.addEventListener('lostpointercapture',finish);
    strip.addEventListener('pointercancel',finish);
    strip.addEventListener('pointerleave',()=>{if(!drag?.moved)drag=null});
    if(!title){
        strip.tabIndex=0;
        strip.setAttribute('role','region');
        strip.setAttribute('aria-label','محصولات');
        const indicator=E('div','rail-position',E('i',''));
        indicator.setAttribute('aria-hidden','true');
        function position(){
            const range=strip.scrollWidth-strip.clientWidth;
            indicator.hidden=range<=0;
            indicator.firstChild.style.transform='translateX('+(-300*Math.min(1,Math.abs(strip.scrollLeft)/(range||1)))+'%)';
        }
        strip.addEventListener('scroll',position,{passive:true});
        if(window.ResizeObserver)new ResizeObserver(position).observe(strip);
        return E('section','offer-band',strip,indicator);
    }
    const prev = btn('›', () => slide(1), 'slide', null, {'aria-label':'محصول قبلی'});
    const next = btn('‹', () => slide(-1), 'slide', null, {'aria-label':'محصول بعدی'});
    function update() {
        prev.disabled = strip.scrollLeft >= -1;
        next.disabled = Math.abs(strip.scrollLeft) + strip.clientWidth >= strip.scrollWidth - 1;
        prev.hidden = next.hidden = strip.clientWidth >= strip.scrollWidth;
    }
    strip.onscroll = update;
    if(window.ResizeObserver)new ResizeObserver(update).observe(strip);
    return E('section','offer-band',sect(title, null, E('div','wraprow',action,prev,next)),strip);
}
Object.assign(paths,{
    selectPlan:'M4 4h16v16H4zM8 12l3 3 5-6',
    bankCard:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM2 9h20M6 15h4',
    parcel:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5v4',
    privacy:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
    headset:'M3 14v-2a9 9 0 0 1 18 0v5q0 4-5 4h-3M3 12h4v6H5q-2 0-2-2zm18 0h-4v6h3',
    refund:'M9 4L3 10l6 6M3 10h12a6 6 0 0 1 0 12h-3',
    codeGuide:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
    refreshPlan:'M3 11a9 9 0 0 1 16-5l2 3m0-6v6h-6M21 13a9 9 0 0 1-16 5l-2-3m0 6v-6h6',
    paperPlane:'M2 10L22 2l-6 20-5-8-9-4zm9 4L22 2',
    play:'M5 3l15 9-15 9z',
    learning:'M2 4q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 5v15',
    security:'M12 2L3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
    developer:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
    gift:'M3 8h18v4H3zM5 12v9h14v-9M12 21V8C1 7 8-3 12 8c4-11 11-1 0 0',
    design:'M2 9l5-6h10l5 6-10 12zM2 9h20M7 3l5 18 5-18',
    office:'M3 7h18v14H3zM8 7V3h8v4M3 12q9 4 18 0M12 13v3'
});
const realGroups=[
 ['ai','هوش مصنوعی','spark',mainSlugs.slice(0,4)],
 ['media','موسیقی','play',['apple-music','youtube-premium','spotify']],
 ['games','گیم','grid',['roblox']],
 ['vpn','محصول','security',['surfshark','windscribe']]
];
function groupName(p){return realGroups.find(g=>g[3].includes(p.slug))?.[1]||catName(p)}
function subscriptionPicker(products){
 const services=[
  ['chatgpt','ChatGPT','mint'],['gemini','Gemini','sky'],['claude','Claude','sun'],
  ['perplexity','Perplexity','sea'],['spotify','Spotify','green'],
  ['apple-music','Apple Music','rose'],['youtube-premium','YouTube Premium','red']
 ].map(([slug,name,tone])=>({p:products.find(p=>p.slug===slug),name,tone})).filter(s=>s.p)
 if(!services.length)return null
 const tabs=D('div',{class:'pass-tabs',role:'group','aria-label':'انتخاب سرویس'})
 const panel=D('div',{class:'pass-panel','aria-live':'polite'})
 const picker=E('section','pass-shop',sect('بسته‌های اشتراک',null,A('همه سرویس‌ها','catalog','textlink','arrow')),E('div','pass-dock',tabs,panel))
 function build({p,name,tone}){
  const all=visibleVariants(p)
  const base=all.filter(v=>v.group==='بسته‌های پایه')
  const plans=(base.length?base:all).slice().sort((a,b)=>a.price-b.price)
  const subtitle=p.slug==='apple-music'?'منطقهٔ حساب اپل را انتخاب کن':brandOf(p)[1]
  const cover=E('div','pass-cover',
   E('div','pass-copy',D('bdi',{dir:'ltr'},name),D('span',{},subtitle)),
   E('div','pass-emblem',D('img',{loading:'lazy',decoding:'async',class:'pass-land',src:'/assets/art/view-'+tone+'.svg',alt:''}),logo(p)))
  const rows=E('div','pass-rows')
  if(!plans.length){
   rows.append(askPrice(p),A(['جزئیات سرویس',I('arrow')],productPath(p),'pass-foot pass-link'))
  }else{
   const row=v=>A([
    E('span','plan-line',D('bdi',{},v.name),I('arrow')),
    priceTag(v)
   ],productPath(p)+'?variant='+enc(v.id),'pass-row')
   const choices=E('div','pass-grid',plans.slice(0,2).map(row))
   rows.append(choices)
   if(plans.length>2){
    const label=fmt(plans.length-2)+' بستهٔ دیگر'
    const more=D('details',{class:'pass-more'},D('summary',{},label,I('down')),
      E('div','pass-grid',plans.slice(2).map(row)))
    more.ontoggle=()=>{more.firstChild.firstChild.textContent=more.open?'بستن فهرست':label}
    rows.append(more)
   }
   const foot=A([plans.length<=2&&plans[0].duration,E('span','pass-all','جزئیات سرویس',I('arrow'))],productPath(p),'pass-foot')
   if(plans.length>2)foot.classList.add('more-foot')
   rows.append(foot)
  }
  return [cover,rows]
 }
 const views=services.map(build)
 const motions=new WeakMap()
 let active=-1
 function show({tone},index){
  if(active===index)return
  const previous=active
  active=index
  if(previous>=0)history.replaceState({...history.state,service:services[index].p.slug},'')
  Array.from(tabs.children).forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
  panel.dataset.tone=tone
  const [cover,rows]=views[index]
  const expanded=rows.querySelector('details[open]')
  if(expanded)expanded.open=false
  panel.replaceChildren(cover,rows)
  if(previous<0 || matchMedia('(prefers-reduced-motion: reduce)').matches || !cover.animate)return
  const direction=index>previous?-1:1
  for(const [node,offset,ms] of [[cover.lastChild,24,195],[cover.firstChild,12,150],[rows,10,155]]){
   motions.get(node)?.cancel()
   motions.set(node,node.animate([{opacity:.55,transform:'translateX('+direction*offset+'px)'},{opacity:1,transform:'translateX(0)'}],
    {duration:ms,easing:'cubic-bezier(.2,.75,.24,1)'}))
  }
 }
 services.forEach((s,i)=>tabs.append(D('button',{type:'button',title:s.name,'aria-label':s.name,onclick:()=>show(s,i)},E('span','pass-icon',logo(s.p),I('check')),D('bdi',{dir:'ltr'},s.name.replace(' Premium','')))))
 const initial=Math.max(0,services.findIndex(s=>s.p.slug===history.state?.service))
 show(services[initial],initial)
 return picker
}
paths.clock='M12 4a8 8 0 1 1-7.6 5M4 3v6h6M12 8v5l3 2'
function subscriptionHelp(){
 const questions=[FAQs[3],FAQs[5],FAQs[2],FAQs[1]]
 const icons=['apple-music','spotify']
 const list=E('div','question-list',questions.map(([q,a],i)=>{
  const mark=icons[i]?logo({slug:icons[i]},true):I(i===2?'security':'clock')
  return D('details',{},D('summary',{},E('span','ask-mark',mark),D('span',{},q),I('down')),D('p',{},a))
 }))
 return E('section','sub-help',
  E('div','sub-questions',sect('پیش از خرید',null,A('همهٔ پرسش‌ها','faq','textlink','arrow')),list),
  E('div','sky-chat',
   E('div','flight',D('img',{loading:'lazy',decoding:'async',src:'/assets/art/flight.svg',alt:'',width:240,height:200})),
   E('div','chat-copy',E('span','chat-kind',I('paperPlane'),'پشتیبانی تلگرام'),
    D('h2',{},'برای انتخاب یا تمدید کمک می‌خوای؟'),
    D('p',{},'نام سرویس و سؤال خود را در تلگرام برای پشتیبانی بفرستید.'),
    D('a',{class:'chat-go',href:'https://t.me/vaslkar'},'شروع گفت‌وگو',I('arrow')))))
}
function guideCard(a,index){
 const icon=/سفارش/.test(a.title)?'box':/حساب/.test(a.title)?'security':/API/i.test(a.title)?'developer':'learning'
 const minutes=Math.max(1,Math.ceil(a.body.trim().split(/\s+/).length/200))
 if(index===0){
  const deck=E('span','deck',['gemini','spotify','chatgpt'].map(slug=>
   E('span','pass-print',logo({slug},true),D('bdi',{dir:'ltr'},'SPNAS'),I('spark'))))
  deck.setAttribute('aria-hidden','true')
  return A([E('span','lead-copy',E('span','lead-kicker',I('spark'),'راهنمای شروع'),D('b',{},a.title),
   E('span','read-now','مطالعهٔ راهنما',I('arrow'))),deck],articlePath(a),'lead-story')
 }
 return A([E('span','story-glyph '+icon,I(icon)),D('b',{},a.title),
  E('span','read-time',fmt(minutes)+' دقیقه'),I('arrow')],articlePath(a),'brief-story')
}
const previewOnly=true
Object.assign(paths,{
 house:'M3 10L12 2l9 8v11h-6v-7H9v7H3Z',
 heart:'M12 21 3.4 12.5C-2 6 6 0 12 6c6-6 14 0 8.6 6.5Z',
 wand:'M3 21l-1-2 13-13 3 3L5 22ZM11 10l3 3M5 2v6M2 5h6M19 13v7M16 16.5h6M20 1v4M18 3h4'
})
function shopScroller(){
 const area=document.getElementById('shop-scroll');
 return area&&getComputedStyle(area).display!=='contents'?area:window;
}
function mobileBar(){
 if(!document.getElementById('shop-scroll')){
  const area=D('div',{id:'shop-scroll'});
  const header=$('#shell-head');
  header.before(area);
  area.append(header,MAIN,$('#shell-foot'));
 }

 let bar=$('#mobile-bar')
 if(!bar){
  bar=D('nav',{id:'mobile-bar','aria-label':'دسترسی سریع'})
  document.body.append(bar)
 }
 const count=cart.reduce((n,r)=>n+r.quantity,0)
 const page=route().p
 const active=page==='summary'?'cart':['product','sale','best','tour','finder'].includes(page)?'catalog':
  ['orders','order','tickets','ticket','settings','login','register'].includes(page)?'account':page
 const links=[['home','خانه','house'],['catalog','محصولات','grid'],['search','جست‌وجو','search'],['cart','سبد خرید','cart'],['account','حساب من','user']]
 bar.replaceChildren(...links.map(([key,title,icon])=>{
  const content=[E('span','mb-icon',I(icon),key==='cart'&&count>0&&E('b','mb-count',fmt(count))),title]
  if(key==='search')return D('button',{type:'button',onclick:searchDialog,'aria-haspopup':'dialog'},content)
  return D('a',{href:'#/'+key,'aria-current':key===active?'page':null,onclick:e=>{
    if(page===key&&location.hash==='#/'+key){e.preventDefault();shopScroller().scrollTo({top:0,behavior:'instant'})}
  }},content)
 }))
}
const localKey=k=>'studio-'+(db.user?.id??'guest')+'-'+k
function liked(){
 const list=readLocal(localKey('saved'),[])
 return Array.isArray(list)?list.filter(id=>locate(id)):[]
}
function saveButton(id,after){
 const button=D('button',{type:'button',class:'save-plan'})
 function paint(){
  const on=liked().includes(id)
  button.setAttribute('aria-pressed',String(on))
  button.setAttribute('aria-label',on?'حذف از علاقه‌مندی‌ها':'ذخیره در علاقه‌مندی‌ها')
  button.replaceChildren(I('heart'),D('span',{},on?'ذخیره شد':'ذخیره'))
 }
 button.addEventListener('savedchange',paint)
 paint()
 button.onclick=()=>{
  const ids=liked(),on=ids.includes(id)
  if(!saveLocal(localKey('saved'),on?ids.filter(x=>x!==id):[id,...ids]))return toast('ذخیره در این مرورگر ممکن نیست.')
  document.querySelectorAll('.save-plan').forEach(el=>el.dispatchEvent(new Event('savedchange')))
  after?.()
  toast(on?'از علاقه‌مندی‌ها حذف شد.':'در داشبورد این مرورگر ذخیره شد.')
 }
 return button
}
const planURL=(p,v)=>productPath(p)+'?variant='+enc(v.id)
function planLink({p,v},reason,after){
 return E('div','short-plan',
  A([E('span','mini-logo',brandOf(p)?logo(p,true):I('box')),
    E('span','short-text',D('small',{},p.name),D('bdi',{},v.name),reason&&D('small',{},reason)),
    priceTag(v),I('arrow')],planURL(p,v),'plan-route'),saveButton(v.id,after))
}
const useCases=[
 ['نوشتن و کدنویسی','developer',['chatgpt','claude','gemini']],
 ['پژوهش و تحلیل سند','learning',['perplexity','claude','gemini','chatgpt']],
 ['تصویر و داده','spark',['gemini','chatgpt']],
 ['موسیقی','note',['apple-music','spotify']],
 ['ویدیو','play',['youtube-premium']],
 ['آی‌پی ثابت برای ترید','security',['surfshark','windscribe']]
]
const caps=[300000,500000,810000,1200000,0]
function matchesFor([purpose,limit,audience]){
 const [,,slugs]=useCases[purpose]
 const cap=caps[limit]
 const pool=[]
 for(const slug of slugs){
  const p=findProduct(slug)
  if(!p)continue
  for(const v of visibleVariants(p)){
   if(!Number.isFinite(v.price)||v.price<=0)continue
   pool.push({p,v})
  }
 }
 const affordable=pool.filter(({v})=>!cap||v.price<=cap).sort((a,b)=>(audience?b.v.price-a.v.price:a.v.price-b.v.price))
 return affordable.slice(0,3)
}
function compass(){
 return E('span','compass-art',I('wand'),I('spark'),I('spark'),I('spark'))
}
function comparison(){
 const groups=db.products.filter(p=>mainSlugs.includes(p.slug)&&visibleVariants(p).length)
 if(!groups.length)return null
 return E('section','plan-deck',sect('مقایسه بسته‌ها',null,A('همه محصولات','catalog','textlink','arrow')),
  E('div','deck-grid',groups.map(p=>E('article','bundle-card',
   E('div','bundle-name',logo(p,true),D('h3',{},p.name)),
   visibleVariants(p).map(v=>A([
    E('span','bundle-label',D('bdi',{},v.name),D('small',{},v.duration)),
    priceTag(v),I('arrow')],planURL(p,v),'bundle-option'))))))
}
function orderGuide(){
 const steps=[
  ['bag','انتخاب بسته','مدت و قیمت را بررسی کنید و بسته را به سبد بیفزایید.'],
  ['learning','کپی پیام','در سبد، «بررسی سفارش» و سپس «کپی متن سفارش» را بزنید.'],
  ['paperPlane','ارسال در تلگرام',D('span',{},'پیام را برای ',telegramLink(),' بفرستید.')],
  ['clock','فعال‌سازی','معمولاً ۱۰ دقیقه تا ۱٫۵ ساعت']
 ]
 return E('section','order-guide',sect('چطور سفارش بدهم؟',null,A('سبد خرید','cart','textlink','bag')),
  E('ol','steps19',steps.map(([icon,title,body],i)=>D('li',{},
   E('span','step-pin',I(icon)),E('div','',D('b',{},fmt(i+1)+' · '+title),D('p',{},body))))))
}
function finder(){
 const root=E('section','finder studio')
 const answers=[]
 const questions=[
  ['بیشتر برای چه کاری می‌خوای؟',useCases.map(([name,icon])=>[name,icon])],
  ['سقف بودجه‌ات برای یک بسته چقدره؟',caps.map(c=>[c?'تا '+fmt(c)+' تومان':'محدودیت ندارم','tag'])],
  ['کدام ترتیب را ترجیح می‌دهید؟',[['ارزان‌ترها اول','tag'],['گران‌ترها اول','grid']]]
 ]
 function step(i){
  const out=E('div','quiz-box')
  const title=D('h2',{tabIndex:-1},i<3?questions[i][0]:'نتیجهٔ انتخابت')
  out.append(E('div','quiz-step',i<3?'سؤال '+fmt(i+1)+' از ۳':'پیشنهادهای من',E('span','meter',[0,1,2].map(n=>E('i',n<=i?'filled':'')))),title)
  if(i<3){
   out.append(E('div','quiz-options',questions[i][1].map(([label,icon],n)=>D('button',{type:'button','aria-pressed':String(answers[i]===n),onclick:()=>{answers[i]=n;step(i+1)}},I(icon),label,I('arrow')))))
  }else{
   const results=matchesFor(answers)
   out.append(E('div','choices',answers.map((n,k)=>D('button',{type:'button',onclick:()=>step(k)},questions[k][1][n][0]))))
   saveLocal(localKey('quiz20'),answers)
   if(results.length){
    out.append(hint('بسته‌ها بر اساس کاربرد، بودجه و ترتیب انتخابی شما نمایش داده شده‌اند.'))
    out.append(...results.map(({p,v})=>planLink({p,v},brandOf(p)?.[1])))

   }else{
    out.append(info('برای این ترکیب بسته‌ای پیدا نشد. بودجه یا کاربرد را تغییر دهید.'))
   }
   for(const slug of useCases[answers[0]][2]){const p=findProduct(slug);if(p&&!visibleVariants(p).length)out.append(A(p.name+' · استعلام قیمت',productPath(p),'textlink','arrow'))}
   if(answers[0]===3)out.append(hint('منطقهٔ Apple Music باید با کشور حساب یکی باشد.'))
   out.append(btn('شروع دوباره',()=>{answers.length=0;step(0)},'secondary'))
  }
  if(i)out.append(btn('بازگشت به سؤال قبل',()=>step(i-1),'linkbtn'))
  root.replaceChildren(E('div','studio-top',E('div','',D('small',{},'راهنمای شخصی خرید'),D('h1',{},'اشتراک مناسب من')),compass()),out)
  if(root.isConnected){title.focus({preventScroll:true});root.scrollIntoView({block:'start',behavior:'instant'})}
 }
 step(0)
 return root
}
function dashboard(){
 const member=db.user
 const saved=E('section','desk-block')
 function refreshSaved(){
  const items=liked().map(locate)
  saved.replaceChildren(sect('علاقه‌مندی‌ها',null,tag(fmt(items.length))),
   ...items.map(x=>planLink(x,null,refreshSaved)),hint(items.length?'ذخیره‌شده در این مرورگر':'با لمس قلب کنار بسته، اینجا ذخیره‌اش کن.'))
 }
 refreshSaved()
 const items=cart.map(r=>({item:locate(r.variantId),qty:r.quantity})).filter(x=>x.item)
 const total=items.reduce((sum,x)=>sum+x.item.v.price*x.qty,0)
 const recent=E('section','desk-block',sect('آخرین سفارش‌ها',null,A('همه','orders','textlink')),loading())
 const support=E('section','desk-block',sect('پیام‌های پشتیبانی',null,A('تیکت‌ها','tickets','textlink')),loading())
 function feed(el,path,key,make,emptyText){
  const data=E('div','desk-feed')
  el.lastChild.replaceWith(data)
  const load=async()=>{
   data.replaceChildren(loading())
   try{
    const response=await request(path+'?offset=0')
    const rows=response[key].slice(0,3)
    data.replaceChildren(...(rows.length?rows.map(make):[hint(emptyText)]))
   }catch(e){data.replaceChildren(errorBox(e,load))}
  }
  load()
 }
 if(member){
  feed(recent,'orders','orders',o=>{
   const repeat=o.status==='fulfilled'?o.items.map(item=>locate(item.variantId)).filter(Boolean):[]
   return E('div','desk-order',
    A([E('span','short-text',D('b',{},o.items[0]?.productName||o.number),D('small',{},date(o.createdAt)),money(o.total)),status(o.status)],'order/'+enc(o.id),'desk-row'),
    repeat.map(({p,v})=>A(['خرید دوباره · ',D('bdi',{},v.name),I('arrow')],planURL(p,v),'textlink')))
  },'هنوز سفارشی ثبت نکردی.')
  feed(support,'tickets','tickets',t=>A([D('b',{},t.subject),status(t.status)],'ticket/'+enc(t.id),'desk-row'),'هنوز تیکتی ثبت نکردی.')
 }
 const last=readLocal(localKey('quiz20'),[])
 const suggestions=Array.isArray(last)&&last.length===3&&last.every(Number.isInteger)&&useCases[last[0]]&&caps[last[1]]!==undefined?matchesFor(last):[]
 return E('section','studio dashboard',
  E('div','studio-top',E('div','',D('small',{},'داشبورد من'),D('h1',{},member?'سلام، '+member.name:'حساب مهمان'),
    member?A('پروفایل و خروج','settings','desk-login','user'):previewOnly?D('span',{},'ذخیره‌شده در همین مرورگر'):A('ورود یا ثبت‌نام','login','desk-login','user')),E('span','avatar',I('user'))),
  E('div','desk-links',A(['سبد خرید · '+fmt(items.reduce((n,x)=>n+x.qty,0)),money(total)],'cart','cart-sum','bag'),
    A(['انتخاب هوشمند',D('small',{},'پیدا کردن اشتراک')],'finder','finder-sum','wand')),
  E('div','desk-grid',saved,
    member?[recent,support]:E('section','desk-block',sect('سفارش‌ها و پشتیبانی'),hint(previewOnly?'ثبت‌نام و تیکت در این صفحه فعال نیست. سفارش را در گفتگوی تلگرام با @vaslkar پیگیری کنید.':'برای دیدن سفارش‌ها و تیکت‌ها وارد حساب شو.'),A('ارتباط با پشتیبانی','contact','textlink','arrow')),
    suggestions.length>0&&E('section','desk-block',sect('آخرین پیشنهادها',null,A('انتخاب دوباره','finder','textlink')),suggestions.map(x=>planLink(x,null,refreshSaved))),
    member?.role==='admin'&&A('مدیریت فروشگاه','admin','button secondary')))
}

function trust(){
 return E('section','assured',sect('اشتراک قانونی، خرید مطمئن'),
  E('div','benefits',[
    ['security','ضمانت تا روز آخر','در صورت قطع، فعال‌سازی مجدد یا جایگزینی'],
    ['clock','زمان فعال‌سازی','معمولاً ۱۰ دقیقه تا ۱٫۵ ساعت'],
    ['paperPlane','سفارش و پشتیبانی',telegramLink()]
  ].map(([icon,title,body])=>E('div','benefit',I(icon),E('div','',D('b',{},title),D('div',{},body))))))
}
function storefront(){
    const catalog=displayProducts();
    const items=mainSlugs.map(slug=>catalog.find(p=>p.slug===slug)).filter(Boolean);
    return [E('div','shelf',showcase(items)),subscriptionPicker(catalog),comparison(),
        trust(),orderGuide(),
        collection('best').length>0 && showcase(collection('best'),'پرفروش‌ها',A('مشاهده همه ←','best','textlink')),
        db.articles.length>0 && E('section','section',sect('راهنمای خرید',null,A('مجله SPNAS','blog','textlink','arrow')),
            E('div','story-grid',db.articles.slice(0,4).reverse().map(guideCard))),
        subscriptionHelp()];
}

/* Route integration. The gallery is descriptive, not a second catalog. */
function collectionTour(){
 return E('div','stack',head('SPNAS','گشت در فروشگاه'),A('همهٔ محصولات','catalog','button primary'),
  db.categories.map(c=>A(categoryTitle(c),'catalog?category='+enc(c.id),'itemlink')))
}
function particleStory(){
 return E('div','sp-story',E('section','sp-stage sp-shell',
  E('div','sp-narrative',E('small','sp-index'),D('h1',{}),E('p','sp-caption'),A('ورود به فروشگاه ←','catalog','sp-visit'),E('span','sp-hint','برای ادامه اسکرول کن ↓')),
  E('div','sp-cloud'),E('div','sp-line',E('i',''))))
}
function lightPage(r,pg){
 const brandKeys=['chatgpt','gemini','claude','perplexity']
 const keysFor=slug=>slug==='ai'?brandKeys:[({gift:'roblox',premium:'youtube',audio:'music'})[slug]||slug||'spnas',...(slug==='gift'?['gift']:slug==='premium'?['music']:[])]
 const findCat=id=>db.categories.find(c=>String(c.id)===String(id))
 const categoryRoute=slug=>{
  const category=db.categories.find(c=>c.slug===slug)
  return category?'catalog?category='+enc(category.id):'catalog'
 }
 const destination=k=>({
  roblox:['دیدن گیم','catalog?category=set-games'],gift:['دیدن گیفت‌کارت‌ها',categoryRoute('gift')],youtube:['دیدن موسیقی','catalog?category=set-media'],music:['دیدن موسیقی','catalog?category=set-media'],developer:['ابزار توسعه',categoryRoute('developer')],spnas:['همهٔ محصولات','catalog']
 })[k]||(!findProduct(k)?['همهٔ محصولات','catalog']:['اشتراک '+({chatgpt:'ChatGPT',claude:'Claude',perplexity:'Perplexity',gemini:'Gemini'})[k],'product/'+k])
 const decorate=(node,keys,compact=false)=>{
  if(!node)return
  const wrapper=E('section','sp-shell sp-intro'+(compact?' sp-slim':''))
  node.replaceWith(wrapper)
  const target=E('div','sp-cloud')
  wrapper.append(node,target)
  SPFX.mount(target,keys)
 }
 if(r.p==='home'){
  const hero=pg.querySelector('.hero')
  if(!hero)return
  const art=hero.querySelector('.hero-art')
  if(!art)return
  const cloud=E('div','sp-cloud')
  art.replaceWith(cloud)
  hero.classList.add('has-particles')
  // The canvas supplies the same eased clock for all three positions.
  const front=E('span','mix-wing',logo({slug:mainSlugs[0]}))
  cloud.before(front)
  const tiles=[front,hero.querySelector('.left-wing'),hero.querySelector('.right-wing')]
  const turn=2*Math.PI/3
  function setMark(tile,index){
   const slug=mainSlugs[index%mainSlugs.length]
   if(tile.dataset.slug===slug)return
   tile.dataset.slug=slug
   tile.firstElementChild.replaceWith(logo({slug}))
  }
  let moving=false,direction=1,field
  function place(index,key,u){
   if(!moving){
    moving=true
    direction=tiles[2].dataset.slug===key?-1:1
   }
   const incoming=tiles[direction===1?1:2]
   const rear=tiles[direction===1?2:1]
   // Only refresh a hidden preview, never a visible face.
   if(u>=.5){
    setMark(rear,index+(direction===1?1:mainSlugs.length-1))
    setMark(incoming,index)
   }
   // Carry the particle surface inside the front tile. Transfer it only
   // while transparent, with both service marks visible at the crossing.
   const carrier=u<.5?tiles[0]:incoming
   const blend=Math.min(1,Math.max(0,(Math.abs(u-.5)-.08)/.32))
   const reveal=blend*blend*(3-2*blend)
   if(field){
    if(field.parentNode!==carrier)carrier.append(field)
    field.style.opacity=reveal
   }
   tiles.forEach((tile,n)=>{
    const angle=(direction*u-n)*turn
    const x=Math.sin(angle), depth=(1+Math.cos(angle))/2
    const y=16*x+21*(depth-1)
    tile.style.transform='translate('+78*x+'%,'+y+'%) rotate('+(-4+17*x)+'deg) scale('+(.66+.34*depth)+')'
    tile.style.zIndex=String(Math.round(depth*100))
    tile.style.opacity=.72+.28*depth
    const shade=field&&tile===carrier?reveal:0
    tile.style.setProperty('--depth',shade)
    let opacity=1-shade
    if(tile===rear)opacity*=Math.min(1,Math.abs(u-.5)*4)
    if(tile===incoming&&tile.dataset.slug!==key)opacity*=Math.max(0,1-2*u)
    tile.firstChild.style.opacity=opacity
   })
   if(u===1){
    moving=false
    if(direction===1)tiles.push(tiles.shift())
    else tiles.unshift(tiles.pop())
   }
  }
  // Keep the fallback trio in place until the first particle stamp is ready.
  tiles.forEach(setMark)
  place(0,mainSlugs[0],0)
  moving=false
  SPFX.mount(cloud,mainSlugs,{change(index,key,u){
   if(!cloud.dataset.ready){
    field=cloud.querySelector('.sp-field')
    cloud.dataset.ready='true'
    tiles.forEach((tile,n)=>setMark(tile,index+n))
    place(index,key,0)
    moving=false
    return
   }
   place(index,key,u)
  }})
 }else if(r.p==='catalog'){
  const intro=pg.querySelector('.ai-intro')
  if(intro){decorate(intro,brandKeys);return}
  const head=pg.querySelector('.page-title'),cat=pg.querySelector('select[name=category]')
  if(!head||!cat)return
  const sync=()=>{
   const c=findCat(cat.value)
   const group=realGroups.find(g=>'set-'+g[0]===cat.value)
   const keys=group?.[3]||keysFor(c?.slug)
   head.querySelector('h1').textContent=group?.[1]||(c?categoryTitle(c):'محصولات فروشگاه')
   const cloud=pg.querySelector('.sp-cloud')
   if(cloud)SPFX.mount(cloud,keys)
   else decorate(head,keys)
  }
  cat.addEventListener('change',sync);sync()
 }else if(r.p==='tour'){
  const scenes=[
   ['spnas','فروشگاه SPNAS','برای دیدن سرویس‌های هوش مصنوعی، موسیقی و بازی به پایین بروید.'],
   ['roblox','روبلاکس','برای استعلام اعتبار Roblox، مقدار اعتبار موردنظر را به پشتیبانی بگویید.'],
   ['youtube','یوتیوب','برای تماشای ویدیو با YouTube Premium، به نوع عضویت و کشور فعال‌سازی توجه کن.'],
   ['chatgpt','اشتراک ChatGPT','اشتراک ماهانهٔ ChatGPT برای نوشتن و کدنویسی است.'],
   ['gemini','اشتراک Gemini','برای کار با تصویر و داده، امکانات هر بسته رو ببین.'],
   ['claude','اشتراک Claude','برای بررسی سند و کدنویسی با Claude، شرایط اشتراک را از پشتیبانی بپرسید.'],
   ['perplexity','Perplexity','برای جست‌وجو همراه با منابع، قیمت را از پشتیبانی بپرسید.'],
   ['music','موسیقی و سرگرمی','پیش از خرید اشتراک، مدت اعتبار و شرایط تمدید رو بررسی کن.'],
   ['spnas','انتخاب با توست','همهٔ محصولات رو یک‌جا ببین یا با جستجو سراغ سرویس دلخواهت برو.']
  ]
  if(!pg.querySelector('.sp-stage'))return
  const stage=pg.firstElementChild
  SPFX.mount(stage.querySelector('.sp-cloud'),scenes.map(x=>x[0]),{story:true,change:(i,key)=>{
   const [name,route]=destination(key)
   stage.querySelector('.sp-visit').replaceWith(A(name+' ←',route,'sp-visit'))
   stage.querySelector('h1').textContent=scenes[i][1]
   stage.querySelector('.sp-caption').textContent=scenes[i][2]
   stage.querySelector('.sp-index').textContent='SPNAS    /    '+String(i+1).padStart(2,'0')+'     —     09'
   stage.querySelector('.sp-hint').textContent=i===8?'پایان نمایش':'برای ادامه اسکرول کن ↓'
   stage.querySelector('.sp-line i').style.width=(i+1)/scenes.length*100+'%'
  }})
 }else if(['sale','best','blog','faq','contact','terms'].includes(r.p)){
  decorate(pg.querySelector('.page-title'),[({faq:'learning',contact:'team',terms:'security'})[r.p]||r.p],true)
 }else if(r.p==='article'){
  const spot=pg.querySelector('.spotlight')
  if(spot){const field=E('div','sp-cloud');spot.lastElementChild.replaceWith(field);spot.classList.add('sp-shell','sp-product');SPFX.mount(field,['blog'])}
 }
}

// Render from the API immediately. Upgrade only the current route once Flow loads.
let activeView;
let flowLoading,threeLoading;
function loadScript(src){
 return new Promise((resolve,reject)=>{
  const script=D('script',{src});
  script.onload=resolve;script.onerror=reject;document.head.append(script);
 });
}
function enhanceView(){
    if (!activeView)return;
    if(window.flowReady)SPFX.stop();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const routeName=activeView.r.p;
    if(navigator.connection?.saveData || !['home','tour','catalog','sale','best','blog','faq','contact','terms','article'].includes(routeName))return;
    const view=activeView;
    if(!window.flowReady){
        flowLoading??=loadScript('/assets/particles.js?v=real20')
          .catch(()=>{flowLoading=null;console.warn('نمای ثابت فروشگاه فعال است.')});
        return;
    }
    if(routeName!=='home'&&!window.THREE){
        threeLoading??=import(assetPath('/assets/three.module.js?v=real20')).then(({default:engine})=>{window.THREE=engine});
        threeLoading.then(()=>{if(view===activeView&&window.THREE)enhanceView()})
          .catch(()=>{threeLoading=null;console.warn('نمای ثابت فروشگاه فعال است.')});
        return;
    }
    const {r,pg}=activeView;
    if (!pg.isConnected) return;
    if (r.p==='tour' && !pg.classList.contains('sp-story')) {
        const story=particleStory();
        pg.replaceWith(story);
        activeView.pg=story;
    }
    lightPage(r,activeView.pg);
}
window.addEventListener('spnas-flow-ready',enhanceView,{once:true});

function home() {
    const ai = db.categories.find(c => c.slug === 'ai');
    const q = input('q', {type:'search', placeholder:'جستجوی محصول یا سرویس', 'aria-label':'جستجو در فروشگاه'});
    const search = D('form',{class:'shop-search', role:'search', onsubmit:e=>{
        e.preventDefault();
        const exact = db.products.flatMap(p=>visibleVariants(p).map(v=>({p,v})))
            .filter(({v})=>norm(v.name)===norm(q.value));
        if (exact.length===1) go(productPath(exact[0].p)+'?variant='+exact[0].v.id);
        else go('catalog?q=' + enc(q.value.trim()));
    }},q,D('button',{type:'submit',class:'button primary','aria-label':'جستجو'},I('search')));
    const suggestions=E('div','suggestions');
    bindSearch(q,suggestions,true);
    const rails=E('div','orbit-scene',
        E('span','mix-wing left-wing',logo({slug:mainSlugs[1]})),
        E('span','mix-wing right-wing',logo({slug:mainSlugs[2]})),
        E('div','hero-art',logo({slug:mainSlugs[0]})));
    rails.setAttribute('aria-hidden','true');
    return E('div','landing',E('section','hero orbit',
        E('div','orbit-copy',
            E('div','orbit-kicker',I('spark'),'فروشگاه دیجیتال SPNAS'),
            D('h1',{},'خرید اشتراک و ',E('span','orbit-accent','اعتبار دیجیتال')),
            search,
            E('nav','quicklinks orbit-links',realGroups.map(([id,title,icon])=>
                A(title,'catalog?category='+enc(id==='ai'&&ai?ai.id:'set-'+id),'group-pill '+id,icon)))),rails),suggestions,
        storefront());
}
function offerFor(p,terms){
    const base=norm([p.name,p.description,catName(p),...(brandOf(p)?.[2]||[])].join(' '));
    if(terms.every(t=>base.includes(t)))return p;
    const variants=visibleVariants(p).filter(v=>{
        const text=norm([v.name,v.group,v.duration].join(' '));
        return terms.every(t=>base.includes(t)||text.includes(t));
    });
    const exact=variants.find(v=>norm(v.name)===terms.join(' '));
    return {...p,variants,offer:exact||startingPlan({...p,variants})};
}
const searchIndex=new WeakMap();
function matchesProduct(p, query) {
    const terms=Array.isArray(query)?query:norm(query).split(/\s+/);
    let content=searchIndex.get(p);
    if(content===undefined){content=norm([p.name,p.description,catName(p),...(brandOf(p)?.[2]||[]),...visibleVariants(p).flatMap(v=>[v.name,v.group,v.duration])].join(' '));searchIndex.set(p,content)}
    if(!terms.every(term=>content.includes(term)))return false;
    const match=offerFor(p,terms);
    return match===p || !!match.offer;
}
function norm(s) { return String(s || '').trim().normalize('NFKC').toLowerCase()
    .replace(/[\u0640\u064b-\u065f\u0670\u200e\u200f\u2066-\u2069]/g,'')
    .replace(/[\s\u200b-\u200d\u2010-\u2014_-]+/g,' ').trim().replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/چت[‌ ]?جی[‌ ]?پی[‌ ]?تی/g,'chatgpt').replace(/chat ?gpt/g,'chatgpt')
    .replace(/جمینای|جمنای|جمینی/g,'gemini').replace(/پلاس/g,'plus').replace(/پرو(?= |$)/g,'pro')
    .replace(/س[رو]ف ?شارک|سورف ?شارک|surf ?shark/g,'surfshark')
    .replace(/ویند ?ا?سکرایب|wind ?scribe/g,'windscribe')
    .replace(/رو ?بلاکس/g,'roblox').replace(/وی ?پی ?ان/g,'vpn').replace(/کلاد|کلود/g,'claude').replace(/(?:ا|آ)پل[‌ ]?م(?:یو|و)زیک/g,'apple music').replace(/یو[‌ ]?تیوب/g,'youtube').replace(/ا?سپاتی[‌ ]?فای/g,'spotify').replace(/پریمیوم/g,'premium').replace(/پرپلکسیتی/g,'perplexity'); }
// Only rank the existing products when the indexed search has no match.
function nearby(items,terms){
 const pairs=s=>new Set([...s].slice(1).map((c,i)=>s[i]+c));
 const query=pairs(terms.join('').slice(0,64));
 function score(p){
  const tokens=pairs(norm([p.name,p.slug,...(brandOf(p)?.[2]||[])].join('')).replace(/\s/g,''));
  return [...query].filter(x=>tokens.has(x)).length/(tokens.size+query.size||1);
 }
 const ranked=items.map(p=>[p,score(p)]).sort((a,b)=>b[1]-a[1]);
 return ranked.filter(([,s])=>s>0&&s>=ranked[0][1]*.5).slice(0,2).map(([p])=>p);
}
function bindSearch(q,results,hero){
 const items=displayProducts();
 let active=-1;
 results.id=hero?'hero-results':'dialog-results';
 q.setAttribute('aria-controls',results.id);
 q.setAttribute('aria-expanded','false');
 results.setAttribute('aria-label','پیشنهادهای جستجو');
 q.autocomplete='off';
 function hide(){active=-1;results.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant')}
 function update(){
  hide();
  if(hero&&norm(q.value).length<2)return;
  const terms=norm(q.value).split(/\s+/);
  const found=items.filter(p=>matchesProduct(p,terms)).slice(0,7);
  const links=(found.length?found:nearby(items,terms)).map(p=>{
   const offer=offerFor(p,terms).offer,plan=offer||startingPlan(p);
   return A([D('span',{},D('b',{},p.name),D('small',{},offer?.name||groupName(p))),plan?money(plan.price):'استعلام قیمت'],productPath(p)+(offer?'?variant='+enc(offer.id):''),'suggestion');
  });
  if(!found.length||!hero)links.push(A(found.length?'همه نتایج':'همه محصولات',found.length?'catalog?q='+enc(q.value):'catalog','suggestion'));
  links.forEach((a,i)=>a.id=results.id+'-'+i);
  results.replaceChildren(...links);
  if(!found.length)results.prepend(D('div',{class:'near-label',role:'status'},links.length>1?'پیدا نشد · پیشنهادهای نزدیک':'پیدا نشد · جستجوی دیگری امتحان کنید'));
  results.scrollTop=0;results.hidden=false;q.setAttribute('aria-expanded','true');
 }
 q.oninput=update;
 q.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'){e.preventDefault();hide();if(!hero)dlg.close();return}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();if(results.hidden)update();if(results.hidden)return;
   const rows=results.querySelectorAll('a'),n=rows.length;
   active=e.key==='ArrowDown'?(active+1)%n:active<=0?n-1:active-1;
   [...rows].forEach((a,i)=>a.classList.toggle('current',i===active));
   q.setAttribute('aria-activedescendant',rows[active].id);
   rows[active].scrollIntoView({block:'nearest'});
  }else if(e.key==='Enter'&&active>=0){
   e.preventDefault();results.querySelectorAll('a')[active].click();
  }else if(!hero&&e.key==='Enter'){e.preventDefault();dlg.close();go('catalog?q='+enc(q.value))}
 };
 if(hero){
  q.onfocus=update;
  q.form.addEventListener('focusout',e=>{if(!results.contains(e.relatedTarget)&&!q.form.contains(e.relatedTarget))hide()});
  results.onfocusout=e=>{if(!results.contains(e.relatedTarget)&&e.relatedTarget!==q)hide()};
  results.onmousedown=e=>e.preventDefault();
  results.onkeydown=e=>{if(e.key==='Escape'){q.focus();hide()}};
  q.form.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&!results.hidden&&e.target===q){
   e.preventDefault();results.querySelector('a')?.focus();
  }});
 }
 update();
}
function searchDialog(){
 const q=input('search',{type:'search',placeholder:'نام محصول یا سرویس','aria-label':'عبارت جستجو'});
 const results=E('div','link-list top-space');
 results.addEventListener('click',e=>{
  const link=e.target.closest('a')
  if(link&&link.hash===location.hash&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   e.preventDefault();dlg.close();shopScroller().scrollTo({top:0,behavior:'instant'})
  }
 })
 bindSearch(q,results,false);showDialog('جستجو در فروشگاه',q,results);q.focus();
}
function catalog(pr) {
    const ai = db.categories.find(c => c.slug === 'ai' && String(c.id) === pr.get('category'));
    if (ai && pr.get('view')!=='list' && !pr.get('q') && !pr.get('sort') && !pr.get('filter')) {
        const items = db.products.filter(p => String(p.categoryId) === String(ai.id));
        const plans = items.flatMap(p => visibleVariants(p).map(v => ({p,v})));
        const q = input('q',{type:'search',placeholder:'جستجوی سرویس یا بسته، مثلاً Plus', 'aria-label':'جستجو در بسته‌ها'});
        const sort = select('sort',[['default','پیش‌فرض'],['low','ارزان‌ترین'],['high','گران‌ترین']]);
        sort.setAttribute('aria-label','ترتیب قیمت');
        const list = E('div','compare-list');
        const budget=select('budget',[['','همه قیمت‌ها'],...[500000,810000,1200000].map(n=>[String(n),'تا '+fmt(n)+' تومان'])]);
        budget.setAttribute('aria-label','سقف بودجه');
        const filters=E('div','chips intent'), shelf=E('div','selection');
        let purpose='';
        const choices=['',...new Set(items.flatMap(p=>brandOf(p)?.[2]||[]))];
        function filterBy(value){
            purpose=value;
            for(const [i,el] of [...filters.children].entries()){
                el.classList.toggle('active',choices[i]===value);
                el.setAttribute('aria-pressed',String(choices[i]===value));
            }
            const selected=items.filter(relevant);
            shelf.replaceChildren(showcase(selected,'سرویس‌های هوش مصنوعی'));
            update();
        }
        function relevant(p){return !purpose || brandOf(p)?.[2].includes(purpose);}
        for(const value of choices)filters.append(btn(value||'همه کاربردها',()=>filterBy(value),'chip'));
        const count = D('span',{class:'badge','aria-live':'polite'});
        function update() {
            const words=norm(q.value).split(/\s+/);
            const matches = plans.filter(({p,v}) => relevant(p) && (!budget.value||v.price<=Number(budget.value)) && words.every(t=>norm([p.name,v.name,v.group,v.accessType,v.duration].join(' ')).includes(t)));
            if (sort.value !== 'default') matches.sort((a,b) => (a.v.price-b.v.price)*(sort.value==='low'?1:-1));
            count.textContent = fmt(matches.length)+' بسته';
            list.replaceChildren(...matches.map(({p,v}) =>
                A([E('span','service-name',brandOf(p)&&logo(p),p.name), D('div',{},D('strong',{},v.name),hint([v.duration,v.accessType,v.delivery&&'فعال‌سازی '+v.delivery].filter(Boolean).join(' · '))),priceTag(v),I('arrow')],
                productPath(p)+'?variant='+enc(v.id),'compare-line')));
            if (!matches.length) {
              const ask=items.filter(p=>!visibleVariants(p).length&&relevant(p)&&matchesProduct(p,words));
              if(ask.length)list.append(...ask.map(p=>A([p.name,'استعلام قیمت',I('arrow')],productPath(p),'compare-line')));
              else list.append(empty('بسته‌ای پیدا نشد.'));
            }
        }
        q.oninput = sort.onchange = budget.onchange = update;
        filterBy('');
        return E('div','catalog-view ai-view',crumbs(['محصولات','catalog'],ai.name),
            E('div','ai-intro',D('h1',{},'خرید اشتراک هوش مصنوعی'),
                D('p',{},'برای دیدن شرایط هر سرویس، کارت آن را باز کنید یا بسته‌ها را بر اساس قیمت مقایسه کنید.')),
            filters,shelf,
            E('section','section',sect('مقایسه بسته‌ها',null,count),E('div','compare-tools',q,budget,sort),
                list));
    }
 const aliases={music:'media',vpn:'vpn',games:'games'};
 const initial=pr.get('category')||'';
 const slug=db.categories.find(c=>String(c.id)===initial)?.slug;
 const alias=Object.hasOwn(aliases,slug)?aliases[slug]:null;
     let q = input('q', { type: 'search', value: pr.get('q') || '', placeholder: 'نام محصول یا توضیحات…', 'data-testid': 'catalog-search' }), cat = select('category', [['', 'همه دسته‌ها'], ...db.categories.map(c => [aliases[c.slug]?'set-'+aliases[c.slug]:c.id,categoryTitle(c)])], alias?'set-'+alias:initial), sort = select('sort', [['featured', 'پیشنهاد فروشگاه'], ['popular','پرفروش‌ترین'], ['low', 'ارزان‌ترین'], ['high', 'گران‌ترین'], ['name', 'نام محصول']], pr.get('sort') || 'featured'), out = E('div', 'cards'), count = E('span', 'badge'), sPrice = p => { return startingPlan(p)?.price ?? Infinity; }; const cards=new WeakMap();
 function cachedCard(product){
  if(!cards.has(product))cards.set(product,productCard(product));
  return cards.get(product);
 }
 const source=displayProducts();
 const filters=[
    ['all','همه',()=>true],
    ['month','ماهانه',v=>/(?:^| )(?:1 ماهه?|یک ماهه?|ماهانه)(?: |$)/.test(norm(v.duration||v.name))],
    ['two','دوماهه',v=>norm(v.duration)==='دو ماه'],
    ['year','سالانه',v=>/^(?:(?:1|یک) سال(?:ه)?|12 ماه(?:ه)?)$/.test(norm(v.duration))],
    ['instant','تحویل فوری',v=>/^(تحویل )?فوری$/.test(norm(v.delivery))],
    ['sale','تخفیف‌دار',discounted]
 ].filter(([id,,test])=>id==='all'||source.some(p=>visibleVariants(p).some(test)));
 let filter=filters.find(([id])=>id===pr.get('filter'))||filters[0];
 const chips=E('div','chips catalog-filters',filters.map(item=>btn(item[1],()=>{filter=item;upd()},'chip')));
 const compareRows=E('div','compare-list');
 const compare=E('details','catalog-compare',D('summary',{},'مقایسهٔ قیمت بسته‌های پایه'),compareRows);
 function upd(){
   const terms=norm(q.value).split(/\s+/);
   [...chips.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(filters[i]===filter)));
   const set=realGroups.find(g=>'set-'+g[0]===cat.value);
   const title=cat.closest('.catalog-view')?.querySelector('h1');
   if(title)title.textContent=cat.value?cat.selectedOptions[0].textContent:'محصولات فروشگاه';
   let arr=source.filter(p=>(set?set[3].includes(p.slug):!cat.value||String(p.categoryId)===cat.value)&&matchesProduct(p,terms)).map(p=>offerFor(p,terms));
   if(filter[0]!=='all')arr=arr.flatMap(p=>{
     const variants=visibleVariants(p).filter(filter[2]);
     return variants.length?[{...p,variants,offer:startingPlan({slug:p.slug,variants})}]:[];
   });
   arr.sort((a,b)=>sort.value==='popular'?(a.salesRank||Infinity)-(b.salesRank||Infinity)
     :sort.value==='low'?sPrice(a)-sPrice(b):sort.value==='high'?(startingPlan(b)?.price??-1)-(startingPlan(a)?.price??-1)
     :sort.value==='name'?a.name.localeCompare(b.name,'fa'):Number(b.featured)-Number(a.featured));
   count.textContent=fmt(arr.length)+' محصول';
   out.replaceChildren(...(arr.length?arr.map(cachedCard):[empty('محصولی با این مشخصات پیدا نشد.',
    btn('پاک کردن فیلترها',()=>{q.value='';cat.value='';sort.value='featured';filter=filters[0];cat.dispatchEvent(new Event('change'))}))]));
   const priced=arr.filter(p=>startingPlan(p));
   compare.hidden=priced.length<2;
   function showComparison(){
    compareRows.replaceChildren(...priced.map(p=>{
     const v=startingPlan(p);
     return A([E('span','service-name',brandOf(p)?logo(p):I('box'),p.name),E('span','muted',v.name),
       priceTag(v),I('arrow')],productPath(p)+'?variant='+enc(v.id),'compare-line');
    }));
   }
   compare.ontoggle=()=>{if(compare.open)showComparison()};
   if(compare.open)showComparison();
   const params=new URLSearchParams();
   if(q.value)params.set('q',q.value);
   if(cat.value){params.set('category',cat.value);params.set('view','list')}
   if(sort.value!=='featured')params.set('sort',sort.value);
   if(filter[0]!=='all')params.set('filter',filter[0]);
   history.replaceState(null,'','#/catalog'+(params.size?'?'+params:''));
 }
 q.oninput=upd;cat.onchange=sort.onchange=upd;upd();
 return E('div','catalog-view',crumbs('فروشگاه'),head('کاتالوگ / CATALOG',cat.value?cat.selectedOptions[0].textContent:'محصولات فروشگاه','جستجو، انتخاب دسته و مرتب‌سازی بر اساس قیمت.'),
  A('کمک برای انتخاب اشتراک','finder','choose-link','wand'),E('div','catalogtools',field('جستجوی محصول',q),field('دسته‌بندی',cat),field('مرتب‌سازی',sort)),
  chips,sect('نتایج',null,count),out,compare);
}
function faqRows(rows) { return D('div', {}, rows.map(([q, a]) => D('details', {}, D('summary', {}, q), D('p', {}, a)))); }
const FAQs = [
 ['چطور سفارش بدهم؟','بسته را به سبد اضافه کنید، خلاصه را بررسی کنید و پیام سفارش را در تلگرام برای ⁦@vaslkar⁩ بفرستید. پرداخت آنلاین غیرفعال است.'],
 ['فعال‌سازی چقدر طول می‌کشد؟','معمولاً ۱۰ دقیقه تا ۱٫۵ ساعت.'],
 ['ضمانت تا چه زمانی است؟','تا روز آخر؛ در صورت قطع، اشتراک دوباره فعال یا جایگزین می‌شود.'],
 ['Apple Music روی چه حسابی فعال می‌شود؟','روی Apple ID خودتان فعال می‌شود و در اندروید با Gmail هم قابل استفاده است.'],
 ['برای پیگیری چه کنم؟','در همان گفتگوی تلگرام با ⁦@vaslkar⁩ پیام بدهید. رمز یا کد ورود را ارسال نکنید.'],
 ['قیمت سرویس‌های استعلامی را چطور بپرسم؟','در صفحهٔ سرویس، «استعلام در تلگرام» را بزنید و پیام را برای ⁦@vaslkar⁩ بفرستید.'],
 ['کدام سرویس‌ها آی‌پی ثابت دارند؟','Surfshark و Windscribe شامل آی‌پی ثابت مناسب ترید هستند.']
];

/* Product configuration, detail, comparison and moderated reviews */
const serviceNotes={
 chatgpt:'با اشتراک ماهانهٔ ChatGPT می‌توانید برای نوشتن متن، بررسی ایده‌ها و برنامه‌نویسی از دستیار هوش مصنوعی استفاده کنید.',
 gemini:'Gemini دستیار هوش مصنوعی گوگل برای کار با متن، تصویر و داده است. اشتراک یک‌ماهه در دو طرح Plus و Pro ارائه می‌شود.',
 claude:'Claude دستیار هوش مصنوعی برای نگارش، بررسی اسناد و کدنویسی است. برای انتخاب اشتراک، نوع بسته و مدت آن را از پشتیبانی بپرسید.',
 perplexity:'Perplexity برای جست‌وجو و بررسی پاسخ‌ها همراه با منابع است. برای اطلاع از نوع و مدت اشتراک پیام بدهید.',
 spotify:'با اشتراک Spotify Premium به سرویس پخش موسیقی و پادکست دسترسی دارید. مدت اشتراک را هنگام استعلام مشخص کنید.',
 'apple-music':'اشتراک دوماهه روی Apple ID خودتان فعال می‌شود. در اندروید هم با Gmail قابل استفاده است. منطقهٔ ترکیه یا آمریکا را انتخاب کنید.',
 'youtube-premium':'اشتراک یک‌ماههٔ YouTube Premium برای تماشای ویدیو و گوش دادن به موسیقی در یوتیوب است.',
 roblox:'اعتبار Roblox برای استفاده در محیط بازی است. مقدار اعتبار موردنظر را هنگام استعلام به پشتیبانی بگویید.',
 surfshark:'اشتراک دوماههٔ Surfshark شامل آی‌پی ثابت مناسب ترید است.',
 windscribe:'اشتراک یک‌سالهٔ Windscribe شامل آی‌پی ثابت مناسب ترید است.'
}
function serviceInfo(p){
 return E('div','service-info',D('h2',{},p.slug==='roblox'?'اعتبار بازی': 'این اشتراک شامل چیست؟'),
  D('p',{},serviceNotes[p.slug]||p.description))
}
function related(p){
 const same=db.products.filter(x=>x.id!==p.id&&x.categoryId===p.categoryId)
 const picks=same.length?same:db.products.filter(x=>x.id!==p.id&&!visibleVariants(x).length).slice(0,3)
 if(!picks.length)return null
 return E('section','related19 section',sect(same.length?'محصولات مرتبط':'دیگر سرویس‌های استعلامی'),
  E('div','related-list',picks.slice(0,4).map(x=>A([brandOf(x)?logo(x,true):I('box'),D('bdi',{},x.name),I('arrow')],productPath(x),'related-link'))))
}
function viewProduct(slug) {
    const p=findProduct(slug);
    if(!p)return notFound();
    if(!visibleVariants(p).length)return E('div','product-page inquiry-page',
        crumbs(['محصولات','catalog'],p.name),
        E('section','spotlight',E('div','spotcopy',tag(catName(p)),D('h1',{},p.name),D('p',{},p.description)),productVisual(p)),
        E('div','inquiry-grid section',E('section','panel inquiry-copy',serviceInfo(p),
          E('div','inquiry-facts',E('div','',I('clock'),D('span',{},'فعال‌سازی معمولاً ۱۰ دقیقه تا ۱٫۵ ساعت')),
            E('div','',I('security'),D('span',{},p.slug==='roblox'?'ضمانت تا روز آخر مربوط به اشتراک‌هاست. شرایط اعتبار بازی را پیش از سفارش بپرسید.':'ضمانت تا روز آخر؛ در صورت قطع، اشتراک دوباره فعال یا جایگزین می‌شود.')))),
          E('aside','panel ask-box',I('paperPlane'),D('h2',{},'استعلام قیمت و موجودی'),
           D('p',{},'پیام آماده را در تلگرام برای ⁦@vaslkar⁩ بفرستید.'),askPrice(p))),
        related(p));
    let all = visibleVariants(p), groups = [...new Set(all.map(v => v.group || 'بسته‌ها'))], group = groups[0] || '', sel = null, query = '', mode = 'about', rows = E('div', 'plans'), groupBar = D('div', { class: 'segmented', 'aria-label': 'نوع بسته' }), summary = E('aside', 'stickybox stack'), vsearch = input('variantSearch', { type: 'search', placeholder: 'جستجو در همین گروه', 'aria-label': 'جستجو در بسته‌ها', 'data-testid': 'variant-search' }), content = E('div', 'panel'), contentNav = E('nav', 'segmented'), reviewsVer = 0, reviewOffset = 0;
    const requested = route().query.get('variant');
    const saveSlot=E('div','save-slot');
    const jump = btn('خلاصهٔ انتخاب',()=>{
        summary.tabIndex=-1;
        summary.focus({preventScroll:true});
        summary.scrollIntoView({block:'start'});
    },'chip summary-link','down',{'aria-label':'رفتن به خلاصه انتخاب'});
    if (all.length) {
        sel = all.find(v => String(v.id) === requested) || startingPlan(p);
        if (sel) group = sel.group || 'بسته‌ها';
    }
    function visible() { return all.filter(v => (v.group || 'بسته‌ها') === group && norm(v.name).includes(norm(query))); }
    let firstSummary=true;
    function renderSummary() {
        if(!firstSummary && sel && location.hash.startsWith('#/product/')){
            const params=route().query;
            params.set('variant',sel.id);
            history.replaceState(history.state,'','#/'+productPath(p)+'?'+params);
        }
        firstSummary=false;
        jump.disabled=!sel;
        saveSlot.replaceChildren(...(sel?[saveButton(sel.id)]:[]));
        summary.replaceChildren(E('span', 'eyebrow', 'خلاصه انتخاب'), D('h3', {}, sel ? sel.name : 'بسته‌ای انتخاب نشده'), D('div', { class: 'summary-row' }, E('span', 'muted', 'قیمت'), E('span', 'price-big', sel ? priceTag(sel) : '—')), ...[sel && planDetails(sel)].filter(Boolean),
        D('div',{class:'order-hint',role:'status','aria-live':'polite'},!db.settings.checkoutEnabled?'در این نسخه پرداخت آنلاین غیرفعال است.':'پرداخت ← پیگیری سفارش ← تحویل در پنل'),
        A('شرایط خرید و ضمانت','terms','textlink'), btn('افزودن به سبد', e => { if (sel)
        addCart(sel.id,e.currentTarget); }, 'primary', 'bag', { 'data-testid': 'add-to-cart', disabled: !sel }), A('مشاهده سبد خرید', 'cart', 'button secondary'), D('hr', { class: 'rule' }), hint('رمز حساب، کد ورود و اطلاعات نشست سرویس‌های دیگر درخواست نمی‌شود.')); }
    function renderPlans() { let vs = visible(); if (!vs.some(v => String(v.id) === String(sel?.id)))
        sel = vs[0] || null; rows.replaceChildren(...(vs.length ? vs.map(v => { let r = input('variant', { type: 'radio', value: v.id, checked: String(v.id) === String(sel?.id), 'data-testid': 'variant-choice' }); r.onchange = () => { sel = v; renderSummary(); };
        const details=[['توضیحات',v.description||p.description],['شرایط',v.terms],['ضمانت',v.warranty],['پرسش‌ها',v.faq]].filter(([,val])=>val);
        const meta=[v.accessType,v.duration,v.delivery&&'فعال‌سازی '+v.delivery,v.warranty&&v.warranty.length<=25&&'ضمانت: '+v.warranty].filter(Boolean);
        return E('div','plan',D('label',{},r,D('strong',{},v.name),priceTag(v)),
          meta.length>0&&E('div','plan-meta',meta.join(' · ')),
          details.length>0&&btn('جزئیات',()=>showDialog(v.name,details.map(([title,val])=>E('section','detail-block',D('h3',{},title),E('p','prose',val)))),'linkbtn plan-details','down'));
    }) : [empty('بسته‌ای پیدا نشد. گروه یا عبارت جستجو را تغییر بدهید.')])); renderSummary(); }
    function renderGroups() { groupBar.replaceChildren(...groups.map(g => btn(g, () => { group = g; query = ''; vsearch.value = ''; renderGroups(); renderPlans(); [...groupBar.children].find(x => x.textContent === g)?.focus(); }, 'chip ' + (g === group ? 'active' : ''), null, { 'aria-pressed': g === group ? 'true' : 'false', 'data-testid': 'variant-group' }))); }
    vsearch.oninput = () => { query = vsearch.value; renderPlans(); };
    renderGroups();
    renderPlans();
    async function lower() {
        let seq = ++reviewsVer;
        contentNav.replaceChildren(...[['about', previewOnly?'روش سفارش':'درباره محصول'], ...(all.length>1?[['compare', 'مقایسه بسته‌ها']]:[]), ['faq', 'سؤالات متداول'], ...(previewOnly?[]:[['reviews', 'دیدگاه‌ها']])].map(([m, t]) => btn(t, () => { mode = m; lower(); [...contentNav.children].find(x => x.textContent === t)?.focus(); }, 'chip ' + (m === mode ? 'active' : ''), null, { 'aria-pressed': m === mode ? 'true' : 'false' })));
        if (mode === 'about' && previewOnly) {
            content.replaceChildren(D('h2',{},'سفارش در تلگرام'),
              D('p',{},'بسته را به سبد اضافه کنید و تعداد را بررسی کنید. در خلاصهٔ سفارش، متن را کپی کنید و برای ',telegramLink(),' بفرستید.'),
              A('راهنمای خرید','faq','textlink','arrow'));
            return;
        }
        if (mode === 'about') {
            content.replaceChildren(D('h2', {}, 'درباره ' + p.name), E('p', 'prose', p.description), info(previewOnly?'پیش از خرید، مدت اعتبار، منطقهٔ حساب و شرایط تحویل را با پشتیبانی بررسی کنید.':'قبل از انتخاب، شرایط و جزئیات بسته را بخوانید. سفارش و ارتباط با پشتیبانی از همین فروشگاه انجام می‌شود.'));
            return;
        }
        if (mode === 'compare') {
            const blocks=groups.map(key=>{
             const options=all.filter(v=>(v.group||'بسته‌ها')===key).sort((a,b)=>a.price-b.price)
             return E('div','compare-set',D('h3',{},key),options.map(v=>
              D('button',{type:'button',class:'compare-option',onclick:()=>{
               group=key;sel=v;query='';vsearch.value='';renderGroups();renderPlans()
               const choice=rows.querySelector('input:checked')
               choice?.focus({preventScroll:true});choice?.closest('.plan').scrollIntoView({block:'center'})
              }},E('span','short-text',D('bdi',{},v.name),D('small',{},[v.duration,v.accessType,v.delivery].filter(Boolean).join(' · '))),priceTag(v),I('arrow'))))
            })
            content.replaceChildren(D('h2',{},'مقایسه بسته‌ها'),hint('در هر گروه قیمت‌ها از کم به زیاد مرتب شده‌اند. برای انتخاب، روی بسته بزن.'),...blocks)
            return;
        }
        if (mode === 'faq') {
            content.replaceChildren(D('h2', {}, 'پرسش‌های متداول'), faqRows([...all.filter((v,i)=>v.faq && all.findIndex(x=>x.faq===v.faq)===i).map(v=>[all.some(x=>x!==v&&x.faq===v.faq)?'پیگیری بسته‌ها':v.name,v.faq]), ...FAQs]));
            return;
        }
        content.replaceChildren(loading());
        try {
            let data = await request('products/' + enc(p.id) + '/reviews?offset=' + reviewOffset);
            if (seq !== reviewsVer)
                return;
            let form;
            if (db.user) {
                let f = E('form', 'stack top-space', field('امتیاز', select('rating', [[5, '۵ از ۵'], [4, '۴ از ۵'], [3, '۳ از ۵'], [2, '۲ از ۵'], [1, '۱ از ۵']], 5)), field('دیدگاه شما', textArea('body', '', { required: true, minlength: 2, maxlength: 2000 })), submit('ارسال برای بررسی'));
                form = wireForm(f, async (d) => { await request('products/' + enc(p.id) + '/reviews', 'POST', { rating: Number(d.rating), body: d.body }); f.reset(); toast('دیدگاه برای بررسی ارسال شد.'); });
            }
            else
                form = previewOnly?hint('ثبت دیدگاه در نسخهٔ نمایشی فعال نیست.'):btn('ورود برای ثبت دیدگاه', () => { backTo = currentPath(); go('login'); }, 'secondary');
            content.replaceChildren(D('h2', {}, 'دیدگاه‌های تأییدشده'), data.reviews?.length ? E('div', 'list', data.reviews.map(r => E('div', 'linecard', E('b', 'stars', '★'.repeat(Math.max(0, Math.min(5, r.rating)))), E('p', 'prose', r.body)))) : hint('هنوز دیدگاهی منتشر نشده است.'), E('div','actions',
                reviewOffset > 0 && btn('دیدگاه‌های جدیدتر',()=>{reviewOffset-=100;lower();}),
                data.hasMore && btn('دیدگاه‌های قدیمی‌تر',()=>{reviewOffset+=100;lower();})), form);
        }
        catch (e) {
            if (seq === reviewsVer)
                content.replaceChildren(errorBox(e, lower));
        }
    }
    lower();

    return D('div', {class:'product-page product-'+p.slug}, crumbs(['محصولات', 'catalog'], p.name), E('section', 'spotlight', E('div', 'spotcopy', tag(catName(p)), D('h1', {}, p.name), D('p', {}, brandOf(p)?.[1]||p.description), E('div', 'chips', tag(fmt(all.length) + ' بسته'), A('راهنمای انتخاب','finder','textlink','wand'))), productVisual(p)), E('div', 'twocol section product-layout'+(requested?' direct-plan':''), E('div', 'panel', sect('انتخاب بسته', null,saveSlot),serviceInfo(p), groups.length>1&&groupBar, all.length>4&&field('فیلتر نام بسته', vsearch), all.length>4&&jump,E('div', 'top-space', rows)), summary), E('section', 'section', contentNav, content), related(p));
}

/* Local cart, price confirmation and idempotent checkout */
function locate(id) { for (let p of db.products) {
    let v = visibleVariants(p).find(x => String(x.id) === String(id));
    if (v)
        return { p, v };
} return null; }
function currentCart(){
 if(cartVolatile)return cart;
 const stored=readLocal('cart',[]);
 return cartVolatile?cart:cleanCart(stored);
}
function saveCart(){
 if(!cartVolatile&&!saveLocal('cart',cart))cartVolatile=true;
 shell();
 return !cartVolatile;
}
function cartLock(work){
 if(cartVolatile)return Promise.resolve(work());
 if(globalThis.navigator?.locks)return navigator.locks.request('nova-cart-v1',work);
 // An IndexedDB write transaction serializes the synchronous localStorage update.
 if(!globalThis.indexedDB)return Promise.resolve(work());
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('nova-cart-sync',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('locks');
  open.onerror=()=>reject(Error('هماهنگی سبد ممکن نشد.'));
  open.onsuccess=()=>{
   const conn=open.result;
   const tx=conn.transaction('locks','readwrite');
   tx.oncomplete=tx.onabort=()=>conn.close();
   tx.objectStore('locks').get('cart').onsuccess=()=>{
    try{resolve(work())}catch(err){reject(err)}
   };
  };
 });
}
function changeCart(id,delta,adding=false,source){
 if(adding&&!locate(id))return;
 if(checkoutBusy)return toast('ثبت سفارش در جریان است.');
 const focus=document.activeElement?.dataset?.qtyFocus;
 return cartLock(()=>{
  cart=currentCart();
  const row=cart.find(x=>x.variantId===Number(id));
  if(!row&&!adding)return;
  if(!row&&cart.length>=30)return toast('حداکثر ۳۰ نوع بسته در سبد مجاز است.');
  if(row&&delta>0&&row.quantity>=20)return toast('سقف هر بسته ۲۰ عدد است.');
  if(!row)cart.push({variantId:Number(id),quantity:1});
  else if(delta===null||row.quantity+delta<=0)cart=cart.filter(x=>x!==row);
  else row.quantity+=delta;
  if(!saveCart())toast('سبد فقط در این برگه نگه داشته شد و ممکن است با بازخوانی از بین برود.');
  else if(adding){
    const status=source?.closest('.stickybox')?.querySelector('.order-hint');
    if(status){
      status.classList.add('cart-confirmed');
      status.textContent='افزوده شد · تعداد در سبد '+fmt(cart.find(x=>x.variantId===Number(id)).quantity);
    }else toast('بسته به سبد خرید اضافه شد.');
  }
  if(adding&&source)requestAnimationFrame(()=>cartFeedback(source))
  if(route().p==='cart')render({scroll:false,focus:false}).then(()=>{
    const control=focus&&[...MAIN.querySelectorAll('[data-qty-focus]')].find(b=>b.dataset.qtyFocus===focus&&!b.disabled);
    (control||MAIN).focus({preventScroll:true});
  });
 }).catch(()=>toast('ذخیرهٔ سبد ممکن نشد. دوباره تلاش کنید.'));
}
function addCart(id,source){return changeCart(id,1,true,source)}
function setQty(id,n){
 const row=cart.find(x=>x.variantId===Number(id));
 return changeCart(id,n<1?null:n-(row?.quantity||0));
}
const demoWarning = () => db.settings.paymentMode==='demo'?info('پرداخت آزمایشی است و پولی جابه‌جا نمی‌شود.'):null;
const checkoutMemory=new Map();
function checkoutKey(items,total){
 const fingerprint=JSON.stringify([db.user?.id,items,total]);
 if(checkoutMemory.has(fingerprint))return checkoutMemory.get(fingerprint);
 let key;
 try{
  const saved=JSON.parse(sessionStorage.getItem('nova:checkout')||'null');
  if(saved?.fingerprint===fingerprint&&typeof saved.key==='string')key=saved.key;
 }catch{}
 key??=keyId();
 checkoutMemory.set(fingerprint,key);
 try{sessionStorage.setItem('nova:checkout',JSON.stringify({fingerprint,key}))}
 catch{toast('پس از قطع ارتباط، پیش از بازخوانی صفحه سفارش‌ها را بررسی کنید.')}
 return key;
}
// Reserve under the same short lock as quantity changes. Never hold it over fetch.
async function reserveCheckout(items,total,snapshot){
 const fingerprint=JSON.stringify([db.user.id,items,total]);
 const hash=globalThis.crypto?.subtle&&await crypto.subtle.digest('SHA-256',new TextEncoder().encode(fingerprint));
 const marker=hash&&Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
 return cartLock(()=>{
  if(JSON.stringify(currentCart())!==snapshot)throw Error('سبد تغییر کرده است. دوباره آن را بررسی کنید.');
  if(marker&&!cartVolatile){
   const pending=readLocal('pending-order',null);
   if(pending?.marker===marker&&typeof pending.key==='string'&&/^[a-z0-9-]{32,36}$/i.test(pending.key))return pending.key;
   const key=keyId();
   if(saveLocal('pending-order',{marker,key}))return key;
  }
  return checkoutKey(items,total);
 });
}
function telegramOrder(){
 const rows=cart.map(r=>({...r,...locate(r.variantId)}))
 if(!rows.length||rows.some(r=>!r.v))return empty('ابتدا سبد خرید را بررسی کنید.',A('سبد خرید','cart','button primary'))
 const total=rows.reduce((n,r)=>n+r.quantity*r.v.price,0)
 const message=['سلام، برای سفارش این موارد راهنمایی می‌خواهم.',
  ...rows.map(({p,v,quantity})=>[p.name,v.name,v.duration,fmt(quantity)+' عدد × '+fmt(v.price)+' تومان', 'جمع ردیف '+fmt(quantity*v.price)+' تومان'].join(' · ')),
  'جمع کل: '+fmt(total)+' تومان'].join('\n')
 const box=D('textarea',{readOnly:true,rows:5,'aria-label':'متن سفارش',class:'order-text'},message)
 const status=D('p',{role:'status',class:'hint'})
 const copy=btn('کپی متن سفارش',async()=>{
   try{await navigator.clipboard.writeText(message);status.textContent='متن سفارش کپی شد.'}
   catch{box.parentNode.open=true;box.focus();box.select();status.textContent='متن انتخاب شد. از گزینهٔ کپی دستگاه استفاده کنید.'}
 },'secondary copy-order')
 return E('section','order-summary',crumbs(['سبد خرید','cart'],'خلاصه سفارش'),head('SPNAS','خلاصه سفارش'),
  E('div','twocol',E('div','panel stack',rows.map(({p,v,quantity})=>E('div','linecard',D('h3',{},p.name),
   D('p',{},v.name+' · '+v.duration),E('div','spread',E('span','muted',fmt(quantity)+' × '+fmt(v.price)),money(v.price*quantity)))),
   E('div','spread',D('b',{},'جمع کل'),money(total)),A('ویرایش سبد','cart','textlink','arrow')),
   E('aside','stickybox stack',D('details',{class:'draft',open:!matchMedia('(max-width:740px)').matches},D('summary',{},'متن پیام سفارش'),box),copy,status,
    hint('پیام را در تلگرام برای ⁦@vaslkar⁩ بفرستید. اینجا سفارش ثبت یا پرداخت نمی‌شود.'),
    D('a',{href:telegram(message),class:'button primary send-order'},I('paperPlane'),'ارسال در تلگرام'))))
}
async function clearBasket(snapshot){
 if(checkoutBusy)return;
 try{
  const result=await cartLock(()=>{
   cart=currentCart();
   if(JSON.stringify(cart)!==snapshot||checkoutBusy)return 'changed';
   cart=[];
   return saveCart()?'cleared':'volatile';
  });
  shell();
  if(route().p==='cart')await render();
  if(result==='changed')toast('سبد تغییر کرده است. دوباره بررسی کنید.');
  if(result==='volatile')toast('سبد فقط در این برگه پاک شد.');
 }catch{toast('پاک کردن سبد ممکن نشد.')}
}
function cartPage() {
    const snapshot=JSON.stringify(cart);
    let lines = cart.map(r => ({ ...r, found: locate(r.variantId) })), total = lines.reduce((s, r) => s + (r.found ? r.found.v.price * r.quantity : 0), 0), missing = lines.some(r => !r.found);
    const saved=lines.reduce((sum,r)=>sum+(discounted(r.found?.v)?(r.found.v.listPrice-r.found.v.price)*r.quantity:0),0);
    let alert = D('div', { class: 'formerr', role: 'alert' }), agree = input('terms', { type: 'checkbox', required: true, 'data-testid': 'checkout-terms' }), form = E('form', 'stickybox stack', E('span', 'eyebrow', 'صورتحساب'), D('h2', {}, 'جمع سفارش'), E('div', 'summary-row', E('span', 'muted', 'تعداد'), D('b', {}, fmt(cart.reduce((n, r) => n + r.quantity, 0)) + ' عدد')), saved>0 && E('div','summary-row savings',D('span',{},'سود شما از تخفیف'),money(saved)), E('div', 'summary-row', E('span', 'muted', 'جمع قابل ثبت'), E('b', 'price-total', money(total))), demoWarning(), db.settings.checkoutEnabled === false && info('فروش زنده هنوز فعال نشده است.'), D('label', { class: 'check' }, agree, D('span', {}, 'جزئیات بسته‌ها و ', A('شرایط فروشگاه', 'terms', 'textlink'), ' را بررسی کردم.')), submit(db.user ? 'ثبت سفارش' : 'ورود و ثبت سفارش', 'checkout-submit'), alert, hint('ثبت سفارش به‌معنای پرداخت نیست. مبلغ نهایی در صفحهٔ سفارش نمایش داده می‌شود.'));
    form.querySelector('[type=submit]').disabled = missing || !total || db.settings.checkoutEnabled === false;
    alert.id='checkout-error';
    agree.setAttribute('aria-describedby',alert.id);
    agree.addEventListener('invalid',event=>{
        event.preventDefault();
        clearTimeout(timer);
        $('#toast').replaceChildren();
        agree.focus();
        alert.textContent='برای ادامه، گزینهٔ تأیید جزئیات بسته و شرایط فروشگاه را علامت بزنید.';
        agree.setAttribute('aria-invalid','true');
        alert.scrollIntoView({block:'nearest',behavior:'instant'});
    });
    agree.addEventListener('change',()=>{
        if(agree.checked){alert.textContent='';agree.removeAttribute('aria-invalid')}
    });
    wireForm(form, async () => { if (missing || !total || db.settings.checkoutEnabled === false)
        throw Error('این سبد در حال حاضر قابل ثبت نیست.'); if (!db.user) {
        backTo = 'cart';
        go('login');
        return;
    } if (checkoutBusy)
        return; checkoutBusy = true;
    let items = lines.map(x => ({ variantId: Number(x.variantId), quantity: x.quantity, expectedUnitPrice: x.found.v.price, quoteVersion:x.found.v.quoteVersion })); try {
        const idempotencyKey=await reserveCheckout(items,total,snapshot);
        const r=await request('orders','POST',{items,expectedTotal:total,idempotencyKey});
        checkoutMemory.delete(JSON.stringify([db.user?.id,items,total]));
        const changed=await cartLock(()=>{
            const latest=currentCart();
            if(JSON.stringify(latest)!==snapshot){cart=latest;shell();return true}
            cart=[];
            const saved=saveCart();
            if(saved&&readLocal('pending-order',null)?.key===idempotencyKey)saveLocal('pending-order',null);
            return !saved;
        }).catch(()=>true);
        try {
            sessionStorage.removeItem('nova:checkout');
        }
        catch { }
        go('order/' + enc(r.order.id));
        toast(changed ? 'سفارش ثبت شد. سبد در برگه‌ای دیگر تغییر کرده؛ پیش از خرید دوباره آن را بررسی کنید.' : 'سفارش ثبت شد.');
    }
    catch (e) {
        if (['price_changed', 'unavailable','terms_changed'].includes(e.code)) {
            await refresh();
            await render({ scroll: false });
            showDialog('سبد به‌روز شد', info('قیمت، شرایط یا موجودی یکی از بسته‌ها تغییر کرده است. سبد جدید را دوباره بررسی و تأیید کنید.'));
            return;
        }
        throw e;
    }
    finally {
        checkoutBusy = false;
    } });
    return D('div', {}, crumbs('سبد خرید'), head('سبد / CART', 'سبد خرید', !db.settings.checkoutEnabled?'تعداد را بررسی کنید و سفارش را در تلگرام ادامه دهید.':'بسته‌ها و تعداد را بررسی کنید؛ قیمت نهایی روی سرور محاسبه می‌شود.'), lines.length ? E('div', 'twocol', E('div', 'panel stack',
      E('div','spread cart-tools',D('h2',{},'بسته‌ها'),btn('پاک کردن سبد',()=>
        ask('پاک کردن سبد خرید','همهٔ بسته‌ها از سبد حذف شوند؟','حذف همه',()=>clearBasket(snapshot)),
        'secondary clear-basket','trash')),lines.map(r => { let it = r.found; return E('div', 'linecard', E('div', 'row', it && E('div','thumb',artwork(it.p)), E('div', 'flex1', it ? A(it.p.name, productPath(it.p)+'?variant='+it.v.id, 'textlink') : tag('دیگر قابل سفارش نیست'), D('h3', {}, it?.v.name || 'بسته حذف‌شده'), it && hint([it.v.accessType,it.v.duration].filter(Boolean).join(' · ')),it && E('div','unit-cost','قیمت واحد ',priceTag(it.v))), iconbtn('حذف بسته', 'trash', () => setQty(r.variantId, 0), { class: 'iconbtn danger' })), E('div', 'spread top-space', E('div', 'qty', iconbtn('افزایش تعداد', 'plus', () => setQty(r.variantId, r.quantity + 1), { disabled: r.quantity >= 20 || !it, 'data-testid': 'qty-plus', 'data-qty-focus': 'plus-' + r.variantId }), D('bdi', {}, fmt(r.quantity)), iconbtn('کاهش تعداد', 'minus', () => setQty(r.variantId, r.quantity - 1), { disabled: r.quantity <= 1, 'data-qty-focus': 'minus-' + r.variantId })), it ? money(it.v.price * r.quantity) : '—')); })), !db.settings.checkoutEnabled?E('aside','stickybox stack',D('h2',{},'جمع سبد خرید'),missing?hint('بسته‌های ناموجود را حذف کنید.'):E('div','price-big',money(total)),!missing&&A('بررسی سفارش','summary','button primary review-order','arrow'),A('ادامهٔ انتخاب','catalog','textlink','arrow')):form) : empty('سبد خرید شما هنوز خالی است.', A('انتخاب محصول', 'catalog', 'button primary', 'bag')));
}

/* Store-owned authentication and account profile */
function authPage(mode) { if (db.user) {
    return E('div', 'panel authbox', head('حساب کاربری', 'شما وارد شده‌اید'), A('مشاهده حساب', 'account', 'button primary'));
} let reg = mode === 'register';
 if(reg&&db.settings.registrationEnabled===false)return E('div','panel authbox',head('حساب فروشگاه','ثبت‌نام موقتاً بسته است'),A('ورود به حساب','login','button primary'));
 let f = E('form', 'stack', reg && field('نام نمایشی', input('name', { required: true, minlength: 2, maxlength: 80, autocomplete: 'name' })), field('ایمیل', input('email', { type: 'email', dir: 'ltr', required: true, maxlength: 254, autocomplete: 'email' })), field(reg ? 'رمز جدید فروشگاه' : 'رمز حساب فروشگاه', input('password', { type: 'password', dir: 'ltr', required: true, minlength: reg ? 10 : 1, maxlength: 128, autocomplete: reg ? 'new-password' : 'current-password' }), reg ? '۱۰ تا ۱۲۸ کاراکتر؛ رمزی مخصوص همین فروشگاه انتخاب کنید.' : null), submit(reg ? 'ساخت حساب' : 'ورود به حساب', reg ? 'register-submit' : 'login-submit')); wireForm(f, async (d) => { if(d.code)d.code=norm(d.code); let r = await request(reg ? 'register' : 'login', 'POST', d);
 if(r.verificationRequired){
   const code=input('code',{inputmode:'numeric',required:true,autocomplete:'one-time-code',maxlength:8,minlength:8});
   f.querySelector('[type=submit]').before(field('کد تأیید ایمیل',code,'کد ۸ رقمی تا ده دقیقه معتبر است.'));
   f.elements.email.readOnly=true;
   f.querySelector('[type=submit]').textContent='تأیید و ساخت حساب';
   code.focus();return;
 }
 db.user = r.user; db.csrfToken = r.csrfToken; shell(); let dest = ['login', 'register'].includes(backTo) ? 'account' : backTo; backTo = 'account'; go(dest || 'account'); toast(reg ? 'حساب ساخته شد. خوش آمدید!' : 'خوش آمدید!'); }); return E('div', 'panel authbox', brand(), head('حساب فروشگاه', reg ? 'ساخت حساب کاربری' : 'ورود به حساب', reg ? 'با یک حساب مستقل، سفارش و تیکت‌هایتان را پیگیری کنید.' : 'با ایمیل و رمز همین فروشگاه وارد شوید.'), f, E('div', 'rule'), A(reg ? 'حساب دارید؟ وارد شوید.' : 'حساب ندارید؟ ثبت‌نام کنید.', reg ? 'login' : 'register', 'textlink')); }
function account() {
    if (!requireUser())
        return loading();
    let form = E('form', 'stack', field('نام نمایشی', input('name', { value: db.user.name, required: true, minlength: 2, maxlength: 80 })), submit('ذخیره نام'));
    wireForm(form, async (d) => { let r = await request('account', 'PATCH', d); db.user = r.user; shell(); toast('نام شما ذخیره شد.'); render({ scroll: false }); });
    let pass = E('form', 'stack', field('رمز فعلی فروشگاه', input('currentPassword', { type: 'password', required: true, autocomplete: 'current-password', maxLength: 128 })), field('رمز جدید فروشگاه', input('newPassword', { type: 'password', required: true, minlength: 10, maxlength: 128, autocomplete: 'new-password' }), 'حداقل ۱۰ کاراکتر'), submit('تغییر رمز'));
    wireForm(pass, async (d) => { let r = await request('account/password', 'POST', d); db.user = r.user; db.csrfToken = r.csrfToken; pass.reset(); toast('رمز تغییر کرد.'); });
    return D('div', {}, crumbs('حساب کاربری'), head('حساب / ACCOUNT', 'سلام ' + db.user.name, db.user.email), E('div', 'actions', A('سفارش‌های من', 'orders', 'button primary', 'bag'), A('پشتیبانی و تیکت‌ها', 'tickets', 'button secondary', 'ticket'), db.user.role === 'admin' && A('پنل مدیریت', 'admin', 'button secondary', 'grid'), btn('خروج از حساب', () => ask('خروج از حساب', 'از این دستگاه خارج می‌شوید. سبد خرید محلی باقی می‌ماند.', 'خروج', async () => { try {
        let r = await request('logout', 'POST');
        db.user = r.user;
        db.csrfToken = r.csrfToken;
        shell();
        go('home');
        toast('از حساب خارج شدید.');
    }
    catch (e) {
        toast(e.message);
    } }), 'secondary')), E('div', 'split section grid-start', E('div', 'panel stack', D('h2', {}, 'پروفایل'), form), E('div', 'panel stack', D('h2', {}, 'تغییر رمز حساب'), pass)));
}

/* Customer/admin order and ticket workflows */
function orderBox(o, admin = false) { return E('div', 'linecard stack', E('div', 'spread', D('h3', {}, D('bdi', {}, o.number)), status(o.status)), E('div', 'summary-row', hint(date(o.createdAt)), money(o.total)), E('div', 'spread', o.paymentMode === 'demo' ? tag('آزمایشی') : D('span'), A('جزئیات سفارش', admin ? 'admin/order/' + enc(o.id) : 'order/' + enc(o.id), 'textlink'))); }
const pageLinks = (r, link) => E('div', 'actions top-space', r.offset > 0 && A('صفحه قبل', link + '?offset=' + Math.max(0, r.offset - 100), 'button secondary'), r.hasMore && A('صفحه بعد', link + '?offset=' + (r.offset + 100), 'button secondary'));
const offsetParam = q => String(Math.min(99999900, Math.max(0, parseInt(q?.get('offset'), 10) || 0)));
async function orderList(q, admin = false) { if (!requireUser())
    return loading(); let r = await request((admin ? 'admin/' : '') + 'orders?offset=' + offsetParam(q)); return D('div', {}, !admin && crumbs(['حساب کاربری', 'account'], 'سفارش‌ها'), !admin && head('پیگیری / ORDERS', 'سفارش‌های من'), !admin && q?.get('payment')==='review' && info('پرداخت هنوز تأیید نشده است. وضعیت سفارش را بررسی کنید. اگر وجه کسر شده، پیش از پرداخت دوباره با پشتیبانی تماس بگیرید.'), r.orders.length ? E('div', 'list', r.orders.map(o => orderBox(o, admin))) : empty('هنوز سفارشی ثبت نشده است.', !admin && A('مشاهده محصولات', 'catalog', 'button primary')), pageLinks(r, admin ? 'admin/orders' : 'orders')); }
function orderProgress(state){
 const steps=['pending_payment','paid','processing','fulfilled'];
 const current=steps.indexOf(state);
 if(current<0)return null;
 return D('ol',{class:'order-progress','aria-label':'وضعیت سفارش'},steps.map((key,i)=>
    D('li',{class:i<=current?'reached':'','aria-current':i===current?'step':null},
     E('span','progress-dot',i<current?I('check'):fmt(i+1)),['ثبت سفارش','پرداخت','آماده‌سازی','تحویل'][i])));
}
async function orderDetail(id, admin = false) {
    if (!requireUser())
        return loading();
    let { order: o } = await request((admin ? 'admin/' : '') + 'orders/' + enc(id)), paymentMode = db.settings.paymentMode, actions = E('div', 'stack'), message = D('div', { class: 'formerr', role: 'alert' });
    if (!admin && o.status === 'pending_payment') {
        let pay = btn(paymentMode === 'demo' ? 'پرداخت آزمایشی' : 'رفتن به درگاه پرداخت', () => ask(paymentMode === 'demo' ? 'تأیید پرداخت آزمایشی' : 'انتقال به درگاه', 'مبلغ سفارش ' + fmt(o.total) + ' تومان است. ' + (paymentMode === 'demo' ? 'این فقط شبیه‌سازی است و پولی منتقل نمی‌شود.' : 'اطلاعات بانکی را تنها در درگاه رسمی وارد کنید.'), 'تأیید و ادامه', async () => { pay.disabled = true; message.textContent = ''; try {
            let r = await request('orders/' + enc(o.id) + '/payment', 'POST');
            if (r.redirectUrl) {
                let u = new URL(r.redirectUrl);
                if (u.protocol !== 'https:')
                    throw Error('نشانی درگاه نامعتبر است.');
                location.assign(u.href);
                return;
            }
            toast(r.mode === 'demo' ? 'پرداخت آزمایشی ثبت شد.' : 'وضعیت سفارش به‌روز شد.');
            render({ scroll: false });
        }
        catch (e) {
            message.textContent = e.message;
            pay.disabled = false;
        } }), 'primary', 'lock', { 'data-testid': 'pay-order', disabled: paymentMode === 'disabled' });
        actions.append(pay, paymentMode === 'disabled' ? info('درگاه متصل نیست. سفارش محفوظ است و پرداختی انجام نشده است.') : hint(paymentMode === 'demo' ? 'این محیط آزمایشی است؛ مبلغی از شما کسر نمی‌شود.' : 'نتیجه پرداخت از طریق تأیید سرور ثبت می‌شود.'), btn('لغو سفارش', () => ask('لغو سفارش', 'سفارش پرداخت‌نشده لغو می‌شود.', 'بله، لغو شود', async () => { try {
            await request('orders/' + enc(o.id) + '/cancel', 'POST');
            render({ scroll: false });
            toast('سفارش لغو شد.');
        }
        catch (e) {
            message.textContent = e.message;
        } }), 'danger-btn'));
    }
    if (admin) {
        let next = { pending_payment: ['cancelled'], paid: ['processing'], processing: ['fulfilled'], fulfilled: [], cancelled: [] }[o.status] || [];
        if (next.length || ['processing', 'fulfilled'].includes(o.status)) {
            let form = E('form', 'stack', field('وضعیت', D('select', { name: 'status', required: true }, ['processing', 'fulfilled'].includes(o.status) ? D('option', { value: o.status }, statuses[o.status]) : D('option', { value: '' }, 'وضعیت جدید را انتخاب کنید'), next.map(x => D('option', { value: x }, statuses[x])))), field('یادداشت تحویل برای مشتری', textArea('deliveryNote', o.deliveryNote || '', { maxlength: 2000 }), 'فقط وضعیت تحویل یا شماره پیگیری، نه رمز یا اطلاعات نشست.'), submit('ذخیره وضعیت'));
            wireForm(form, async (d) => { await request('admin/orders/' + enc(o.id), 'PATCH', d); toast('وضعیت سفارش ذخیره شد.'); render({ scroll: false }); });
            actions.append(form);
        }
    }
    return D('div', {}, crumbs([admin ? 'مدیریت' : 'حساب کاربری', admin ? 'admin' : 'account'], ['سفارش‌ها', admin ? 'admin/orders' : 'orders'], o.number), head('رسید / ORDER', 'جزئیات سفارش', o.number + ' · ' + date(o.createdAt)), orderProgress(o.status), E('div', 'twocol', E('div', 'panel stack', sect('اقلام سفارش', null, status(o.status)), o.items.map(i => E('div', 'linecard', D('h3', {}, i.productName), D('p', {}, i.variantName),i.details && hint(i.details), E('div', 'spread', hint(fmt(i.quantity) + ' × ' + fmt(i.unitPrice) + ' تومان'), money(i.lineTotal)))), o.deliveryNote && E('div', 'info', D('b', {}, 'یادداشت تحویل'), E('p', 'prose', o.deliveryNote)), admin && o.user && hint('مشتری: ' + o.user.name + ' · ' + o.user.email)), E('aside', 'stickybox stack', E('span', 'eyebrow', 'مبلغ ثبت‌شده'), E('b', 'price-total', money(o.total)), o.paymentMode === 'demo' && tag('سفارش آزمایشی'), actions, message, A('بازگشت به سفارش‌ها', admin ? 'admin/orders' : 'orders', 'button secondary'))));
}
async function ticketList(q, admin = false) { if (!requireUser())
    return loading(); let r = await request((admin ? 'admin/' : '') + 'tickets?offset=' + offsetParam(q)); let f = E('form', 'stack', field('موضوع تیکت', input('subject', { required: true, minlength: 2, maxlength: 160 })), field('پیام', textArea('message', '', { required: true, minlength: 2, maxlength: 6000 }), 'شماره سفارش را در صورت نیاز ذکر کنید؛ رمز، کد یا اطلاعات بانکی ننویسید.'), submit('ثبت تیکت', 'ticket-submit')); wireForm(f, async (d) => { let r = await request('tickets', 'POST', d); go('ticket/' + r.ticket.id); toast('تیکت ثبت شد.'); }); return D('div', {}, !admin && crumbs(['حساب کاربری', 'account'], 'تیکت‌ها'), !admin && head('پشتیبانی / SUPPORT', 'تیکت‌های من', 'همهٔ پاسخ‌ها در همین صفحه نگهداری می‌شوند.'), !admin && D('details', {}, D('summary', {}, 'ساخت تیکت جدید'), f), E('div', 'list top-space', r.tickets.length ? r.tickets.map(t => A([E('div', 'flex1', D('h3', {}, t.subject), hint(date(t.updatedAt))), status(t.status)], (admin ? 'admin/ticket/' : 'ticket/') + enc(t.id), 'itemlink')) : empty('هنوز تیکتی وجود ندارد.')), pageLinks(r, admin ? 'admin/tickets' : 'tickets')); }
async function ticketDetail(id, admin = false) { if (!requireUser())
    return loading(); let ep = (admin ? 'admin/' : '') + 'tickets/' + enc(id), { ticket: t } = await request(ep), f = E('form', 'stack', field('پاسخ جدید', textArea('message', '', { required: true, minlength: 1, maxlength: 6000 })), submit('ارسال پاسخ', 'ticket-reply')); wireForm(f, async (d) => { await request(ep + '/replies', 'POST', d); render({ scroll: false }); toast('پاسخ ثبت شد.'); }); return D('div', {}, crumbs([admin ? 'مدیریت' : 'حساب', admin ? 'admin' : 'account'], ['تیکت‌ها', admin ? 'admin/tickets' : 'tickets'], 'گفتگو'), head('تیکت / ' + fmt(t.id), t.subject), E('div', 'panel stack', E('div', 'spread', status(t.status), hint(date(t.createdAt))), t.messages.map(m => E('div', 'linecard', D('strong', {}, m.role === 'admin' ? 'پشتیبان' : 'مشتری'), hint(date(m.createdAt)), E('p', 'message-text', m.message))), t.status !== 'closed' ? f : info('این تیکت بسته شده است.'), admin && btn(t.status === 'closed' ? 'بازگشایی تیکت' : 'بستن تیکت', async () => { try {
    await request(ep, 'PATCH', { status: t.status === 'closed' ? 'open' : 'closed' });
    render({ scroll: false });
}
catch (e) {
    toast(e.message);
} }, 'secondary'))); }
function blog() { return D('div', {}, crumbs('مجله'), head('یادداشت‌ها / JOURNAL', 'مجلهٔ فروشگاه', 'راهنمای انتخاب و استفاده از خدمات دیجیتال.'), db.articles.length ? E('div', 'cards', db.articles.map(articleCard)) : empty('هنوز مطلبی منتشر نشده است.')); }
function article(slug) { let a = db.articles.find(x => x.slug === slug); if (!a)
    return notFound(); return D('article', {}, crumbs(['مجله', 'blog'], a.title), E('div', 'spotlight', E('div', 'spotcopy', tag('مجله'), D('h1', {}, a.title), D('p', {}, a.summary)), img(articleImage(a), a.slug, 'art')), E('div', 'panel section', E('div', 'prose', a.body)), E('div', 'actions top-space', A('بازگشت به مجله', 'blog', 'button secondary'))); }
function staticPage(r) { let s = db.settings; let values = { faq: ['پرسش‌های متداول', E('div','faq19',faqRows(FAQs),E('div','actions',I('paperPlane'),'پشتیبانی',telegramLink()))], about: ['درباره ' + s.brand, E('p', 'prose', s.about || s.description)], privacy:['حریم خصوصی',E('div','stack',
    D('p',{},previewOnly?'سبد خرید، علاقه‌مندی‌ها و انتخاب‌های راهنمای اشتراک در همین مرورگر ذخیره می‌شوند. با پاک کردن داده‌های سایت از مرورگر حذف می‌شوند.':s.privacy),
    D('p',{},'لینک سفارش، متن بسته‌ها را در تلگرام باز می‌کند. ارسال پیام با شماست. رمز، کد ورود و اطلاعات نشست را نفرستید.'),
    A('شرایط خرید','terms','textlink','arrow'))],
    terms:['شرایط خرید',E('div','stack',D('h2',{},'سفارش و ضمانت'),
      D('p',{},s.terms),D('p',{},'فعال‌سازی معمولاً ۱۰ دقیقه تا ۱٫۵ ساعت زمان می‌برد.'),
      !db.settings.checkoutEnabled&&D('p',{},'پرداخت آنلاین غیرفعال است. برای سفارش، پیام خلاصه را در تلگرام بفرستید.'),
      E('div','actions',telegramLink(),A('حریم خصوصی','privacy','textlink','arrow')))],
    contact: ['تماس و پشتیبانی', D('div', { class: 'stack' }, D('p', {}, previewOnly?'برای راهنمایی خرید و تمدید، نام سرویس و کشور حساب را در تلگرام بفرستید.':'برای پیگیری سفارش، از حساب خود تیکت ثبت کنید تا مکالمه در همان پرونده باقی بماند.'), E('div','row',D('span',{},'تلگرام'),telegramLink()), !previewOnly&&A('ورود به تیکت‌ها', 'tickets', 'button primary', 'ticket'), s.supportEmail && D('p', {}, 'ایمیل پشتیبانی: ', D('bdi', {}, s.supportEmail)), s.supportPhone && D('p', {}, 'شماره تماس: ', D('bdi', {}, s.supportPhone)), hint('رمز، کد ورود، اطلاعات نشست و کلید API را در پیام‌ها نفرستید.'))] }; let [name, body] = values[r]; return D('div', {}, crumbs(name), head('فروشگاه / GUIDE', name), E('div', 'panel', body)); }
function notFound() { return D('div', {}, head('۴۰۴ / NOT FOUND', 'این صفحه پیدا نشد.'), empty('ممکن است نشانی تغییر کرده یا محصول از فروشگاه برداشته شده باشد.', A('بازگشت به فروشگاه', 'catalog', 'button primary'))); }
const adminLabels = { summary: 'نمای کلی', products: 'محصولات', variants: 'بسته‌ها', categories: 'دسته‌بندی', articles: 'مقالات', orders: 'سفارش‌ها', tickets: 'تیکت‌ها', reviews: 'دیدگاه‌ها', settings: 'تنظیمات' };
const kindLabel = { products: 'محصول', variants: 'بسته', categories: 'دسته', articles: 'مقاله' };

function changedFields(before,values){
 const changes={},expected={};
 for(const [key,value] of Object.entries(values)){
  if(value===before[key])continue;
  changes[key]=value;
  expected[key]=before[key];
 }
 if(!Object.keys(changes).length)throw Error('تغییری برای ذخیره وجود ندارد.');
 return {...changes,expected};
}
/* Staff catalog editors and operations */
async function adminEditor(k, obj) {
    let newOne = !obj, w = obj || {}, f = E('form', 'stack'), fields = [], numFields = [], boolFields = [];
    function add(key, title, el) { f.append(field(title, el)); fields.push(key); }
    function txt(key, title, opts = {}) { add(key, title, input(key, { value: w[key] ?? '', ...opts })); }
    function area(key, title, max, min = 0) { add(key, title, textArea(key, w[key] || '', { maxlength: max, required: min > 0, minlength: min || undefined })); }
    function toggle(key, title, def) { boolFields.push(key); f.append(D('label', { class: 'check' }, input(key, { type: 'checkbox', checked: w[key] ?? def }), title)); }
    if (k !== 'variants') {
        txt('slug', 'شناسهٔ نشانی (مثال: digital-tools)', { required: true, dir: 'ltr', pattern: '[a-z0-9]+(-[a-z0-9]+)*', maxlength: 100 });
    }
    if (k === 'categories') {
        txt('name', 'نام دسته', { required: true, maxlength: 100 });
        txt('icon', 'نشانه کوتاه (اختیاری)', { maxlength: 30 });
    }
    if (k === 'products') {
        let { categories } = await request('admin/categories');
        if (!categories.length) {
            toast('ابتدا یک دسته بسازید.');
            return;
        }
        txt('name', 'نام محصول', { required: true, maxlength: 160 });
        add('categoryId', 'دسته‌بندی', select('categoryId', categories.map(i => [i.id, i.name]), w.categoryId ?? categories[0].id));
        numFields.push('categoryId');
        area('description', 'توضیحات', 6000);
        txt('icon', 'نشانه (اختیاری)', { maxlength: 30 });
        txt('image', 'مسیر تصویر (اختیاری، پیشنهاد: /assets/art/...)', { dir: 'ltr', maxlength: 500 });
        toggle('featured', 'نمایش در ویترین منتخب', false);
    }
    if (k === 'variants') {
        let { products } = await request('admin/products');
        if (!products.length) {
            toast('ابتدا یک محصول بسازید.');
            return;
        }
        add('productId', 'محصول', select('productId', products.map(i => [i.id, i.name]), w.productId ?? products[0].id));
        numFields.push('productId', 'price');
        txt('name', 'نام بسته', { required: true, maxlength: 160 });
        txt('group', 'گروه بسته (مثل پلن‌های پایه)', { required: true, maxlength: 80, value: w.group || 'پلن‌های پایه' });
        txt('price', 'قیمت به تومان', { type: 'number', required: true, min: 1, max: 10000000000, step: 1, dir: 'ltr' });
        numFields.push('listPrice');
        txt('listPrice','قیمت قبل از تخفیف به تومان (برای حذف تخفیف صفر بگذارید)',{type:'number',min:0,max:10000000000,step:1,dir:'ltr'});
        txt('accessType','نوع دسترسی',{maxlength:100});
        txt('duration','مدت اعتبار',{maxlength:80});
        txt('delivery','زمان تحویل',{maxlength:100});
        area('warranty','ضمانت و شرایط بازگشت وجه',500);
        area('description', 'توضیحات بسته', 6000);
        area('terms', 'شرایط بسته', 6000);
        area('faq', 'پرسش‌ها و پاسخ‌های بسته', 6000);
    }
    if (k === 'articles') {
        txt('title', 'عنوان مقاله', { required: true, maxlength: 180 });
        area('summary', 'چکیده', 700);
        area('body', 'متن مقاله', 25000, 1);
        txt('cover', 'مسیر تصویر شاخص (اختیاری)', { dir: 'ltr', maxlength: 500 });
    }
    toggle('active', 'فعال / قابل نمایش', true);
    f.append(submit('ذخیره ' + kindLabel[k], 'admin-save'));
    wireForm(f, async (d) => { let b = {}; for (let k of fields)
        b[k] = numFields.includes(k) ? Number(d[k]) : d[k]; for (let k of boolFields)
        b[k] = f.elements.namedItem(k).checked; await request('admin/' + k + (newOne ? '' : '/' + w.id), newOne ? 'POST' : 'PATCH', newOne?b:changedFields(w,b)); dlg.close(); await refresh(); await render({ scroll: false }); toast('تغییرات ذخیره شد.'); });
    showDialog((newOne ? 'افزودن ' : 'ویرایش ') + kindLabel[k], f);
}
async function adminCatalog(k) { let r = await request('admin/' + k), arr = r[k] || [], q = input('q', { type: 'search', placeholder: 'جستجو در این فهرست', 'aria-label': 'جستجو در فهرست مدیریت' }), list = E('div', 'list'), edit = w => adminEditor(k, w).catch(e => toast(e.message)); function upd() { let matches = arr.filter(w => norm([w.name, w.title, w.slug, w.group].join(' ')).includes(norm(q.value))); list.replaceChildren(...(matches.length ? matches.map(w => E('div', 'linecard spread', E('div', 'flex1', D('h3', {}, w.name || w.title), hint([w.slug || w.group, k === 'variants' ? fmt(w.price) + ' تومان' : ''].filter(Boolean).join(' · '))), E('div', 'actions', tag(w.active ? 'فعال' : 'بایگانی'), btn('ویرایش', () => edit(w), 'secondary', 'edit', { 'aria-label': 'ویرایش ' + (w.name || w.title) })))) : [empty('موردی پیدا نشد.')])); } q.oninput = upd; upd(); return E('div', 'stack', E('div', 'spread', D('h2', {}, adminLabels[k]), btn('افزودن ' + kindLabel[k], () => edit(null), 'primary', 'plus', { 'data-testid': 'admin-add' })), q, list); }
async function adminConfig() { let { settings: s } = await request('admin/settings'), f = E('form', 'stack', field('نام فروشگاه', input('brand', { value: s.brand, required: true, maxlength: 80 })), field('توضیح کوتاه', textArea('description', s.description, { maxlength: 400 })), field('ایمیل پشتیبانی', input('supportEmail', { type: 'email', dir: 'ltr', value: s.supportEmail || '', maxlength: 254 })), field('تلفن پشتیبانی', input('supportPhone', { type: 'tel', dir: 'ltr', value: s.supportPhone || '', maxlength: 40 })), field('درباره فروشگاه', textArea('about', s.about, { maxlength: 8000 })), field('شرایط فروش', textArea('terms', s.terms, { maxlength: 12000 })), field('حریم خصوصی', textArea('privacy', s.privacy, { maxlength: 12000 })), info('کلیدها و تنظیمات درگاه فقط روی سرور تنظیم می‌شوند، نه در مرورگر.'), submit('ذخیره تنظیمات')); wireForm(f, async (d) => { await request('admin/settings', 'PATCH', changedFields(s,d)); await refresh(); await render({ scroll: false }); toast('تنظیمات به‌روز شد.'); }); return E('div', 'panel', D('h2', {}, 'تنظیمات فروشگاه'), f); }
async function adminReviews(q) { let off = Number(offsetParam(q)), r = await request('admin/reviews?offset=' + off); return E('div', 'panel stack', D('h2', {}, 'مدیریت دیدگاه‌ها'), r.reviews.length ? r.reviews.map(x => E('div', 'linecard stack', E('div', 'spread', D('b', {}, x.name + ' · ' + fmt(x.rating) + ' از ۵'), status(x.status)), E('p', 'prose', x.body), E('div', 'actions', ['approved', 'rejected'].filter(s => s !== x.status).map(s => btn(s === 'approved' ? 'تأیید' : 'رد', async () => { try {
    await request('admin/reviews/' + x.id, 'PATCH', { status: s, expected: { body: x.body, rating: x.rating, status: x.status } });
    render({ scroll: false });
    toast('وضعیت دیدگاه ذخیره شد.');
}
catch (e) {
    toast(e.message);
} }, 'secondary'))))) : empty('دیدگاهی برای بررسی وجود ندارد.'), pageLinks({ offset: off, hasMore: r.hasMore }, 'admin/reviews')); }
async function admin(s, q) { if (!requireUser())
    return loading(); if (db.user.role !== 'admin')
    return E('div', 'error', 'این بخش مخصوص مدیر فروشگاه است.'); let k = s[0] || 'summary'; if (k === 'order')
    return orderDetail(s[1], true); if (k === 'ticket')
    return ticketDetail(s[1], true); if (!Object.hasOwn(adminLabels,k))
    return notFound(); let nav = E('nav', 'adminlinks', Object.entries(adminLabels).map(([v, n]) => A(n, v === 'summary' ? 'admin' : 'admin/' + v, 'chip ' + (k === v ? 'active' : '')))); let body; if (k === 'summary') {
    let { summary: a } = await request('admin/summary');
    body = D('div', {}, E('div', 'stats', [['سفارش‌ها', a.orders], ['در انتظار پرداخت', a.pendingOrders], ['تیکت‌های باز', a.openTickets], ['محصولات', a.products]].map(([l, n]) => E('div', 'statbox', hint(l), D('strong', {}, fmt(n))))), E('div', 'panel section', sect('مبالغ ثبت‌شده'), E('div', 'summary-row', D('span', {}, 'پرداخت واقعی'), money(a.paidTotal)), E('div', 'summary-row', D('span', {}, 'پرداخت آزمایشی'), money(a.demoPaidTotal))), E('div', 'panel section', D('h3', {}, 'وضعیت فروشگاه'), hint('حالت درگاه: ' + (db.settings.paymentMode === 'demo' ? 'آزمایشی' : db.settings.paymentMode === 'provider' ? 'ارائه‌دهنده پرداخت' : 'غیرفعال')), hint(db.settings.catalogConfirmed ? 'کاتالوگ تأیید شده است.' : 'قیمت‌های کاتالوگ تأیید شده‌اند. پرداخت آنلاین غیرفعال است.')));
}
else if (kindLabel[k])
    body = await adminCatalog(k);
else if (k === 'orders')
    body = await orderList(q, true);
else if (k === 'tickets')
    body = await ticketList(q, true);
else if (k === 'reviews')
    body = await adminReviews(q);
else
    body = await adminConfig(); return D('div', {}, crumbs(['حساب کاربری', 'account'], 'مدیریت'), head('مدیریت / OPERATIONS', 'میز کار فروشگاه'), nav, E('div', 'section', body)); }

/* Page dispatcher and route transitions */
function routeTitle(r) { return { finder:'اشتراک مناسب من',settings:'تنظیمات حساب',tour:'گشت در فروشگاه',sale:'تخفیف‌ها',best:'پرفروش‌ها',home: 'فروشگاه ابزار دیجیتال', catalog: 'کاتالوگ', product: displayProducts().find(p=>p.slug===r.s[0])?.name, login: 'ورود', register: 'ثبت‌نام', summary:'خلاصه سفارش',cart: 'سبد خرید', orders: 'سفارش‌ها', order: 'جزئیات سفارش', tickets: 'تیکت‌ها', ticket: 'گفتگو', admin: 'مدیریت فروشگاه', blog: 'مجله', article: db.articles.find(x => x.slug === r.s[0])?.title, faq: 'راهنما', privacy:'حریم خصوصی',terms: 'شرایط فروش', contact: 'تماس', about: 'درباره', account: 'حساب کاربری' }[r.p] || 'فروشگاه'; }
async function render(opts = {}) { let n = ++epoch, r = route(); if (dlg.open)
    dlg.close(); let pg; document.title = routeTitle(r) + ' | ' + db.settings.brand; let asyncPage = ['order', 'orders', 'tickets', 'ticket', 'admin'].includes(r.p); if (asyncPage)
    MAIN.replaceChildren(loading()); try {
    switch (r.p) {
        case 'sale': case 'best': pg=collectionPage(r.p); break;
        case 'home':
            pg = home();
            break;
        case 'catalog':
            pg = catalog(r.query);
            break;
        case 'product':
            pg = viewProduct(r.s[0]);
            break;
        case 'summary': pg=telegramOrder();break;
        case 'cart':
            pg = cartPage();
            break;
        case 'finder': pg=finder(); break;
        case 'account': pg=dashboard(); break;
        case 'settings': pg=previewOnly?dashboard():account(); break;
        case 'login': case 'register': case 'order': case 'orders':
        case 'tickets': case 'ticket': case 'admin':
            pg=E('section','panel stack',D('h1',{},'نسخهٔ نمایشی'),hint('ورود، ثبت سفارش و پشتیبانی حساب در این نسخه غیرفعال است.'),A('بازگشت به محصولات','catalog','button primary'));
            break;
        case 'blog':
            pg = blog();
            break;
        case 'article':
            pg = article(r.s[0]);
            break;
        case 'tour': pg=collectionTour();break;
        case 'faq':
        case 'terms':
        case 'privacy':
        case 'about':
        case 'contact':
            pg = staticPage(r.p);
            break;
        default: pg = notFound();
    }
}
catch (e) {
    pg = E('div', 'panel stack', D('h2', {}, 'نمایش صفحه ممکن نشد'), errorBox(e, () => render()), e.status === 401 && btn('ورود به حساب', () => { backTo = currentPath(); go('login'); }, 'primary'));
} if (n !== epoch)
    return; if(MAIN.dataset.page!==r.p)$('#toast').replaceChildren(); MAIN.replaceChildren(pg); activeView={r,pg}; MAIN.dataset.page=r.p; mobileBar(); enhanceView(); revealSections(); let nd = $('#mobile-menu'); if (nd) {
    nd.classList.remove('open');
    document.querySelector('[aria-controls="mobile-menu"]')?.setAttribute('aria-expanded', 'false');
} if (opts.focus !== false)
    MAIN.focus({ preventScroll: true }); if (opts.scroll !== false)
    shopScroller().scrollTo({ top: 0, behavior: 'instant' }); }
window.addEventListener('hashchange', () => { if (/^\/(product|blog)\/[^/]+\/?$/.test(location.pathname.slice(storefrontBase.length)) && location.hash.startsWith('#/'))
    history.replaceState(null,'',storefrontBase+'/'+location.hash);
 render(); });
document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); MAIN.focus(); MAIN.scrollIntoView(); });
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
window.addEventListener('storage', e => { if(e.key===null||e.key==='nova:v1:theme'){
    theme=readTheme();
    applyTheme();updateThemeIcons();
}
if(e.key===null||e.key==='nova:v1:'+localKey('saved')){
    document.querySelectorAll('.save-plan').forEach(el=>el.dispatchEvent(new Event('savedchange')));
    if(route().p==='account')render({scroll:false,focus:false});
}
if ((e.key===null||e.key==='nova:v1:cart')&&!cartVolatile) {
    cart = cleanCart(readLocal('cart', []));
    shell();
    if (['cart','account','summary'].includes(route().p))
        render({ scroll: false, focus: false });
} });
(async function init() { try {
    if(window.ResizeObserver){
      const header=$('#shell-head')
      new ResizeObserver(()=>document.documentElement.style.setProperty('--head-h',header.offsetHeight+'px')).observe(header)
    }
    await refresh();
    await render({ focus: false });
    if(storageWarning)toast('خواندن دادهٔ ذخیره‌شده ممکن نشد. سبد و پوسته را بررسی کنید.');
}
catch (e) {
    MAIN.replaceChildren(E('div', 'panel stack', D('h1', {}, 'فروشگاه در دسترس نیست'), errorBox(e, () => location.reload()), hint('این نسخه به سرور فروشگاه نیاز دارد. صفحه را از نشانی خود فروشگاه باز کنید، نه به‌صورت فایل HTML.')));
} })();
