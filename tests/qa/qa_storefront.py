"""Local browser regression: sample offers, intent filters, budget and checkout summary."""
from playwright.sync_api import sync_playwright,expect
import os
from qa_api import local_server
with local_server('disabled', samples=True) as base, sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 for w in [1440,390,320,768,1024]:
  a=b.new_page(viewport=dict(width=w,height=960))
  errors=[]
  a.on('pageerror',lambda e: errors.append(str(e)))
  a.set_default_timeout(15000)
  def snap(name):
   a.wait_for_timeout(300)
   print(w,name,a.evaluate('document.documentElement.scrollWidth'),errors,flush=True)

   assert a.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
   assert not errors
  a.goto(base+'/',wait_until='networkidle')
  snap('home')
  if w==1440:
   tile=a.locator('.product-tile').first
   box=tile.bounding_box()
   for offset,percent in [(8,'0%'),(box['width']-8,'100%')]:
    a.mouse.move(box['x']+offset,box['y']+box['height']/2,steps=4)
    a.wait_for_function("value=>Math.abs(parseFloat(document.querySelector('.product-tile').style.getPropertyValue('--beam-x'))-parseFloat(value)) < 0.1",arg=percent)
   a.mouse.move(0,0)
   expect(tile).not_to_have_class('itemcard product-tile tracking')
   a.emulate_media(reduced_motion='reduce')
   tile.hover()
   a.wait_for_timeout(120)
   assert not tile.evaluate("el=>el.classList.contains('tracking')")
   a.emulate_media(reduced_motion='no-preference')
  expect(a.locator('.hero-play,.autoK')).to_have_count(0)
  a.locator('.quicklinks:visible a').first.click()
  a.locator('.compare-line').first.wait_for()
  snap('ai')
  a.locator('.intent').get_by_text('پژوهش').click()
  expect(a.locator('.offer-strip a')).to_have_count(2)
  a.locator('[name=budget]').select_option('1000000')
  expect(a.locator('.compare-line')).to_have_count(2)
  a.locator('.intent').get_by_text('همه کاربردها').click()
  a.locator('[name=budget]').select_option('')
  a.locator('.compare-tools input').fill('چت جی پی تی Plus')
  link=a.locator('.compare-line').first
  variant=link.get_attribute('href').split('=')[-1]
  link.click()
  expect(a.locator('input[name=variant]:checked')).to_have_value(variant)
  snap('product')
  a.get_by_test_id('add-to-cart').click()
  a.get_by_test_id('cart-link').click()
  expect(a.locator('main')).to_contain_text('ChatGPT Plus')
  expect(a.locator('.savings')).to_contain_text('۱٬۰۰۰٬۰۰۰')
  a.get_by_test_id('qty-plus').click()
  expect(a.locator('.savings')).to_contain_text('۲٬۰۰۰٬۰۰۰')
  snap('cart')
  a.goto(base+'/#/sale')
  expect(a.locator('.product-tile')).to_have_count(4)
  snap('sale')
  a.goto(base+'/#/best')
  expect(a.locator('main')).to_contain_text('رتبه‌بندی')
  a.goto(base+'/product/chatgpt')
  expect(a.locator('.stickybox h3')).to_have_text('ChatGPT Go')
  if w==390:
   a.get_by_test_id('variant-choice').nth(2).check()
   a.locator('.jump-summary').click()
   expect(a.locator('.stickybox h3')).to_have_text('ChatGPT Plus')
  a.goto(base+'/')
  a.locator('.shop-search input').fill('چت جی پی تی Plus')
  a.locator('.shop-search button').click()
  expect(a.locator('.stickybox h3')).to_have_text('ChatGPT Plus')
  a.close()
