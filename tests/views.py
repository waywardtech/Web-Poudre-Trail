"""Run against a locally served dist with Playwright and Chromium."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,height in [(390,844),(1280,800)]:
        page = browser.new_page(viewport=dict(width=width,height=height),has_touch=True)
        errors = []
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.set_default_timeout(5000)
        page.goto('http://127.0.0.1:8147/')
        page.locator('#options button').nth(1).tap()
        assert '29-i-ridge' in page.locator('#scene').get_attribute('style')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.tap('#household')
        assert page.locator('.gauge').count()==7
        assert page.locator('.condition strong').count()==6
        page.tap('.stock')
        page.tap('#map')
        page.tap('#close')
        page.tap('#art')
        for z in (2,4,1):
            page.touchscreen.tap(width//2,height//2)
            assert f'scale({z})' in page.locator('#painting img').get_attribute('style')
        page.mouse.click(width//2,height//2)
        page.mouse.down()
        page.mouse.move(width//2+60,height//2)
        page.mouse.up()
        assert '60px' in page.locator('#painting img').get_attribute('style')
        page.mouse.click(width//2,height//2,delay=700)
        assert not page.is_visible('#painting')
        page.mouse.click(12,120,delay=700)
        assert page.is_visible('#painting')
        page.keyboard.press('Escape')
        assert not errors,errors
        print(width,height,'passed')
        page.close()
    browser.close()
