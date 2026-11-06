# -*- coding: utf-8 -*-
"""翻页目录册自检：默认摊开跨页(左书0右书1) + 单击翻页 + 双击进书"""
import asyncio, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = (ROOT / 'index.html').as_uri()
T_ZJ = '**/%E5%9D%90%E4%BA%95%E8%A7%82%E5%A4%A9/%E5%9D%90%E4%BA%95%E8%A7%82%E5%A4%A9.html'

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        page = await b.new_page(viewport={'width': 1440, 'height': 900})
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)

        await page.goto(INDEX)
        await page.wait_for_timeout(900)

        async def rect():
            return await page.evaluate(
                "(() => { const r = document.getElementById('book').getBoundingClientRect();"
                " return [r.x, r.y, r.width, r.height]; })()")

        async def click_side(side):
            x, y, w, h = await rect()
            await page.mouse.click(x + w * (0.75 if side == 'right' else 0.25), y + h * 0.55)
            await page.wait_for_timeout(1250)   # 260 单击定时 + 880 翻页动画

        # 默认摊开: cur==1, 左=坐井观天 右=日月潭
        cur = await page.evaluate('cur')
        assert cur == 1, '默认应摊开在跨页1, 实际 %s' % cur
        await page.screenshot(path='/tmp/flip_open_default.png')
        n_tip = await page.evaluate("document.querySelectorAll('.enter-tip').length")
        n_cover = await page.evaluate("document.querySelectorAll('.book-cover img').length")
        print('默认摊开 OK, enter-tip 已删:', n_tip == 0, '| 封面图:', n_cover)
        assert n_tip == 0 and n_cover == 2, '提示条应删净且两张封面在'
        assert errors == [] or not errors, 'pageerror: %s' % errors

        # 单击左半 → 合上(封面居中)
        await click_side('left')
        cur = await page.evaluate('cur')
        assert cur == 0, '左半单击应合上到封面, 实际 %s' % cur
        await page.screenshot(path='/tmp/flip_p0_cover.png')
        print('合上封面 OK')

        # 单击(合着态任意处) → 回到跨页1
        await click_side('right')
        cur = await page.evaluate('cur')
        assert cur == 1, '应回到跨页1, 实际 %s' % cur
        print('重新摊开 OK')

        # 单击右半 → 跨页2(空白衬|封底), next 禁用
        await click_side('right')
        cur = await page.evaluate('cur')
        assert cur == 2, '应在跨页2, 实际 %s' % cur
        next_off = await page.evaluate("document.getElementById('next').classList.contains('off')")
        assert next_off, '封底 next 应禁用'
        await page.screenshot(path='/tmp/flip_p2_end.png')
        print('跨页2(封底) OK, next 禁用:', next_off)

        # prev 回到跨页1
        await page.click('#prev')
        await page.wait_for_timeout(1250)
        cur = await page.evaluate('cur')
        assert cur == 1, 'prev 应回跨页1, 实际 %s' % cur
        print('prev 回摊开 OK')

        # 滚轮缩放: 同书页面范围 0.8~1.8, 指数步进
        await page.mouse.move(720, 450)
        for _ in range(5):
            await page.mouse.wheel(0, -240)
        await page.wait_for_timeout(400)
        big = await page.evaluate("document.getElementById('stage').style.transform")
        assert 'scale(' in big and abs(float(big.split('scale(')[1].rstrip(')')) - 1.8) < .01, '放大应钳在 1.8: %s' % big
        for _ in range(14):
            await page.mouse.wheel(0, 240)
        await page.wait_for_timeout(400)
        small = await page.evaluate("document.getElementById('stage').style.transform")
        assert '0.8' in small, '缩小应钳在 0.8: %s' % small
        await page.mouse.wheel(0, -240)   # 回到中间值
        await page.wait_for_timeout(400)
        print('滚轮缩放 OK:', big.split('scale(')[1], '->', small.split('scale(')[1])

        # 双击左半(坐井观天) → 纯淡出转场(#fade 黑场) → 跳转
        x, y, w, h = await rect()
        await page.mouse.dblclick(x + w * 0.25, y + h * 0.55)
        await page.wait_for_timeout(400)
        fade_op = await page.evaluate("getComputedStyle(document.getElementById('fade')).opacity")
        print('双击左页 → 淡出黑场 opacity:', fade_op)
        assert float(fade_op) > .5, '淡出黑场未生效: %s' % fade_op
        await page.wait_for_url(T_ZJ, timeout=15000, wait_until='commit')
        from urllib.parse import unquote
        print('跳转成功:', unquote(page.url))
        assert '坐井观天' in unquote(page.url)

        # 书页面:返回按钮 + 开场黑场渐隐
        await page.wait_for_selector('#fsbBack', timeout=20000)
        await page.wait_for_timeout(1500)
        fade_op = await page.evaluate("getComputedStyle(document.getElementById('fsbFade')).opacity")
        print('书页面 fsbBack 存在, fsbFade opacity:', fade_op)
        assert float(fade_op) < 0.05, '开场黑场应已渐隐'
        await page.screenshot(path='/tmp/flip_in_book.png')
        await page.click('#fsbBack')
        await page.wait_for_url('**/index.html', timeout=15000)
        print('返回书房 OK:', unquote(page.url))
        assert 'index.html' in page.url

        await b.close()
        print('\n全部通过')

asyncio.run(main())
