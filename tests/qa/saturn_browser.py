"""Run with python tests/qa/saturn_browser.py URL against the bundled Pages build."""
from playwright.sync_api import sync_playwright
import sys, shutil
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which("chromium"))
 for width in (390,1366):
  errors=[]
  p=b.new_page(viewport=dict(width=width,height=844),is_mobile=width<600,has_touch=width<600,reduced_motion="reduce")
  p.on("pageerror",lambda e:errors.append(str(e)))
  p.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
  p.on("response",lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
  p.goto(sys.argv[1]);p.wait_for_selector(".pass-shop")
  print(width,p.evaluate("""async()=>{
    const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
    const check=(v,m)=>{if(!v)throw Error(location.hash+' '+m)};
    const navigate=async path=>{
      if(location.hash!=='#/'+path)await new Promise(r=>{addEventListener('hashchange',r,{once:true});location.hash='/'+path});
      await new Promise(r=>requestAnimationFrame(r));
      check(!/NOT FOUND|نمایش صفحه ممکن نشد/.test($('main').innerText),'route');
      check(document.documentElement.scrollWidth<=innerWidth,'overflow');
    };
    const images=async()=>{
      await Promise.all(all('main img').map(i=>{i.loading='eager';return i.decode()}));
      for(const i of all('main .emblem svg'))check(i.getBBox().width>0,'empty SVG');
    };
    const change=(e,v)=>{e.value=v;e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input'))};
    await images();
    check(previewOnly&&!db.settings.checkoutEnabled,'static payments');
    const expected={chatgpt:[1200000],gemini:[500000,810000],claude:[],perplexity:[],spotify:[],roblox:[],'apple-music':[600000,700000],'youtube-premium':[300000],surfshark:[580000],windscribe:[1760000]};
    for(const p of db.products)check(JSON.stringify(p.variants.map(v=>v.price))===JSON.stringify(expected[p.slug]),p.slug);
    check(!db.settings.demoCatalog && db.settings.paymentMode==='disabled','settings');
    check(all('.group-pill').map(b=>b.textContent.trim()).join('|')==='هوش مصنوعی|موسیقی|گیم|محصول','categories');
    check(all('.shelf .product-tile').length===10,'shelf');
    const heights=[];
    for(const tab of all('.pass-tabs button')){
      tab.click();heights.push($('.pass-panel').offsetHeight);
    }
    check(Math.max(...heights)-Math.min(...heights)<=2,'panel shift '+heights);
    const links=new Set(all('a[href^="#/"]').map(a=>a.hash.slice(2)));
    for(const d of all('main details')){d.open=true;d.open=false}
    for(const product of db.products){
      change($('.shop-search input'),product.name);
      const first=$('#hero-results .suggestion');
      check(first.hash.startsWith('#/product/'+product.slug),'match '+product.slug);
      const num=first.querySelector('.num');
      check(product.variants.length?num.textContent===fmt(startingPlan(product).price):!num,'suggestion price');
      check(first.scrollWidth<=first.clientWidth+1,'suggestion width');
    }
    change($('.shop-search input'),'Gemini Pro');
    const plus=db.products.flatMap(p=>p.variants).find(v=>v.name==='Gemini Pro');
    check($('#hero-results .suggestion').hash.endsWith('variant='+plus.id),'suggest '+$('#hero-results .suggestion').hash);
    check($('#hero-results').getBoundingClientRect().bottom<=$('.shelf').getBoundingClientRect().top,'covered suggestions');
    await navigate('catalog');
    const cards=all('.product-tile').map(a=>[a.dataset.shape,a.hash.slice(2),a.querySelector('.num')?.textContent]);
    check(cards.length===10,'catalog');await images();
    const q=$('[name=q]');
    change(q,'Gemini Pro');check($('.product-tile .num').textContent===fmt(plus.price),'price');change(q,'');
    for(const key of ['category','sort']){
      const e=$('[name='+key+']');
      for(const o of e.options){change(e,o.value);check($('.product-tile'),'empty '+o.value)}
      change(e,e.options[0].value)
    }
    for(const chip of all('.catalog-filters button')){chip.click();check($('.product-tile'),'filter')}
    await navigate('catalog?category=1');
    for(const chip of all('.intent button')){chip.click();check($('.compare-line'),'AI filter')}
    $('.intent button').click();
    for(const e of all('.ai-view select'))for(const o of e.options)change(e,o.value);
    let plans=0;
    for(const [slug,path,price] of cards){
      await navigate(path);await images();
      check($('.product-page'),'product');
      const product=displayProducts().find(p=>p.slug===slug);

      if(!product.variants.length){
        check(!price&&!$('.plans')&&!$('.inquiry-page .num')&&$('.inquiry-action').href.startsWith('https://t.me/vaslkar?text='),'inquiry');
        continue;
      }
      check(price===fmt(startingPlan(product).price),'card price');
      const tab=i=>all('.product-page nav.segmented button')[i].click();
      tab(1);check(all('.compare-option').length===product.variants.length,'compare');
      for(const option of all('.compare-option')){
        option.click();const input=$('.plans input:checked');
        const v=product.variants.find(x=>String(x.id)===input.value);
        check(v && $('.stickybox .price-big .num').textContent===fmt(v.price)&&option.querySelector('.num').textContent===fmt(v.price),'price '+input.value);
        check(input.closest('.plan').querySelector('.num').textContent===fmt(v.price),'plan');
        input.closest('.plan').querySelector('.plan-details').click();check($('dialog[open]'),'details');$('dialog').close();
        const heart=$('.save-slot button');heart.click();check(liked().includes(v.id),'save');heart.click();check(!liked().includes(v.id),'remove');
        $('[data-testid=add-to-cart]').click();await navigator.locks.request('nova-cart-v1',()=>{});
        check(currentCart().some(x=>x.variantId===v.id),'cart');
        await setQty(v.id,0);plans++;
      }
      tab(2);check($('.product-page details'),'faq');tab(3);await new Promise(r=>setTimeout(r,10));tab(0);
    }
    await navigate('finder');let quizzes=0;
    for(let i=0;i<useCases.length;i++)for(let j=0;j<caps.length;j++)for(let k=0;k<2;k++){
      for(const n of [i,j,k])all('.quiz-options button')[n].click();
      check($('.choices'),'quiz');
      for(const a of all('.quiz-box .plan-route')){
        const v=locate(Number(a.hash.split('variant=')[1])).v;
        check(!caps[j]||v.price<=caps[j],'budget');
      }
      $('.quiz-box .secondary').click();quizzes++;
    }
    for(const a of db.articles)links.add('article/'+a.slug);
    for(const path of [...links,'about','terms','contact','account','cart','faq','blog','sale','best','tour']){
      await navigate(path);await images();
    }
    check(plans===8 && quizzes===60,'coverage');
    return {plans,quizzes,links:links.size,products:cards.length};
  }"""),flush=True)
  p.evaluate("location.hash='/home'")
  p.wait_for_selector('.pass-shop')
  def capture(name):
   p.evaluate('document.fonts.ready')
   p.wait_for_timeout(120)
   if width==390:
    assert p.evaluate("""()=>document.querySelector('#shop-scroll').scrollWidth<=innerWidth && document.querySelector('#shop-scroll').getBoundingClientRect().bottom<=document.querySelector('#mobile-bar').getBoundingClientRect().top""")
   if len(sys.argv)>2:
    p.screenshot(path=f'{sys.argv[2]}/{width}-{name}.png',full_page=width>600)
  capture('home')
  def safe(selector):
   el=p.locator(selector).first
   el.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
   assert el.evaluate("""e=>{let r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}"""),selector
   return el
  for slug in ['spotify','gemini','chatgpt']:
   p.evaluate('s=>location.hash="/product/"+s',slug)
   p.wait_for_selector('.inquiry-page' if slug=='spotify' else '.product-'+slug)
   capture(slug)
   if slug=='spotify':
    safe('.inquiry-action')
    continue
   if slug=='gemini':p.locator('.plans input').last.check()
   safe('[data-testid=add-to-cart]').click()
   p.wait_for_function('n=>currentCart().length===n',arg=1 if slug=='gemini' else 2)
  safe('#mobile-bar a[href="#/cart"]' if width==390 else '[data-testid=cart-link]').click()
  p.wait_for_selector('.linecard')
  safe('[data-testid=qty-plus]').click()
  p.wait_for_function("()=>currentCart()[0].quantity===2")
  safe('[data-qty-focus^=minus]').click()
  p.wait_for_function("()=>currentCart()[0].quantity===1")
  p.reload();p.wait_for_selector('.review-order')
  capture('cart')
  safe('.review-order').click();p.wait_for_selector('.send-order')
  capture('order')
  assert p.evaluate("""()=>{const url=new URL(document.querySelector('.send-order').href),msg=url.searchParams.get('text');return url.origin+url.pathname==='https://t.me/vaslkar'&&msg===document.querySelector('.order-text').value&&['Gemini Pro','ChatGPT',fmt(810000),fmt(1200000),fmt(2010000),'یک ماه'].every(t=>msg.includes(t))}""")
  if width==390:assert p.locator('.send-order').bounding_box()['y']+p.locator('.send-order').bounding_box()['height']<=p.locator('#mobile-bar').bounding_box()['y']
  safe('.send-order')
  p.context.grant_permissions(['clipboard-read','clipboard-write'])
  safe('.copy-order').click()
  p.wait_for_function("async()=>await navigator.clipboard.readText()===document.querySelector('.order-text').value")
  p.locator('.order-summary a[href="#/cart"]').last.click()
  for count in (1,0):
   safe('.linecard .danger').click()
   p.wait_for_function('n=>currentCart().length===n',arg=count)
  assert not errors,errors
  p.close()
