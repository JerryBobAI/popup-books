# -*- coding: utf-8 -*-
"""给每本书顶层 html 注入「‹ 书房」返回按钮 + 开场黑场渐显(幂等,标记 FLIP_SHELF_BACK)

顶层 html = <书目录>/<书名>.html（build.py 输出的 standalone 副本，书目录根）。
**build.py 重建会覆盖它，重建后必须重跑本脚本。**
"""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
# 自动发现：书目录根的 html（dist/ 在下一层，不会命中）
FILES = sorted(str(p) for p in ROOT.glob('*/*.html') if p.parent.name != 'tools')
MARK = 'FLIP_SHELF_BACK'

SNIPPET = '''<div id="fsbBack" title="返回书房" style="position:fixed;left:18px;top:64px;z-index:9998;background:rgba(18,12,7,.62);border:1px solid rgba(232,217,189,.3);color:#e9dcbd;font:600 14px/1 'Songti SC','STSong',serif;letter-spacing:2px;padding:10px 16px 10px 13px;border-radius:999px;cursor:pointer;backdrop-filter:blur(4px);user-select:none">&#8249;&nbsp;&nbsp;书 房</div>
<div id="fsbFade" style="position:fixed;inset:0;z-index:9999;background:#120d08;opacity:1;transition:opacity .7s ease;pointer-events:none"></div>
<script>/* FLIP_SHELF_BACK */
(function () {
  var f = document.getElementById('fsbFade');
  var done = false;
  function hide() { if (done) return; done = true; f.style.opacity = '0'; }
  if (document.readyState === 'complete') hide();
  else { window.addEventListener('load', hide); setTimeout(hide, 4000); }
  document.getElementById('fsbBack').addEventListener('click', function () {
    var f = document.getElementById('fsbFade');
    f.style.transition = 'opacity .45s ease';
    f.style.opacity = '1';
    setTimeout(function () { location.href = '../index.html'; }, 460);
  });
})();
</script>'''

for p in FILES:
    html = open(p, encoding='utf-8').read()
    if MARK in html:
        print('已注入过,跳过:', p)
        continue
    low = html.rindex('</body>')
    html = html[:low] + SNIPPET + '\n' + html[low:]
    open(p, 'w', encoding='utf-8').write(html)
    print('注入 OK:', p, '%.0f MB' % (len(html) / 1048576))
