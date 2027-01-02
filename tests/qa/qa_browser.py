"""Reproducible, offline Chromium storefront checks on an isolated local server."""
import argparse
import os
import re
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright
from qa_api import ROOT, local_server, EMAIL, PASSWORD

def chromium_path():
    value = os.getenv('CHROMIUM_PATH')
    if value:
        return value
    return None

def ready(page):
    page.locator('main h1:visible').first.wait_for(timeout=9000)
    assert page.locator('main h1:visible').count()==1

def no_overflow(page, label):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), ('overflow',label)

def audit(page, base, size, screens=None):
    errors, external, local_failed, missing_assets = [], [], [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: external.append(r.url) if urlparse(r.url).scheme in ('http','https') and not r.url.startswith(base+'/') else None)
    page.on('response', lambda r: local_failed.append((r.status,r.url)) if r.status>=500 else
        (missing_assets.append(r.url) if r.status>=400 and urlparse(r.url).path.startswith('/assets/') else None))
    response = page.goto(base, wait_until='networkidle')
    assert response.status == 200
    assert "script-src 'self'" in response.headers['content-security-policy']
    ready(page)
    assert page.locator('html').get_attribute('dir') == 'rtl'
    assert page.locator('html').get_attribute('lang').startswith('fa')
    no_overflow(page,(size,'home'))
    if size[0] <= 768 and page.get_by_role('button',name='منوی اصلی').is_visible():
        page.get_by_role('button',name='منوی اصلی').click()
    theme_toggle=page.get_by_role('button',name='تغییر روشنایی').filter(visible=True)
    theme_toggle.first.click()
    expect(page.locator('html')).to_have_attribute('data-theme','light')
    no_overflow(page,(size,'home light'))
    if screens and size[0] in (390,1440):
        page.screenshot(path=screens/f'light-{size[0]}.png')
    page.get_by_role('button',name='فعال کردن حالت تیره').filter(visible=True).first.click()
    expect(page.locator('html')).to_have_attribute('data-theme','dark')
    for pathname, heading in [('/product/chatgpt','اشتراک ChatGPT'),('/blog/choose-plan','چطور اشتراک مناسب را انتخاب کنم؟')]:
        response=page.goto(base+pathname,wait_until='networkidle')
        assert response.status==200
        assert response.headers['x-robots-tag']=='noindex, nofollow'
        expect(page.locator('main h1')).to_have_text(heading)
        assert page.locator('link[rel=canonical]').get_attribute('href').endswith(pathname)
        no_overflow(page,(size,pathname))
    assert page.goto(base+'/product/qa-nonexistent').status==404
    page.keyboard.press('Tab')
    assert page.evaluate("document.activeElement && !['BODY','HTML'].includes(document.activeElement.tagName)")
    for route in ['catalog','product/chatgpt','cart','login','register']:
        page.goto(base+'/?qa='+route.replace('/','-')+'#/'+route)
        ready(page)
        no_overflow(page,(size,route))
    page.goto(base+'/?qa=product#'+ '/product/chatgpt')
    ready(page)
    group = page.get_by_test_id('variant-group')
    choice = page.get_by_test_id('variant-choice')
    choice.first.wait_for()
    assert group.count()==0 and choice.count()==1
    assert choice.first.is_checked()
    # Keep group switching and long-list search coverage on an isolated UI fixture.
    page.evaluate("""() => {
        const original=findProduct('chatgpt');
        const fixture={...original,slug:'qa-groups',variants:Array.from({length:18},(_,i)=>({
          ...original.variants[0],id:1000+i,name:(i<3?'Match ':'Plan ')+i,group:'Group '+Math.floor(i/7)
        }))};
        db.products.push(fixture);
        location.hash='/product/qa-groups';
    }""")
    expect(group).to_have_count(3)
    for i,count in [(0,7),(1,7),(2,4),(0,7)]:
        group.nth(i).click()
        expect(choice).to_have_count(count)
    search=page.get_by_test_id('variant-search')
    search.fill('Match')
    expect(choice).to_have_count(3)
    search.clear()
    expect(choice).to_have_count(7)
    page.goto(base+'/?qa=real#/product/gemini')
    expect(choice).to_have_count(2)
    radio=page.get_by_role('radio')
    radio.nth(1).focus()
    page.keyboard.press('Space')
    assert radio.nth(1).is_checked()
    assert radio.nth(1).evaluate('e=>e===document.activeElement')
    expect(page.locator('.price-big')).to_contain_text('۸۱۰٬۰۰۰')
    if screens and size[0] in (390,1440):
        page.screenshot(path=screens/f'product-{size[0]}.png')
    page.get_by_test_id('add-to-cart').click()
    page.get_by_test_id('cart-link').click()
    ready(page)
    assert page.get_by_text('Gemini Pro',exact=False).count()>=1
    no_overflow(page,(size,'cart with plan'))
    if screens and size[0] in (390,1440):
        page.screenshot(path=screens/f'cart-{size[0]}.png')
    if size[0] == 390:
        journey(page,base,screens)
    page.goto(base+'/?qa=home#/home')
    ready(page)
    assert not errors, errors
    assert not external, external
    assert not local_failed, local_failed
    assert not missing_assets, missing_assets

def journey(page,base,screens):
    page.goto(base+'/?qa=registration#/register')
    page.locator('input[name=name]').fill('کاربر آزمون مرورگر')
    page.locator('input[name=email]').fill('browser-qa@example.test')
    page.locator('input[name=password]').fill('Synthetic password 62 Only!')
    page.get_by_test_id('register-submit').click()
    expect(page.locator('main h1')).to_contain_text('کاربر آزمون مرورگر')
    page.get_by_test_id('cart-link').click()
    page.get_by_test_id('qty-plus').click()
    page.get_by_test_id('checkout-terms').check()
    page.get_by_test_id('checkout-submit').click()
    expect(page).to_have_url(re.compile(r'#/order/\d+$'))
    expect(page.locator('main h1')).to_contain_text('جزئیات سفارش')
    page.get_by_test_id('pay-order').click()
    page.get_by_role('dialog').get_by_role('button',name='تأیید و ادامه').click()
    expect(page.locator('main .status')).to_have_text('پرداخت شده')
    page.goto(base+'/?qa=ticket#/tickets')
    page.locator('main summary').click()
    page.locator('input[name=subject]').fill('درخواست آزمون مرورگر')
    page.locator('textarea[name=message]').fill('این پیام برای کنترل مسیر پشتیبانی است.')
    page.get_by_test_id('ticket-submit').click()
    expect(page).to_have_url(re.compile(r'#/ticket/\d+$'))
    expect(page.locator('main h1')).to_have_text('درخواست آزمون مرورگر')
    page.locator('textarea[name=message]').fill('پاسخ آزمایشی مشتری در مرورگر.')
    page.get_by_test_id('ticket-reply').click()
    expect(page.locator('main')).to_contain_text('پاسخ آزمایشی مشتری در مرورگر.')
    if screens:
        page.screenshot(path=screens/'ticket-390.png')
    page.goto(base+'/?qa=orders#/orders')
    expect(page.locator('main .status')).to_have_text('پرداخت شده')
    if screens:
        page.screenshot(path=screens/'receipt-390.png')
    page.goto(base+'/?qa=search#/catalog')
    page.get_by_test_id('catalog-search').fill('ChatGPT')
    expect(page.get_by_test_id('product-card')).to_have_count(1)
    page.get_by_test_id('product-card').click()
    expect(page.locator('main h1')).to_have_text('اشتراک ChatGPT')
    page.locator('.plan-details').first.click()
    dialog=page.get_by_role('dialog')
    expect(dialog).to_be_visible()
    for label in ['توضیحات','شرایط','ضمانت']:
        expect(dialog.get_by_text(label,exact=True)).to_be_visible()
    page.keyboard.press('Escape')
    page.get_by_role('button',name='دیدگاه‌ها',exact=True).click()
    page.locator('textarea[name=body]').fill('دیدگاه آزمون محلی مرورگر')
    with page.expect_response(lambda r:r.request.method=='POST' and r.url.endswith('/reviews')) as posted:
        page.get_by_role('button',name='ارسال برای بررسی').click()
    assert posted.value.json()['status']=='pending'
    expect(page.locator('textarea[name=body]')).to_have_value('')
    page.goto(base+'/?qa=logout#/account')
    page.locator('.desk-login').click()
    page.get_by_role('button',name='خروج از حساب').click()
    page.get_by_role('dialog').get_by_role('button',name='خروج',exact=True).click()
    expect(page).to_have_url(re.compile(r'#/home$'))
    print('PASS: 390px actual browser register, cart quantity, checkout, demo payment, ticket and reply')

def admin_journey(page,base,screens=None):
    page.goto(base+'/?qa=admin-login#/login')
    page.locator('input[name=email]').fill(EMAIL)
    page.locator('input[name=password]').fill(PASSWORD)
    page.get_by_test_id('login-submit').click()
    page.locator('.desk-login').click()
    expect(page.get_by_role('link',name='پنل مدیریت')).to_be_visible()
    page.get_by_role('link',name='پنل مدیریت').click()
    expect(page.locator('main h1')).to_have_text('میز کار فروشگاه')
    if screens:
        page.screenshot(path=screens/'admin-390.png')
    page.goto(base+'/?qa=admin-categories#/admin/categories')
    page.get_by_test_id('admin-add').click()
    dialog=page.get_by_role('dialog')
    dialog.locator('input[name=slug]').fill('qa-local-category')
    dialog.locator('input[name=name]').fill('دسته آزمایشی مستقل')
    dialog.get_by_test_id('admin-save').click()
    expect(page.locator('main')).to_contain_text('دسته آزمایشی مستقل')
    page.goto(base+'/?qa=admin-products#/admin/products')
    page.get_by_test_id('admin-add').click()
    dialog.locator('input[name=slug]').fill('qa-local-product')
    dialog.locator('input[name=name]').fill('کالای آزمایشی مستقل')
    dialog.locator('select[name=categoryId]').select_option(label='دسته آزمایشی مستقل')
    dialog.get_by_test_id('admin-save').click()
    expect(page.locator('main')).to_contain_text('کالای آزمایشی مستقل')
    page.goto(base+'/?qa=admin-variants#/admin/variants')
    page.get_by_test_id('admin-add').click()
    dialog.locator('select[name=productId]').select_option(label='کالای آزمایشی مستقل')
    dialog.locator('input[name=name]').fill('بسته آزمایشی مستقل')
    dialog.locator('input[name=price]').fill('92000')
    dialog.get_by_test_id('admin-save').click()
    expect(page.locator('main')).to_contain_text('بسته آزمایشی مستقل')
    page.goto(base+'/?qa=actual-product#/product/qa-local-product')
    expect(page.locator('main h1')).to_have_text('کالای آزمایشی مستقل')
    expect(page.locator('main')).to_contain_text('بسته آزمایشی مستقل')
    no_overflow(page,'mobile administrator flow')
    page.goto(base+'/?qa=admin-reviews#/admin/reviews')
    page.get_by_role('button',name='تأیید',exact=True).click()
    expect(page.locator('main .status')).to_have_text('تأییدشده')
    page.goto(base+'/?qa=staff-orders#/admin/orders')
    page.get_by_role('link',name='جزئیات سفارش').click()
    for state,label in [('processing','در حال آماده‌سازی'),('fulfilled','تحویل شده')]:
        page.locator('select[name=status]').select_option(state)
        page.get_by_role('button',name='ذخیره وضعیت').click()
        expect(page.locator('main .status')).to_have_text(label)
    page.goto(base+'/?qa=staff-support#/admin/tickets')
    page.get_by_role('link',name=re.compile('درخواست آزمون مرورگر')).click()
    page.locator('textarea[name=message]').fill('آزمون پاسخ پشتیبانی')
    page.get_by_test_id('ticket-reply').click()
    expect(page.locator('main .status')).to_have_text('پاسخ داده شده')
    page.get_by_role('button',name='بستن تیکت').click()
    page.get_by_role('button',name='بازگشایی تیکت').click()
    expect(page.locator('main .status')).to_have_text('باز')
    no_overflow(page,'admin support')
    print('PASS: 390px actual browser admin login, category→product→variant creation and public readback')

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--screens', type=Path, help='optional output directory for viewport screenshots')
    args = parser.parse_args()
    if args.screens:
        args.screens.mkdir(parents=True,exist_ok=True)
    with local_server('demo',admin=True) as base, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=chromium_path(),headless=True)
        for width,height in [(320,740),(390,844),(768,1024),(1440,900)]:
            page = browser.new_page(viewport={'width':width,'height':height})
            audit(page,base,(width,height),args.screens)
            if args.screens:
                args.screens.mkdir(parents=True,exist_ok=True)
                page.screenshot(path=args.screens/f'nova-{width}.png')
            page.close()
            print(f'PASS: real Chromium RTL/viewport/focus/runtime smoke {width}x{height}')
        admin_page=browser.new_page(viewport={'width':390,'height':844})
        admin_journey(admin_page,base,args.screens)
        admin_page.close()
        browser.close()
