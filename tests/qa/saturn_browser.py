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
    const links=new Set(all('a[href^="#/"]').map(a=>a.hash.slice(2)));
    for(const d of all('main details')){d.open=true;d.open=false}
    change($('.shop-search input'),'ChatGPT Plus');
    const plus=db.products.flatMap(p=>p.variants).find(v=>v.name==='ChatGPT Plus');
    check($('#hero-results .suggestion').hash.endsWith('variant='+plus.id),'suggest '+$('#hero-results .suggestion').hash);
    await navigate('catalog');
    const cards=all('.product-tile').map(a=>[a.dataset.shape,a.hash.slice(2),a.querySelector('.num').textContent]);
    check(cards.length===18,'catalog');await images();
    const q=$('[name=q]');
    change(q,'ChatGPT Plus');check($('.product-tile .num').textContent===fmt(plus.price),'price');change(q,'');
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
      check(price===fmt(product.sample?.price??startingPlan(product).price),'card price');
      if(product.sample){check($('.inquiry-page .telegram-link')&&!$('.plans')&&$('.inquiry-page .num').textContent===price,'inquiry');continue}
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
    return {plans,quizzes,links:links.size,products:cards.length};
  }"""),flush=True)
  assert not errors,errors
  p.close()
