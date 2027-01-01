"""Verify a subdirectory deployment by stripping its prefix at the test proxy only."""
from qa_api import local_server
from playwright.sync_api import sync_playwright, expect
import os
with local_server('disabled',samples=True) as base, sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page(viewport={'width':390,'height':844})
    root=base+'/spnas-flow/'
    errors=[]
    requests=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def proxy(r):
        url=r.request.url
        requests.append(url)
        if not url.startswith(root):
            errors.append(url)
            return r.abort()
        resp=r.fetch(url=base+'/'+url[len(root):])
        if resp.status>=400:errors.append(url)
        r.fulfill(response=resp)
    p.route('**/*',proxy)
    p.goto(root,wait_until='networkidle')
    cloud=p.locator('.hero .sp-cloud')
    expect(cloud).to_have_attribute('data-settled','chatgpt',timeout=12000)
    assert sum('pari-regular.woff2' in u for u in requests)==1
    assert not any('three.min.js' in u for u in requests)
    assert cloud.locator('canvas').is_visible()
    p.screenshot(path='/tmp/l-final-home.png')
    expect(p.locator('.hero-play,.autoK')).to_have_count(0)
    expect(cloud).to_have_attribute('data-settled','gemini',timeout=13000)
    p.locator('.shop-search input').focus()
    p.wait_for_timeout(4900)
    expect(cloud).to_have_attribute('data-form','gemini')
    p.locator('.shelf a[href="#/catalog"]').first.click()
    expect(p.get_by_test_id('catalog-search')).to_be_visible()
    assert p.url.startswith(root+'#/catalog')
    p.reload(wait_until='networkidle')
    p.locator('.catalog-filters').get_by_text('سالانه',exact=True).click()
    expect(p.locator('.product-tile')).to_have_count(1)
    p.locator('.catalog-filters').get_by_text('همه',exact=True).click()
    p.locator('.catalog-compare summary').click()
    expect(p.locator('.catalog-compare .compare-line').first).to_be_visible()
    p.locator('.product-tile[href="#/product/chatgpt"]').first.click()
    assert p.url==root+'#/product/chatgpt'
    assert not errors,errors
    p.get_by_test_id('variant-choice').nth(2).check()
    expect(p.locator('.buy-dock')).to_contain_text('ChatGPT Plus')
    p.locator('.plan:has(input:checked)').evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
    p.screenshot(path='/tmp/l-final-product.png')
    p.locator('.buy-dock button').click()
    expect(p.locator('.qtybadge')).to_have_text('۱')
    p.get_by_test_id('cart-link').click()
    expect(p.locator('main h1')).to_have_text('سبد خرید')
    p.wait_for_load_state('networkidle')
    assert p.url==root+'#/cart',p.url
    assert not errors,errors
    print('PASS subfolder, font, autoplay, typing, search, filters, comparison, mobile purchase')
    b.close()
