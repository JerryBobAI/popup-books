# -*- coding: utf-8 -*-
"""目录册声音自检:把页面里的 WebAudio 换成 OfflineAudioContext 离线渲染,
量翻页声与图书馆底噪的实际电平(不需要声卡,CI/无头也能跑)。"""
import asyncio, math, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = (ROOT / 'index.html').as_uri()

# 页面里 SFX.init() 变成建一个 3 秒离线上下文,startRendering() 就能拿到样本
PROBE = r"""
window.AudioContext = class extends OfflineAudioContext {
  constructor() { super(1, 44100 * 3, 44100); }
};
"""
MEASURE = r"""
(async () => {
  SFX.init();
  SFX.rustle(1);
  const d = (await SFX.ctx.startRendering()).getChannelData(0);
  const rms = (a, b) => { let s = 0, n = 0;
    for (let i = Math.floor(a * 44100); i < Math.floor(b * 44100) && i < d.length; i++) { s += d[i] * d[i]; n++; }
    return Math.sqrt(s / Math.max(1, n)); };
  let peak = 0;
  for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
  return { flip: rms(0.0, 0.6), bed: rms(1.5, 2.5), peak };
})()
"""
MUTED = r"""
(async () => {
  SFX.init();
  SFX.setMuted(true);
  SFX.rustle(1);
  const d = (await SFX.ctx.startRendering()).getChannelData(0);
  let peak = 0;
  for (let i = 44100; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
  return { peak: peak, muted: SFX.muted };
})()
"""

def db(x):
    return 20 * math.log10(max(x, 1e-9))

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs = []

        page = await b.new_page(viewport={'width': 1440, 'height': 900})
        page.on('pageerror', lambda e: errs.append(str(e)))
        page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await page.add_init_script(PROBE)
        await page.goto(INDEX)
        await page.wait_for_timeout(600)
        r = await page.evaluate(MEASURE)
        drop = db(r['peak']) - db(r['bed'])
        print('翻页段(0-0.6s) RMS %.1f dBFS' % db(r['flip']))
        print('底噪段(1.5-2.5s) RMS %.1f dBFS' % db(r['bed']))
        print('峰值 %.2f (%.1f dBFS)' % (r['peak'], db(r['peak'])))
        print('底噪在翻页峰值之下 %.1f dB' % drop)
        assert r['peak'] < 0.95, '有削波风险: %s' % r['peak']
        assert 12 < drop < 34, '底噪与翻页的层级不对: %.1f dB' % drop

        # 静音开关:一次渲染只能用一次上下文,重开页面再测
        page2 = await b.new_page(viewport={'width': 1440, 'height': 900})
        page2.on('pageerror', lambda e: errs.append(str(e)))
        await page2.add_init_script(PROBE)
        await page2.goto(INDEX)
        await page2.wait_for_timeout(400)
        m = await page2.evaluate(MUTED)
        print('静音后峰值 %.5f (muted=%s)' % (m['peak'], m['muted']))
        assert m['muted'] is True and m['peak'] < 0.01, '静音未生效: %s' % m
        assert not errs, errs

        await b.close()
        print('\n声音自检通过')

asyncio.run(main())
