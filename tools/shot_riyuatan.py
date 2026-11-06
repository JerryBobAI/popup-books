# -*- coding: utf-8 -*-
"""日月潭修复验证:翻开封面->点芦苇丛看羽儿右跳->第5页巢位置"""
import asyncio, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / '日月潭/日月潭的一天.html').as_uri()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        page = await b.new_page(viewport={'width': 1440, 'height': 900})
        errors = []
        page.on('pageerror', lambda e: errors.append('PAGEERROR: ' + str(e)))
        page.on('console', lambda m: errors.append('CONSOLE: ' + m.text) if m.type == 'error' else None)
        await page.goto(URL, wait_until='commit')
        await page.wait_for_timeout(6000)
        await page.screenshot(path='/tmp/rt_v_cover.png')
        # 封面态点击右半翻开 -> 跨页1
        await page.mouse.click(1000, 450)
        await page.wait_for_timeout(2200)
        await page.screenshot(path='/tmp/rt_v_p1.png')
        # 点芦苇丛中心(屏幕 x530 y560)触发 pop
        await page.mouse.click(530, 560)
        await page.wait_for_timeout(1400)
        await page.screenshot(path='/tmp/rt_v_p1_pop.png')
        # 再翻 4 页到跨页5
        for i in range(4):
            await page.mouse.click(1100, 450)
            await page.wait_for_timeout(2100)
        await page.wait_for_timeout(1200)
        await page.screenshot(path='/tmp/rt_v_p5.png')
        print('errors:', errors if errors else '无')
        await b.close()

asyncio.run(main())
