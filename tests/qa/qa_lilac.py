"""Check animation and navigation on the static release under its real subdirectory."""
from playwright.sync_api import sync_playwright,expect
import os,sys
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    root=sys.argv[1]
    errors=[]
    requests=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('request',lambda r:requests.append(r.url))
    p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    p.goto(root)
    assert all(url.startswith(root) for url in requests)
    cloud=p.locator('.hero .sp-cloud')
    expect(cloud).to_have_attribute('data-settled','chatgpt',timeout=12000)
    assert sum('pari-regular.woff2' in u for u in requests)==1
    assert not any('three.min.js' in u for u in requests)
    assert p.locator('.hero canvas').is_visible()
    p.screenshot(path='/tmp/l-final-home.png')
    expect(p.locator('.hero-play,.autoK')).to_have_count(0)
    expect(cloud).to_have_attribute('data-settled','gemini',timeout=13000)
    p.locator('.shop-search input').focus()
    p.wait_for_timeout(4900)
    expect(cloud).to_have_attribute('data-form','gemini')
    p.locator('#mobile-bar a[href="#/catalog"]').click()
    expect(p.get_by_test_id('catalog-search')).to_be_visible()
    assert p.url.startswith(root+'#/catalog')
    p.reload(wait_until='networkidle')
    p.locator('.catalog-filters').get_by_text('سالانه',exact=True).click()
    expect(p.locator('.product-tile')).to_have_count(1)
    p.locator('.catalog-filters').get_by_text('همه',exact=True).click()
    p.locator('.catalog-compare summary').click()
    expect(p.locator('.catalog-compare .compare-line').first).to_be_visible()
    p.locator('.product-tile[href="#/product/gemini"]').first.click()
    assert p.url==root+'#/product/gemini'
    assert not errors,errors
    p.get_by_test_id('variant-choice').nth(1).check()
    expect(p.locator('.stickybox')).to_contain_text('Gemini Pro')
    p.locator('.plan:has(input:checked)').evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
    p.screenshot(path='/tmp/l-final-product.png')
    p.locator('[data-testid=add-to-cart]').click()
    expect(p.locator('.qtybadge')).to_have_text('۱')
    p.get_by_test_id('cart-link').click()
    expect(p.locator('main h1')).to_have_text('سبد خرید')
    p.wait_for_load_state('networkidle')
    assert p.url==root+'#/cart',p.url
    assert not errors,errors
    print('PASS subfolder, font, autoplay, typing, search, filters, comparison, mobile purchase')
    b.close()
