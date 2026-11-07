# -*- coding: utf-8 -*-
"""翻页目录册自检：默认摊开跨页(左书0右书1) + 单击翻页 + 双击进书"""
import asyncio, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = (ROOT / 'index.html').as_uri()
T_ZJ = '**/*%E5%9D%90%E4%BA%95%E8%A7%82%E5%A4%A9.html'   # 目录已加 NN- 期号前缀, 不再写死路径段

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=metal', '--enable-unsafe-swiftshader'])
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
        n_books = await page.evaluate('BOOKS.length')
        print('默认摊开 OK, enter-tip 已删:', n_tip == 0, '| 封面图:', n_cover, '/', n_books)
        # 每本书一个封面(旧断言写死 2 —— 书库早就有 5 本, 一直假红)
        assert n_tip == 0 and n_cover == n_books, '提示条应删净且每本书的封面都在'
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

        # 一路向右翻到末页(空白衬|封底), next 禁用(书数会变, 按 N 推算而不是写死跨页2)
        n_spreads = await page.evaluate('N')
        while True:
            cur = await page.evaluate('cur')
            if cur >= n_spreads - 1:
                break
            await click_side('right')
        cur = await page.evaluate('cur')
        assert cur == n_spreads - 1, '应停在末页 %s, 实际 %s' % (n_spreads - 1, cur)
        next_off = await page.evaluate("document.getElementById('next').classList.contains('off')")
        assert next_off, '封底 next 应禁用'
        await page.screenshot(path='/tmp/flip_p2_end.png')
        print('末页(封底) OK, 共 %s 页, next 禁用:' % n_spreads, next_off)

        # prev 逐页翻回跨页1
        while True:
            cur = await page.evaluate('cur')
            if cur <= 1:
                break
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

        # 书页面:加载层(#loading)加载完直接移除, 之后 #shelf 回书库键才可见
        # (旧断言看 fsbBack/fsbFade 的名字与 opacity, 2026-11 起两处都已改, 书页 8MB 给足等待)
        await page.wait_for_selector('#loading', state='detached', timeout=90000)
        await page.wait_for_timeout(1200)
        shelf_ok = await page.evaluate(
            "(()=>{const s=document.getElementById('shelf');"
            " return !!s && !s.hidden && s.getBoundingClientRect().width > 0})()")
        print('书页面加载完成, 书库返回键可见:', shelf_ok)
        assert shelf_ok, '书库返回键应可见'
        await page.screenshot(path='/tmp/flip_in_book.png', timeout=90000)  # 书页字体走 CDN, 无网时要久等
        await page.click('#shelf')
        await page.wait_for_url('**/index.html', timeout=15000)
        print('返回书房 OK:', unquote(page.url))
        assert 'index.html' in page.url

        await b.close()
        print('\n全部通过')

asyncio.run(main())
