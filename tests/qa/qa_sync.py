"""Isolated browser regressions for checkout, identity, navigation and storage."""
import os, subprocess
from playwright.sync_api import sync_playwright, expect
from qa_api import local_server, ROOT
with local_server('demo') as base, sync_playwright() as p:
    subprocess.run(['node','scripts/smoke.mjs',base],cwd=ROOT,check=True)
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    ctx=browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
    a=ctx.new_page()
    a.goto(base+'/#/register')
    a.locator('input[name=name]').fill('کاربر آزمایش')
    a.locator('input[name=email]').fill('synthetic@example.invalid')
    a.locator('input[name=password]').fill('Local test only 71!')
    a.get_by_test_id('register-submit').click()
    expect(a.locator('main h1')).to_contain_text('کاربر آزمایش')
    b=ctx.new_page()
    for page in [a,b]:
        page.goto(base+'/#/product/chatgpt')
        expect(page.get_by_test_id('add-to-cart')).to_be_visible()
        assert not page.evaluate("performance.getEntriesByType('resource').some(e=>e.name.includes('three.min.js'))")
    for page in [a,b]:
        page.get_by_test_id('add-to-cart').click()
    for page in [a,b]:
        expect(page.locator('.qtybadge')).to_have_text('۲')
        assert page.evaluate("cart.length===1 && cart[0].quantity===2")
    a.evaluate('toggleTheme()')
    expect(b.locator('html')).to_have_attribute('data-theme','light')
    a.evaluate('localStorage.clear()')
    expect(b.locator('.qtybadge')).to_have_count(0)
    expect(b.locator('html')).to_have_attribute('data-theme','dark')
    a.reload()
    a.get_by_test_id('add-to-cart').click()
    expect(a.locator('.qtybadge')).to_have_text('۱')
    expect(b.locator('.qtybadge')).to_have_text('۱')
    # Both tabs reserve the same token before either receives a response.
    reserve="""async () => {
        const {v}=locate(cart[0].variantId);
        const items=[{variantId:v.id,quantity:1,expectedUnitPrice:v.price,quoteVersion:v.quoteVersion}];
        return reserveCheckout(items,v.price,JSON.stringify(cart));
    }"""
    first=a.evaluate(reserve)
    assert b.evaluate(reserve)==first
    a.get_by_test_id('cart-link').click()
    a.get_by_test_id('checkout-terms').check()
    a.evaluate("""Object.defineProperty(window,'sessionStorage',{get(){throw Error('blocked')}});true""")
    attempts=[]
    def drop_first(route):
        attempts.append(route.request.post_data_json['idempotencyKey'])
        if len(attempts)==1:
            assert route.fetch().status==201
            route.abort()
        else:
            route.continue_()
    a.route('**/api/orders',drop_first)
    a.get_by_test_id('checkout-submit').click()
    expect(a.locator('form .formerr').first).not_to_be_empty()
    a.get_by_test_id('checkout-submit').click()
    a.wait_for_url('**/#/order/*')
    assert len(attempts)==2 and attempts[0]==attempts[1]==first
    a.goto(base+'/#/account')
    b.goto(base+'/#/account')
    expect(b.locator('main h1')).to_contain_text('کاربر آزمایش')
    a.locator('.desk-login').click()
    a.get_by_role('button',name='خروج از حساب').click()
    a.get_by_role('dialog').get_by_role('button',name='خروج',exact=True).click()
    expect(b.locator('.desk-login')).to_have_attribute('href','#/login')
    expect(b.locator('body')).not_to_contain_text('کاربر آزمایش')
    b.locator('.search-open').click()
    search=b.locator('dialog input')
    search.evaluate("e=>e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true}))")
    expect(search).to_be_focused()
    search.fill('چت جی پی تی')
    search.press('Enter')
    expect(b.get_by_test_id('catalog-search')).to_have_value('چت جی پی تی')
    b.emulate_media(reduced_motion='no-preference')
    b.goto(base+'/#/tour')
    expect(b.locator('.sp-stage')).to_be_visible()
    b.goto(base+'/#/about')
    expect(b.locator('main h1')).to_contain_text('درباره')
    expect(b.locator('.sp-stage')).to_have_count(0)
    browser.close()
    print('PASS: shared cart, theme, clear, lost order response, logout, IME, tour, lazy load')
