"""Pass the directory produced by scripts/build-preview.py. No external requests."""
from mimetypes import guess_type
from pathlib import Path
from zipfile import ZipFile
import os
import sys
from playwright.sync_api import sync_playwright, expect

out = Path(sys.argv[1])
with sync_playwright() as pw, ZipFile(out/'SPNAS-Pages.zip') as archive:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for single in (True, False):
        page = browser.new_page(viewport={'width':390, 'height':844})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        base = 'https://preview.invalid/Orbit.html' if single else 'https://example.github.io/store/'

        def serve(route):
            url = route.request.url
            if single and url == base:
                return route.fulfill(path=out/'SPNAS-Orbit.html', content_type='text/html;charset=UTF-8')
            name = url[len(base):].split('?')[0] or 'index.html'
            if single or not url.startswith(base) or name not in archive.namelist():
                errors.append(name)
                return route.abort()
            route.fulfill(body=archive.read(name), content_type=guess_type(name)[0])

        page.route('**/*', serve)
        page.context.set_offline(True)
        page.goto(base)
        expect(page.locator('.orbit canvas')).to_be_visible(timeout=15000)
        for width in (320, 390, 768, 1440, 390):
            page.set_viewport_size({'width':width, 'height':844})
            assert page.evaluate('document.documentElement.scrollWidth') == width
        page.locator('.product-tile').first.click()
        assert page.url.startswith(base+'#/product/')
        page.reload()
        page.get_by_test_id('add-to-cart').first.click()
        page.locator('.qtybadge').wait_for()
        page.goto(base+'#/login')
        expect(page.locator('main')).to_contain_text('پیش‌نمایش فروشگاه')
        expect(page.locator('main input')).to_have_count(0)
        assert not errors, errors
        page.close()
        print('PASS', base)
    browser.close()
