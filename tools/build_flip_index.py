# -*- coding: utf-8 -*-
"""生成 <repo>/index.html —— 翻页式藏书目录册
书本/翻页是纯 CSS; 书桌层(木纹桌面/茶杯/纸星星/铅笔/丝带/灯光/阴影)由页面底部的
three.js 画布渲染——直接复用 popup-studio 引擎 engine.js 的同一份 deskTex()/deskProps()
配方, 保证与小书本页面逐像素同源(2026-11-07 用户裁决「跟小书本一样」)。
封面图:从两本书网页版截取的合书封面(裁掉上下 UI 条),存于 tools/covers/
路径全部相对本文件推导,仓库搬家不用改代码。
"""
import base64
import pathlib
import re
import sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
CV = ROOT / 'tools' / 'covers'
OUT = str(ROOT / 'index.html')
# 引擎同款 three.js 运行时(与 popup-studio build.py 用的是同一个文件)
THREE_JS = pathlib.Path.home() / '.popup-studio' / 'node_modules' / 'three' / 'build' / 'three.min.js'

# 固定顺序的老书放这里；新书自动按完成时间追加在后面，不用改脚本。
# 2026-11-06 起 ORDER 补全全部在架书（发布序）——mtime 排序会因 rebuild 刷乱
# 顺序（三本老书一起 rebuild 后新书区顺序反转过一次），不再依赖。
ORDER = ['坐井观天', '日月潭的一天', '达芬奇的手稿', '望庐山瀑布', '日月潭的一天·旋转木马', '纸船和风筝']


def page_count(d):
    """跨页数：src/story.js 里 ART 的 N() { 条目"""
    p = d / 'src' / 'story.js'
    if not p.exists():
        return None
    s = p.read_text(encoding='utf-8')
    m = re.search(r'const ART = \{(.*?)\n  \};', s, re.S)
    if not m:
        return None
    return len(re.findall(r'^\s{4}\d+\(\)\s*\{', m.group(1), re.M)) or None


def discover():
    """扫一遍仓库：每个书目录根下的唯一 html 就是这本书的网页版"""
    out = []
    for d in sorted(ROOT.iterdir()):
        if not d.is_dir() or d.name.startswith('.') or d.name in ('tools', 'node_modules'):
            continue
        htmls = [p for p in d.glob('*.html') if p.stem != 'index']
        dist = d / 'dist'
        if not htmls and dist.is_dir():
            # 引擎版书(旋转木马等):发布件在 dist/,书房上架离线版(排除渲染用 film、走 CDN 的 carousel 与 build/dev 中间件)
            htmls = [p for p in dist.glob('*.html') if p.stem not in ('film', 'carousel', 'book', 'dev')]
        if len(htmls) != 1:
            continue
        h = htmls[0]
        n = page_count(d)
        # 旋转木马版按书名判定; 不能按"html 在 dist"判定(引擎版新书 dist 上架会被误标成旋转木马)
        car = '旋转木马' in h.stem
        out.append({
            'title': h.stem.replace('_', '·'),
            'sub': '旋转木马立体书 · 绕着书脊转一圈' if car else '一本会站起来的纸艺立体书 · %s 个跨页' % (n or 5),
            'file': str(h.relative_to(ROOT)),
            'dir': d,
            'mtime': h.stat().st_mtime,
        })
    out.sort(key=lambda b: (
        0, ORDER.index(b['title']), 0) if b['title'] in ORDER else (
        1, b['mtime'], b['title']))
    return out


BOOKS = discover()

# 新书没封面就按老版式合成一张（圆心主画取 assets_cut/C1_封面.png）
sys.path.insert(0, str(ROOT / 'tools'))
import make_flat_covers as mfc
for b in BOOKS:
    cov = CV / ('cover_flat_%s.jpg' % b['title'])
    if not cov.exists():
        art = b['dir'] / 'assets_cut' / 'C1_封面.png'
        if not art.exists():
            art = b['dir'] / 'assets' / 'cover.png'
        shot = CV / ('cover_shot_%s.png' % b['title'])
        if art.exists():
            car = '旋转木马' in b['sub']
            mfc.ensure(b['title'], str(art), str(shot if shot.exists() else art), str(cov),
                       sub=b['sub'], tip='·  转 一 圈  ·' if car else '·  翻 开 它  ·')
        else:
            sys.exit('缺封面且找不到主画：%s' % b['title'])
    b['img'] = str(cov)

# 平面合成封面(900x1200)缩到 720x960 转 base64
import io
from PIL import Image

encoded = []
for b in BOOKS:
    im = Image.open(b['img'])
    w, h = im.size
    im = im.resize((720, 960), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=84)
    encoded.append(base64.b64encode(buf.getvalue()).decode())
    print('封面 %s: %dx%d -> %.0f KB(base64)' % (b['title'], 720, 960, len(encoded[-1]) / 1024))

COVERS_JS = '[' + ','.join("'data:image/jpeg;base64,%s'" % e for e in encoded) + ']'

PAGE = r'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/lxgw-wenkai-webfont@1.7.0/lxgwwenkai-regular.css">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>立体书房 · 藏书目录</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  /* --pw 对齐小书: 小书书宽 2.0 世界单位 vs 视野宽 2.005 = 横向占屏 ~100%(实测 cam.dist=2.053 fov=32) */
  :root { --pw: min(32vw, 52vh, 470px); --tilt: 40.73deg; --yaw: 0deg; }
  html, body { height: 100%; overflow: hidden; }
  body {
    background: radial-gradient(120% 90% at 50% 30%, #2a1e13 0%, #1a120b 58%, #120d08 100%);
    font-family: "LXGW WenKai", "Songti SC", "STSong", "SimSun", serif;
    display: flex; align-items: center; justify-content: center;
    user-select: none; -webkit-user-select: none;
    /* 触屏拖拽视角必需: 否则纵向拖被浏览器当滚动接管, pointer 流被 cancel(横向无滚动空间幸存) */
    touch-action: none; overscroll-behavior: none;
  }
  /* 顶部题签 */
  #head {
    position: fixed; top: 30px; left: 0; right: 0; text-align: center;
    pointer-events: none;
    /* 全屏桌面层(#desk3d 画布 / #vig 暗角)加入后,iPad WebKit 的合成序会把无 z-index 的 fixed 层压在
       #stage(filter/3D 合成上下文)之下 → 标题消失;显式 z-index 拉到场景之上 */
    z-index: 5;
  }
  #head b {
    display: block; font-size: 26px; letter-spacing: 12px; text-indent: 12px;
    color: #e2d3b4; font-weight: 700; text-shadow: 0 2px 12px rgba(0,0,0,.6);
  }
  #head small {
    display: block; margin-top: 8px; font-size: 12px; letter-spacing: 4px;
    color: #8f7c5e; font-family: "PingFang SC", sans-serif;
  }
  /* ===== 册子(双页摊开 + 立体姿态,同书本视角: az=0 正前 · pol .86 ≈ 俯视41° · 长焦) ===== */
  #stage {
    /* 透视强度对齐小书: 小书展开态 roundtrip dist=3.159 / 书宽 2.0 = 1.58;
       CSS 侧同理 P = 1.58 × 书宽(2·pw) = 3.16·pw。
       书本投影不在这里画: 桌面画布用引擎台灯给隐形代理体投真阴影, 伪 drop-shadow 已删 */
    position: relative; z-index: 2;
    perspective: calc(var(--pw) * 3.16);
    transform: translateY(1.5vh);
    transition: transform .18s ease-out;
  }
  /* 姿态层: 拖拽 lerp 每帧驱动, 绝不能带 transition(否则每帧变化被 .85s 平滑吞掉=糊+滞后) */
  #pose {
    transform-style: preserve-3d;
    /* 相机 orbit 的 CSS 等价变换(2026-11-06 矩阵推导 + three.js 真值对数):
       书平躺桌面 → 绕相机横移等价于「书在自身平面内转 az,再把整个平面按极角 pol 后仰」,
       即 M_css = R_x(pol)·R_z(az)。CSS 从左到右=外层到内层,故 rotateX 在最左。
       实测校验(az=31.5°): 顶边倾角与 three.js 投影吻合,rotateY 会多 6.4°。
       ⚠ rotateX 必须写「俯角 90°−pol=40.73°」——2026-11-07 用户实拍对比证伪旧结论
       (旧写法 pol=49.27° 比小书陡 8.5°,俯视感过强;极角≠俯角,极角从竖直轴量起)。
       书的几何中心恒在 stage 中心不动;书缝会横扫(az31.5 时 579→906),
       小书同样如此(884→498),这正是「书不动、视角绕着转」的正确投影。 */
    transform: rotateX(var(--tilt)) rotateZ(var(--yaw));
  }
  #book {
    width: calc(var(--pw) * 2); height: calc(var(--pw) * 4 / 3);
    position: relative; perspective: 1400px;
    transform-style: preserve-3d;
    transition: transform .85s cubic-bezier(.42,.05,.3,1);
    cursor: pointer;
  }
  #book.closed { transform: translateX(calc(var(--pw) * -.5)); }
  .page {
    position: absolute; top: 0; bottom: 0; left: 50%; width: 50%;
    transform-origin: left center;
    transform-style: preserve-3d;
    transition: transform .85s cubic-bezier(.42,.05,.3,1);
  }
  .page.flipped { transform: rotateY(-180deg); }
  .page.turning { z-index: 30 !important; }
  /* 翻动中的纸近乎侧对视线，.face 那圈 1px 内描边会被抗锯齿糊成点阵虚线 → 这 0.85s 内不画 */
  .page.turning .face { box-shadow: none; }
  .face {
    position: absolute; inset: 0; overflow: hidden;
    backface-visibility: hidden; -webkit-backface-visibility: hidden;
    /* 页角只能切很浅(小书本的页角基本是方的): 外角切 14px 时纸页底边是弧的,
       而下面那条页缘带是直的, 两者之间会裂开一道楔形缝(2026-11-07 用户截图) */
    border-radius: 2px 3px 3px 2px;
    box-shadow: inset 0 0 0 1px rgba(60,42,24,.25);
  }
  .face.back {
    transform: rotateY(180deg);
    background:
      repeating-linear-gradient(0deg, rgba(120,100,70,.05) 0 1px, transparent 1px 4px),
      linear-gradient(90deg, #e9dfc6, #e2d6b8 60%, #d9cba8);
    border-radius: 3px 2px 2px 3px;
    display: flex; align-items: center; justify-content: center;
  }
  .face.back::after {
    content: ""; position: absolute; right: 0; top: 0; bottom: 0; width: 5%;
    background: linear-gradient(90deg, transparent, rgba(90,64,38,.35));
  }
  /* 扉页/衬页(已翻页背面) */
  .flyleaf { text-align: center; }
  .flyleaf .dia { display: inline-block; width: 9px; height: 9px; border: 1.5px solid rgba(146,116,66,.7); transform: rotate(45deg); }
  .flyleaf p { margin-top: 12px; font-size: calc(var(--pw) * .05); letter-spacing: 6px; text-indent: 6px; color: #6d5a38; }
  /* 装订沟(每页正面左缘) */
  .front .spine-groove {
    position: absolute; left: 0; top: 0; bottom: 0; width: 5.5%;
    background: linear-gradient(90deg, rgba(50,34,18,.4), rgba(50,34,18,.12) 55%, transparent);
    pointer-events: none;
  }
  /* ---- p0 目录册封面 ---- */
  .album-cover {
    background:
      radial-gradient(140% 110% at 20% 8%, rgba(255,252,240,.5), transparent 46%),
      repeating-linear-gradient(45deg, rgba(140,118,80,.06) 0 2px, transparent 2px 5px),
      linear-gradient(160deg, #e7dcbf, #ddcfae 55%, #d2c29c);
    display: flex; align-items: center; justify-content: center;
  }
  .album-frame {
    position: absolute; inset: 5.5%;
    border: 2px solid rgba(146,116,66,.75);
    outline: 1px solid rgba(146,116,66,.4);
    outline-offset: 5px;
    border-radius: 4px;
    display: flex; flex-direction: column; align-items: center; justify-content: space-between;
    padding: 9% 6%;
  }
  .album-frame .corner {
    position: absolute; width: 14px; height: 14px;
    border: 2px solid rgba(146,116,66,.75);
    transform: rotate(45deg);
  }
  .album-frame .c1 { top: -8px; left: -8px; } .album-frame .c2 { top: -8px; right: -8px; }
  .album-frame .c3 { bottom: -8px; left: -8px; } .album-frame .c4 { bottom: -8px; right: -8px; }
  .album-top { text-align: center; color: #6d5a38; }
  .album-top small { font-size: 13px; letter-spacing: 6px; display: block; }
  .album-top .rule { width: 54%; height: 1px; background: rgba(146,116,66,.6); margin: 12px auto 0; }
  .album-title {
    font-size: calc(var(--pw) * .17); letter-spacing: calc(var(--pw) * .045);
    text-indent: calc(var(--pw) * .045); line-height: 1.25;
    color: #4a3a20; font-weight: 700; text-align: center;
    text-shadow: 0 1px 0 rgba(255,250,235,.6);
  }
  .album-title em {
    display: block; font-style: normal; font-size: calc(var(--pw) * .042);
    letter-spacing: calc(var(--pw) * .02); margin-top: calc(var(--pw) * .05);
    color: #7c6640;
  }
  .album-bottom { text-align: center; color: #6d5a38; }
  .album-bottom .dia { display: inline-block; width: 11px; height: 11px; border: 2px solid rgba(146,116,66,.75); transform: rotate(45deg); }
  .album-bottom .count { font-size: 12px; letter-spacing: 4px; margin-top: 8px; color: #8a744c; }
  /* ---- 书封面页 ---- */
  /* 这里不能写 position: relative——会盖掉 .face 的 absolute/inset:0，
     让正反两面退化成块级流上下串行排出「一页压一页」的鬼影。
     扫光 ::after 的包含块本来就是 .face（absolute），不需要这条。 */
  .book-cover { background: #241a10; cursor: pointer; }
  .book-cover img {
    width: 100%; height: 100%; object-fit: cover; display: block;
  }
  /* 封面不做悬停放大——书本页（引擎版）也没有这个效果，两处保持一致 */
  /* 封面扫光(照抄小书引擎 sheen: 每 5s 一轮, 横穿 2.78s + 消失呼吸 2.22s,
     AdditiveBlending≈screen)。引擎行为: leaves[0].theta < .05 才显示 → 扫光只属于
     合着的封面态(cur=0 书库总封面), 翻开态完全没有(2026-11-07 用户裁决「直接照抄小书本」,
     覆盖旧「一道光骑缝横跨双页」定案)。载体是 #pose 直属的单个 .sheen; translateZ(2px)
     抬到页面上方参与 3D 深度排序(preserve-3d 下被 3D 翻转的 face 上无 transform 的
     平面会被深度排序吞掉,实测 back face 不渲染) */
  #pose > .sheen {
    position: absolute; pointer-events: none; z-index: 50;
    /* 盒子=封面(album-cover 在书盒左半): 光带只扫封面,不扫到桌面空白(小书同样只扫封面) */
    left: calc(50% - var(--pw) * .5); top: 50%;
    width: var(--pw); height: calc(var(--pw) * 4 / 3);
    margin-top: calc(var(--pw) * -2 / 3);
    transform: translateZ(2px);
    /* 参数照抄引擎 sheen 贴图: 暖黄 255,240,200 峰值 .6, 带宽 ~23% 页宽 */
    background: linear-gradient(112deg, transparent 46%, rgba(255,240,200,.6) 50%, transparent 54%);
    background-size: 250% 100%;
    mix-blend-mode: screen;
    /* duration 7.5s 补偿端点放大(位移 2.25pw): 速度 2.25/4.17 = 0.54pw/s 与引擎观感一致 */
    animation: coverSheen 7.5s linear infinite;
  }
  /* 翻开态与翻页过程中一律没有扫光：引擎条件是 leaves[0].theta < .05,
     即只有合着的封面才扫光。点击翻页瞬间 cur 变 >0 → #pose.open，
     光带当场消失（2026-11-07 用户裁决「翻页后就不应该有扫光了」）。 */
  #pose.open > .sheen, #pose.flipping > .sheen { visibility: hidden; }
  @keyframes coverSheen {
    /* 引擎真值: offset .9→-.9 + ClampToEdge → 光带横穿(左→右) + 消失呼吸,
       不是匀速循环(旧版全程位移,横穿占比过高,显得太快 — 2026-11-07 用户实测对比)。
       端点 125%/-25% 而非 100%/0%: 光带 22° 斜穿盒,带端在盒顶/底缘的水平位置比带中心
       偏出 盒高×tan22°≈0.32pw,端点须再送出 0.375pw 才完全出画面(静态 pin 实验证实) */
    0%, 22.2%   { background-position: 125% 0; }
    77.8%, 100% { background-position: -25% 0; }
  }
  @media (prefers-reduced-motion: reduce) { #pose > .sheen { animation: none; opacity: 0; } }
  /* ===== 书桌层: 3D 画布(引擎同源) =====
     2026-11-07 用户裁决「桌面纹理/茶杯视角/道具跟小书本完全一样」:
     桌面不再用 CSS 渐变近似, 由页面底部 #desk3d 画布直接渲染 popup-studio 引擎
     engine.js 的 deskTex()/deskProps()/台灯/相机(同一份配方), CSS 大书本叠在画布之上。
     这里只留画布定位、引擎 GRADE 暗角的 CSS 近似, 以及书本厚度。 */
  #desk3d {
    position: fixed; inset: 0; width: 100%; height: 100%; display: block;
    z-index: 0; pointer-events: none;
  }
  /* 引擎后处理 GRADE: vig .42 / smoothstep(.28,.9) 的屏幕暗角, 用 CSS 近似 */
  #vig {
    position: fixed; inset: 0; z-index: 1; pointer-events: none;
    background: radial-gradient(122% 116% at 50% 50%, rgba(0,0,0,0) 27%, rgba(0,0,0,.10) 62%, rgba(0,0,0,.24) 100%);
  }
  /* ===== 书本厚度(对齐小书引擎的纸页堆叠) =====
     引擎世界单位: 书宽 1.0; 上封面边 .012 + 纸页 .060 + 底封板 .012 → 总厚 .084。
     ⚠ 这里只做 CSS 平面能正确表达的部分——底缘共面窄带。
       底缘带与书面共面, 自带 cos(tilt) 压缩, 方向和比例都对;
       侧缘一律不做立体面: 绕页缘 rotateY/rotateX 立起来的片子在双层 perspective
       (#stage 3.16pw + #book 1400px)下会被放大 ~2× 并绕 left/top 原点甩出书外——
       就是 2026-11-07 截图里右上/右下那两片白片。真实侧缘在这个俯角下只有 3-4px,
       不做反而干净(小书实拍同样几乎看不到侧边)。 */
  .bk-block {
    position: absolute; top: 0; bottom: 0; width: 50%;
    pointer-events: none;
    /* 翻页时纸叠本身不动, 厚度必须全程都在(2026-11-07 用户: 「翻页过程中书本厚度没了」)。
       只有左半块例外: 它只在摊开态存在, 出现要等左页落定, 否则会浮在还没纸的空书位上;
       消失则立刻(合上时左页一抬走, 那一叠就不在了)。 */
    transition: opacity .2s ease .6s;
  }
  .blk-r { left: 50%; }   /* 合上时摊开的书就剩右半, 书页块始终在 */
  .blk-l { left: 0; }
  #book.closed .blk-l { opacity: 0; transition: opacity .2s ease 0s; }
  .bk-block i { position: absolute; display: block; }
  /* 前缘(朝读者): 书口纸页堆叠。深色底封板 + 浅色封面板 + 中间横向细线纸页纹。
     高度按实际张数分: --fr-l / --fr-r 是左右两叠占整本书厚度的比例(render() 每翻一页更新,
     翻页动画期间同步过渡), 所以左叠随翻阅变厚、右叠变薄; 最低留 .22 = 两块封板本身的厚度。 */
  .edge-f {
    left: 0; top: 100%; width: 100%;
    height: calc(var(--pw) * .032 * var(--fr, 1));
    transition: height .85s cubic-bezier(.42,.05,.3,1);
    background:
      linear-gradient(180deg, #bca77e, #a58e66) bottom / 100% 16% no-repeat,
      linear-gradient(180deg, #d8c8a3, #c6b48d) top / 100% 16% no-repeat,
      repeating-linear-gradient(180deg, #f6edd8 0 1.6px, #eadfc2 1.6px 2.6px, #dbceac 2.6px 3.6px);
  }
  /* 只有书的外角是圆的, 书缝那端必须保持方角 */
  .blk-l .edge-f { border-bottom-left-radius: 3px; --fr: var(--fr-l, 1); }
  .blk-r .edge-f { border-bottom-right-radius: 3px; --fr: var(--fr-r, 1); }
  /* ---- 封底 ---- */
  .album-back-face {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px;
    color: #7c6640;
  }
  .album-back-face .dia { width: 10px; height: 10px; border: 1.5px solid rgba(146,116,66,.8); transform: rotate(45deg); }
  .album-back-face p { font-size: calc(var(--pw) * .05); letter-spacing: 8px; text-indent: 8px; color: #5d4b2c; }
  .album-back-face small { font-size: 12px; letter-spacing: 3px; color: #8a744c; font-family: "PingFang SC", sans-serif; }
  /* ===== 翻页箭头(底部页点两侧,同书页面 .nav flex 布局 gap 12px) ===== */
  .navbar {
    position: fixed; bottom: 15px; left: 50%; transform: translateX(-50%);
    display: flex; align-items: center; gap: 12px; z-index: 50;
  }
  .nav {
    width: 40px; height: 40px; border-radius: 10px;
    background: rgba(18, 12, 7, .55); border: 1px solid rgba(232,217,189,.22);
    color: #e2d3b4; font-size: 19px; line-height: 38px; text-align: center;
    cursor: pointer; transition: background .2s, opacity .3s;
    font-family: sans-serif;
  }
  .nav:hover { background: rgba(40, 28, 16, .75); }
  .nav.off { opacity: 0; pointer-events: none; }
  /* 声音开关(同书页面 #mute 的图形,配色随册子) */
  #mute { display: flex; align-items: center; justify-content: center; }
  #mute svg { width: 18px; height: 18px; display: block; }
  /* hidden 属性在 SVG 上不触发 UA 样式,且会被上一条 display:block 盖掉 */
  #mute svg[hidden] { display: none; }
  /* 页点 */
  #dots {
    min-width: 84px; text-align: center; pointer-events: none;
  }
  #dots i {
    display: inline-block; width: 7px; height: 7px; border-radius: 50%;
    background: rgba(232,217,189,.22); margin: 0 7px; transition: background .25s;
  }
  #dots i.on { background: rgba(232,217,189,.75); }
  /* 被琴房(ghibli-ride 书房覆盖层)装进 iframe 时才出现的退出按钮:
     postMessage 通知父页面收起覆盖层。独立打开时 hidden 永远不解除。 */
  #exit-embed {
    position: fixed; top: 14px; right: 14px; z-index: 60;
    padding: 8px 14px; border-radius: 10px;
    background: rgba(18, 12, 7, .55); border: 1px solid rgba(232,217,189,.22);
    color: #e2d3b4; font-size: 13px; letter-spacing: 2px; cursor: pointer;
    transition: background .2s;
    font-family: "LXGW WenKai", "Kaiti SC", "STKaiti", serif;
  }
  #exit-embed:hover { background: rgba(40, 28, 16, .75); }
  #exit-embed[hidden] { display: none; }
  /* 进出书转场 = 纯淡入淡出:大书渐暗(#fade),书页面黑场渐显(#fsbFade);返回反之 */
  #fade { position: fixed; inset: 0; background: #120d08; opacity: 0; pointer-events: none; z-index: 190; transition: opacity .45s ease; }
  #fade.on { opacity: 1; }
  #seal {
    position: fixed; right: 24px; bottom: 20px; font-size: 11px; letter-spacing: 3px;
    color: #6e5c44; pointer-events: none; font-family: "PingFang SC", sans-serif;
    z-index: 5;   /* 同 #head: 全屏桌面后须显式压在 #stage 之上 */
  }
  #bootFade {
    position: fixed; inset: 0; z-index: 300; background: #120d08;
    transition: opacity .6s ease .05s; pointer-events: none;
  }
  @media (max-width: 900px) {
    :root { --pw: min(46vw, 58vh); }
    .navbar { gap: 8px; }
    .nav { width: 36px; height: 36px; font-size: 17px; line-height: 34px; }
    #mute svg { width: 16px; height: 16px; }
    #dots { min-width: 60px; }
    #seal { display: none; }
  }
</style>
</head>
<body>
<div id="head"><b>立体书房</b><small>藏 书 目 录 · 单 击 翻 页 · 双 击 开 书</small></div>
<canvas id="desk3d" aria-hidden="true"></canvas>
<div id="vig" aria-hidden="true"></div>
<div id="stage"><div id="pose"><i class="sheen"></i><div id="book"><div class="bk-block blk-l"><i class="edge-f"></i></div><div class="bk-block blk-r"><i class="edge-f"></i></div></div></div></div>
<div class="navbar">
  <button class="nav" id="prev">‹</button>
  <div id="dots"></div>
  <button class="nav" id="next">›</button>
  <button class="nav" id="mute" aria-label="静音" aria-pressed="false">
    <svg id="ico-snd" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
    <svg id="ico-mute" viewBox="0 0 24 24" aria-hidden="true" hidden><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
  </button>
</div>
<button id="exit-embed" type="button" hidden>✕ 回到琴房</button>
<div id="fade"></div>
<div id="seal">藏书 · 立体书室</div>
<div id="bootFade"></div>
<script>__THREE__</script>
<script>
'use strict';
const BOOKS = __BOOKS__;
const COVERS = __COVERS__;
// 纸数：纸0(目录封面|书0) + 成对的中间纸(正=书2k-1,背=书2k) + 末纸(封底)
// 旧写法 BOOKS.length+1 只对两本书成立；三本时会多出一页且第 3 本在正反两面重复出现
const N = Math.max(2, 2 + Math.floor(BOOKS.length / 2));

/* ---------- 声音:WebAudio 实时合成,不加载任何音频文件(离线可用) ----------
   翻页 rustle() 与小书引擎 engine.js 的 rustle() 同一条配方;
   底噪是合成出来的"图书馆":远处空调低频 + 极轻空气嘶声 + 偶发远处翻书。
   浏览器自动播放策略:AudioContext 必须在用户手势里创建,故首次手势时 init()。 */
const SFX = (function () {
  var ctx = null, master = null, bus = null, noiseBuf = null;
  var bedTimer = null;
  var muted = false;
  try { muted = localStorage.getItem('fsMuted') === '1'; } catch (e) { }

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { return; }
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = muted ? 0 : .85;
    bus = ctx.createGain();
    bus.connect(master); master.connect(comp); comp.connect(ctx.destination);
    var len = ctx.sampleRate * 2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    startBed();
  }
  function env(g, t, a, peak, dur, rel) {
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur + rel);
  }
  // 一小段滤波噪声(带通扫频 = 摩擦的方向感)
  function noise(o) {
    if (!ctx) return;
    var t = ctx.currentTime + (o.delay || 0);
    var src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    var f = ctx.createBiquadFilter(); f.type = o.type || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1000, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + (o.glide || o.dur || .2));
    f.Q.value = o.q == null ? 1 : o.q;
    var g = ctx.createGain();
    env(g, t, o.a || .003, o.vol == null ? .2 : o.vol, o.dur || .1, o.rel || .05);
    src.connect(f); f.connect(g); g.connect(o.dest || bus);
    src.start(t, Math.random() * 1.5);
    src.stop(t + (o.dur || .1) + (o.rel || .05) + .05);
  }
  // 翻页 = 纸面摩擦(3200→1200Hz 带通扫频) + 尾音纸张回弹(高频短促)
  // k 只改音量:合上的封面更重(1.25),内页 1
  function rustle(k) {
    k = k == null ? 1 : k;
    noise({ type: 'bandpass', f: 3200, f2: 1200, dur: .35, vol: .14 * k, q: .8 });
    noise({ type: 'highpass', f: 5000, dur: .12, vol: .05 * k, delay: .2 });
  }
  // 常驻底噪层:循环噪声 → 滤波 → 固定增益(永不停止,静音走 master)
  function layer(type, f, q, vol, lfo, lfoDepth) {
    var src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    var flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.value = f; flt.Q.value = q;
    var g = ctx.createGain(); g.gain.value = vol;
    src.connect(flt); flt.connect(g); g.connect(bus); src.start();
    if (lfo) {   // 缓慢起伏 = 远处空调/通风的呼吸,避免死板的电流声
      var osc = ctx.createOscillator(); osc.frequency.value = lfo;
      var lg = ctx.createGain(); lg.gain.value = lfoDepth || 60;
      osc.connect(lg); lg.connect(flt.frequency); osc.start();
    }
  }
  function startBed() {
    if (bedTimer || !ctx) return;
    // 电平参照书里 engine 的环境床(增益 .02-.04):压到翻页声之下约 8dB,只作"屋子是活的"那层底
    layer('lowpass', 200, .75, .042, .06, 45);   // 房间低频(通风/远处脚步的底座)
    layer('bandpass', 1500, .5, .005);           // 空气嘶声,几乎听不见但让人"在室内"
    bedTimer = setTimeout(distantPaper, 5000 + Math.random() * 7000);
  }
  // 远处的翻书声:极轻、慢、随机音高,证明书房里不止你一个人
  function distantPaper() {
    bedTimer = null;
    if (!ctx) return;
    var v = .012 + Math.random() * .012;
    noise({ type: 'bandpass', f: 2200 + Math.random() * 1400, f2: 900, dur: .45 + Math.random() * .3, vol: v, q: 1.2 });
    if (Math.random() < .35) noise({ type: 'highpass', f: 5200, dur: .1, vol: v * .4, delay: .12 });
    bedTimer = setTimeout(distantPaper, 11000 + Math.random() * 17000);
  }
  function setMuted(m) {
    muted = m;
    try { localStorage.setItem('fsMuted', m ? '1' : '0'); } catch (e) { }
    if (master) master.gain.setTargetAtTime(m ? 0 : .85, ctx.currentTime, .05);
  }
  return { init: init, rustle: rustle, setMuted: setMuted, get muted() { return muted; }, get ctx() { return ctx; } };
})();

// 首次用户手势解锁音频(pointerdown 覆盖鼠标/触屏,keydown 覆盖键盘翻页)
addEventListener('pointerdown', function () { SFX.init(); }, { capture: true });
addEventListener('keydown', function () { SFX.init(); }, { capture: true });
(function () {
  var mb = document.getElementById('mute');
  function paint() {
    mb.setAttribute('aria-pressed', SFX.muted ? 'true' : 'false');
    mb.setAttribute('aria-label', SFX.muted ? '打开声音' : '静音');
    document.getElementById('ico-snd').toggleAttribute('hidden', SFX.muted);
    document.getElementById('ico-mute').toggleAttribute('hidden', !SFX.muted);
  }
  mb.addEventListener('click', function () { SFX.init(); SFX.setMuted(!SFX.muted); paint(); });
  paint();
})();

function coverFace(cls, bi) {
  const b = BOOKS[bi];
  const el = document.createElement('div');
  el.className = cls;
  el.innerHTML = '<img src="' + COVERS[bi] + '" alt="' + b.title + '">';
  return el;
}

const book = document.getElementById('book');
const dots = document.getElementById('dots');

// ---- 生成页面 ----
const nodes = [];
for (let i = 0; i < N; i++) {
  const pg = document.createElement('div');
  pg.className = 'page';
  pg.dataset.idx = i;
  let front;
  if (i === 0) {
    // 目录册封面
    front = document.createElement('div');
    front.className = 'face front album-cover';
    front.innerHTML =
      '<div class="album-frame">' +
        '<span class="corner c1"></span><span class="corner c2"></span>' +
        '<span class="corner c3"></span><span class="corner c4"></span>' +
        '<div class="album-top"><small>藏 书 目 录</small><div class="rule"></div></div>' +
        '<div class="album-title">立体<br>书房<em>每本书都会站起来</em></div>' +
        '<div class="album-bottom"><span class="dia"></span></div>' +
      '</div>';
  } else if (i === N - 1) {
    // 封底
    front = document.createElement('div');
    front.className = 'face front';
    front.style.cssText = 'background:linear-gradient(160deg,#e7dcbf,#ddcfae 55%,#d2c29c);display:flex;';
    front.innerHTML =
      '<div class="album-back-face" style="width:100%">' +
        '<span class="dia"></span><p>新书上架中</p>' +
        '<small>翻开下一本,就是一整个会动的世界</small><span class="dia"></span>' +
      '</div>';
  } else {
    // 中间纸正面 = 书 2i-1 封面页（纸0 的正面已被目录封面占用，故下标错开一位）
    front = coverFace('face front book-cover', 2 * i - 1);
  }
  front.insertAdjacentHTML('beforeend', '<div class="spine-groove"></div>');
  let back;
  if (i === N - 1) {
    back = document.createElement('div');
    back.className = 'face back';
  } else if (2 * i < BOOKS.length) {
    // 背面 = 书 2i 封面页(左页)
    back = coverFace('face back book-cover', 2 * i);
  } else {
    back = document.createElement('div');
    back.className = 'face back';
    back.innerHTML = '<div class="flyleaf"><span class="dia"></span></div>';
  }
  pg.appendChild(front);
  pg.appendChild(back);
  book.appendChild(pg);
  nodes.push(pg);
}

// ---- 状态与翻页 ----
// 默认摊开在第一跨页(左=书0,右=书1)。
// 从书本页返回时回到刚才那一跨页：进书时把 cur 写进 sessionStorage（同一 tab
// 跨导航保留），书房加载时读回；新标签/首次打开仍是第 1 跨页。
const savedCur = (function () { try { return parseInt(sessionStorage.getItem('shelfCur'), 10); } catch (e) { return NaN; } })();
let cur = (savedCur >= 0 && savedCur < N) ? savedCur : 1;
let animating = false;

function render(keep) {
  nodes.forEach(function (pg, i) {
    pg.classList.toggle('flipped', i < cur);
    pg.style.zIndex = (i < cur) ? (i + 1) : (N - i);
    // 翻过两页以上的纸与当前左页共面(z 都≈0)，会互相覆盖出「一页压着一页」的鬼影。
    // 只留当前跨页的左(cur-1)/右(cur)两张可见，其余整张收起。
    // keep = 翻页动画期间额外保留的纸：原跨页里被移出可见集的那一张，
    //        不保留的话翻动一开始「另一页」就凭空消失，只剩一张纸在转。
    pg.style.visibility =
      (i === cur || i === cur - 1 || (keep && keep.indexOf(i) >= 0)) ? 'visible' : 'hidden';
  });
  book.classList.toggle('closed', cur === 0);
  // 厚度按实际张数分配: 翻过的纸叠在左, 没翻的叠在右; .22 是两块封板本身的厚度, 剩下按张数分
  const leaves = Math.max(1, N - 1);
  book.style.setProperty('--fr-l', (.22 + .78 * Math.min(cur, leaves) / leaves).toFixed(4));
  book.style.setProperty('--fr-r', (.22 + .78 * Math.max(0, leaves - cur) / leaves).toFixed(4));
  document.getElementById('prev').classList.toggle('off', cur === 0);
  document.getElementById('next').classList.toggle('off', cur === N - 1);
  dots.innerHTML = '';
  for (let i = 0; i < N; i++) {
    const d = document.createElement('i');
    if (i === cur) d.className = 'on';
    dots.appendChild(d);
  }
}

function go(n) {
  n = Math.max(0, Math.min(N - 1, n));
  if (n === cur || animating) return;
  animating = true;
  const moving = (n > cur) ? nodes[cur] : nodes[n];   // 单步翻动的那一页
  // 合上/翻开封面时这张纸更厚更硬,声音给重一点(1.25);内页常规
  SFX.rustle((cur === 0 || n === 0) ? 1.25 : 1);
  // 旧跨页的两张纸在翻页全程都留着:翻动那张会被 turning 抬到最上层盖过去,
  // 另一张(马上要离开可见集的那页)陪到最后一起收,不会翻到一半先消失。
  const keep = [cur - 1, cur].filter(function (i) { return i >= 0 && i < N; });
  moving.classList.add('turning');
  // 扫光只在合着的封面停下时才有, 动画一开就收(纸页厚度不受影响, 全程都在)
  pose.classList.add('flipping');
  cur = n;
  pose.classList.toggle('open', cur > 0);
  render(keep);
  setTimeout(function () {
    moving.classList.remove('turning');
    pose.classList.remove('flipping');
    render();
    animating = false;
  }, 880);
}

document.getElementById('next').addEventListener('click', function () { go(cur + 1); });
document.getElementById('prev').addEventListener('click', function () { go(cur - 1); });
addEventListener('keydown', function (e) {
  if (e.key === 'ArrowRight') go(cur + 1);
  if (e.key === 'ArrowLeft') go(cur - 1);
});
// 触屏滑动
let tx = null;
addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
addEventListener('touchend', function (e) {
  if (tx === null) return;
  const dx = e.changedTouches[0].clientX - tx;
  if (dx < -40) go(cur + 1);
  if (dx > 40) go(cur - 1);
  tx = null;
}, { passive: true });

// ---- 嵌在琴房里(ghibli-ride 的 iframe 覆盖层)时,右上角给一颗「回到琴房」----
// 退出走 postMessage 让父页面收覆盖层:本页不感知宿主是谁,独立打开时行为不变。
if (window.parent !== window) {
  const exitBtn = document.getElementById('exit-embed');
  exitBtn.hidden = false;
  exitBtn.addEventListener('click', function () {
    parent.postMessage('popup-books:exit', '*');
  });
}

// ---- 双击封面 → 纯淡出(黑场) → 进入,书页面黑场渐显 ----
let entered = false;
function enterBook(i) {
  if (entered) return;
  entered = true;
  const b = BOOKS[i];
  // 记住当前跨页，从书里返回时书房恢复到这里
  try { sessionStorage.setItem('shelfCur', cur); } catch (e) {}
  document.getElementById('fade').classList.add('on');
  setTimeout(function () { location.href = encodeURI(b.file); }, 500);
}

// ---- 滚轮/双指缩放册子(同书页面: zoom 钳 .8~1.8, 指数步进 exp(-deltaY*.001)) ----
let viewScale = 1;
const stage = document.getElementById('stage');
function setZoom(s) {
  viewScale = Math.min(1.8, Math.max(.8, s));
  stage.style.transform = 'translateY(1.5vh) scale(' + viewScale + ')';
}
addEventListener('wheel', function (e) {
  if (entered) return;
  e.preventDefault();
  setZoom(viewScale * Math.exp(-e.deltaY * .001));
}, { passive: false });
// 触屏双指捏合
let pinchD = null;
addEventListener('touchmove', function (e) {
  if (entered || e.touches.length !== 2) return;
  const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  if (pinchD !== null) setZoom(viewScale * (d / pinchD));
  pinchD = d;
}, { passive: true });
addEventListener('touchend', function () { pinchD = null; }, { passive: true });

// ---- 拖拽转视角(只横向旋转; 每帧 lerp 惯性跟随 k=1-exp(-dt*6), 松手停在当前视角不回正, 双击书外空白复位) ----
const pose = document.getElementById('pose');
let orb = null, dragged = false;
let yawT = 0, polT = .86, yawC = 0, polC = .86;
addEventListener('pointerdown', function (e) {
  if (entered || e.target.closest('.navbar, #head, #seal')) return;
  orb = { x0: e.clientX, y0: e.clientY, az0: yawT, pol0: polT, id: e.pointerId };
});
addEventListener('pointermove', function (e) {
  if (!orb || e.pointerId !== orb.id || entered) return;
  const dx = e.clientX - orb.x0, dy = e.clientY - orb.y0;
  if (!dragged && Math.hypot(dx, dy) < 5) return;
  dragged = true;
  // 只横向旋转(2026-11-06 用户裁决:左右拖不许带出上下翻)——polT 恒 .86,纵向位移忽略
  yawT = Math.max(-.55, Math.min(.55, orb.az0 - dx * .004));
});
addEventListener('pointerup', function (e) {
  if (!orb || e.pointerId !== orb.id) return;
  orb = null;
  // click 在 pointerup 后同步派发(被 dragged 抑制), 之后恢复单击翻页
  if (dragged) setTimeout(function () { dragged = false; }, 60);
});
// 每帧惯性逼近(同引擎 cam.az += (azT-az)*k)
pose.classList.toggle('open', cur > 0);
let posePrev = performance.now();
(function poseLoop(now) {
  now = now || performance.now();
  const dt = Math.max(.001, (now - posePrev) / 1000);
  posePrev = now;
  const k = 1 - Math.exp(-dt * 6);
  if (Math.abs(yawT - yawC) > .0006 || Math.abs(polT - polC) > .0006) {
    yawC += (yawT - yawC) * k;
    polC += (polT - polC) * k;
    pose.style.setProperty('--yaw', (yawC * 57.2958).toFixed(3) + 'deg');
    // rotateX 角 = 俯角 = π/2 − 极角(小书 pol=.86 → 俯角 40.73°;直接写极角会陡 8.5°,2026-11-07 实拍对比证伪旧推导)
    pose.style.setProperty('--tilt', ((1.5708 - polC) * 57.2958).toFixed(3) + 'deg');
  }
  requestAnimationFrame(poseLoop);
})();
// 双击书外空白复位视角(书页面引擎: orbit 区域双击 azT=0/polT=base; 书上双击=进书, 走 #book 自己的判定)
addEventListener('dblclick', function (e) {
  if (entered || e.target.closest('#book')) return;
  yawT = 0; polT = .86;
});

// ---- 单击册面翻页(左退右进)，双击书封面页进入 ----
let clickTimer = null;
book.addEventListener('click', function (e) {
  if (entered || dragged) return;
  const r = book.getBoundingClientRect();
  const right = (cur === 0) ? true : ((e.clientX - r.left) > r.width / 2);
  if (clickTimer !== null) {          // 260ms 内第二击 = 双击
    clearTimeout(clickTimer);
    clickTimer = null;
    let bi = -1;                       // 双击处对应的 BOOKS 下标
    if (right) { if (cur >= 1 && cur <= N - 2) bi = 2 * cur - 1; }
    else if (cur >= 1) { const L = 2 * (cur - 1); if (L < BOOKS.length) bi = L; }
    if (bi >= 0) enterBook(bi);
    return;
  }
  clickTimer = setTimeout(function () {   // 单击确认 = 翻页
    clickTimer = null;
    go(cur + (right ? 1 : -1));
  }, 260);
});

render();

// 从书里返回时浏览器可能走 bfcache(Safari 很激进):页面恢复进书那一刻的快照,
// #fade 的黑场 class 还盖在上面 → 书房整屏黑住点不了("回不到书库")。
// 返回/恢复时无条件清一次黑场并复位双击锁(普通 reload 本来就是干净状态,清了也无害)
addEventListener('pageshow', function () {
  entered = false;
  document.getElementById('fade').classList.remove('on');
});

// 开场黑场渐显(与书页面进出场的暗转衔接)
var bootFade = document.getElementById('bootFade');
function bootHide() { bootFade.style.opacity = '0'; }
if (document.readyState === 'complete') bootHide();
else { addEventListener('load', bootHide); setTimeout(bootHide, 2500); }

/* ================= 书桌 3D 层 =================
   复用 popup-studio 引擎 engine.js 的同一份配方(deskTex / deskProps / 台灯 / 相机):
   桌面木纹、茶杯、铅笔、纸星星、丝带、浮尘、蒸汽与小书本页面同源——不是 CSS 仿制品。
   CSS 大书本叠在本画布之上; 每帧从 CSS 侧读同一组视角参数(yawC/polC/viewScale),
   两边就是同一台相机的两种投影, 所以桌面的透视和水杯的视角永远跟书一致。
   透视换算(2026-11-07): CSS perspective = 3.16·pw 像素 ⇒ 焦距 f = 3.16·pw 像素、
   世界 1 单位 = pw 像素、相机距离 = 3.16 / viewScale 世界单位。 */
(function () {
  var T = window.THREE, cv = document.getElementById('desk3d');
  if (!T || !cv) return;
  var renderer;
  try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { cv.style.display = 'none'; return; }   // 老设备无 WebGL: 退化成纯色背景, 大书本照常

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;

  var scene = new T.Scene();
  scene.background = new T.Color(0x1E1510);          // 引擎同款底色
  scene.fog = new T.Fog(0x1E1510, 6, 14);            // 桌面远端化进底色, 屏幕四边无硬边
  var camera = new T.PerspectiveCamera(32, 1, .05, 40);

  /* ---- 引擎同款工具 ---- */
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  var grainTile = null;
  function grain(g, w, h, a) {
    if (!grainTile) {
      grainTile = mk(128, 128);
      var t = grainTile.getContext('2d'), d = t.createImageData(128, 128);
      for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      t.putImageData(d, 0, 0);
    }
    g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a;
    g.fillStyle = g.createPattern(grainTile, 'repeat'); g.fillRect(0, 0, w, h); g.restore();
  }
  function tex(canvas) {
    var t = new T.CanvasTexture(canvas); t.encoding = T.sRGBEncoding;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  function radialTex(stops) {
    var c = mk(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(function (p) { gr.addColorStop(p[0], p[1]); });
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }
  function star4(g, x, y, r, col) {
    g.fillStyle = col; g.beginPath();
    for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, rr = i % 2 ? r * .3 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fill();
  }
  function starPts(cx, cy, R, r, n) {
    n = n || 5; var p = [];
    for (var i = 0; i < n * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return p;
  }
  /* 桌面木纹: 引擎 deskTex() 原样(512² 底 #5E3C26, 3px 周期纤维 + 128px 板缝, 3×3 平铺) */
  function deskTex() {
    var c = mk(512, 512), g = c.getContext('2d'); g.fillStyle = '#5E3C26'; g.fillRect(0, 0, 512, 512);
    var r = mulberry32(17);
    for (var y = 0; y < 512; y += 3) { g.fillStyle = 'rgba(' + (r() < .5 ? '40,22,12' : '140,92,56') + ',' + (.05 + r() * .08) + ')'; g.fillRect(0, y + Math.sin(y * .05) * 2, 512, 2); }
    for (var k = 0; k < 4; k++) { g.fillStyle = 'rgba(30,16,8,.28)'; g.fillRect(0, k * 128, 512, 2); }
    return c;
  }

  var softTex = radialTex([[0, 'rgba(255,255,255,1)'], [.4, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]);
  var fx = [];   // 每帧动画(蒸汽/浮尘), 与引擎 steamFx 同构

  /* ---- 台灯/环境光/桌面(engine build() 原样) ---- */
  var lamp = new T.SpotLight(0xFFE2B8, 1.3, 0, .62, .6, 1);
  lamp.position.set(-1.8, 3.9, 2.5); lamp.target.position.set(.15, 0, 0);
  lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048);
  lamp.shadow.bias = -.0005; lamp.shadow.radius = 5;
  lamp.shadow.camera.near = 1; lamp.shadow.camera.far = 9;
  scene.add(lamp, lamp.target, new T.HemisphereLight(0xFFF1DC, 0x4A2E1E, .6));

  var dtx = tex(deskTex()); dtx.wrapS = dtx.wrapT = T.RepeatWrapping; dtx.repeat.set(3, 3);
  var desk = new T.Mesh(new T.PlaneGeometry(14, 14), new T.MeshStandardMaterial({ map: dtx, roughness: .75 }));
  desk.rotation.x = -Math.PI / 2; desk.receiveShadow = true; scene.add(desk);

  /* ---- 桌上道具(engine deskProps() 原样, 只去掉藏书才有的纸鹤) ---- */
  // 茶杯
  var mc = mk(256, 64), mg = mc.getContext('2d');
  mg.fillStyle = '#F4EBDA'; mg.fillRect(0, 0, 256, 64);
  mg.fillStyle = '#E8826A'; mg.fillRect(0, 22, 256, 6);
  for (var x = 8; x < 256; x += 32) star4(mg, x, 44, 6, '#24305E');
  grain(mg, 256, 64, .05);
  var mug = new T.Group();
  var body = new T.Mesh(new T.CylinderGeometry(.085, .075, .16, 32, 1, true), new T.MeshStandardMaterial({ map: tex(mc), roughness: .4, side: T.DoubleSide }));
  var mbot = new T.Mesh(new T.CircleGeometry(.075, 32), new T.MeshStandardMaterial({ color: 0xE8DCC2 }));
  mbot.rotation.x = -Math.PI / 2; mbot.position.y = -.079;
  var tea = new T.Mesh(new T.CircleGeometry(.08, 32), new T.MeshStandardMaterial({ color: 0x8A4A22, roughness: .15 }));
  tea.rotation.x = -Math.PI / 2; tea.position.y = .055;
  var handle = new T.Mesh(new T.TorusGeometry(.04, .011, 10, 20, Math.PI), new T.MeshStandardMaterial({ color: 0xF4EBDA, roughness: .4 }));
  handle.rotation.z = -Math.PI / 2; handle.position.x = .085;
  body.castShadow = handle.castShadow = true;
  mug.add(body, mbot, tea, handle); mug.position.set(1.32, .08, -.28); mug.rotation.y = -.6; scene.add(mug);
  var steam = [];
  for (var i = 0; i < 6; i++) {
    var s = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: 0xFFFFFF, transparent: true, depthWrite: false, opacity: 0 }));
    scene.add(s); steam.push(s);
  }
  fx.push(function (dt, t) {
    steam.forEach(function (s, i) {
      var a = (t * .16 + i / 6) % 1;
      s.position.set(1.32 + Math.sin(a * 5 + i) * .025, .17 + a * .35, -.28 + Math.cos(a * 4 + i) * .015);
      s.scale.setScalar(.05 + a * .12);
      s.material.opacity = Math.sin(a * Math.PI) * .2;
    });
  });
  // 铅笔
  var pencil = new T.Group();
  var shaft = new T.Mesh(new T.CylinderGeometry(.013, .013, .4, 6), new T.MeshStandardMaterial({ color: 0x3E5A9A, roughness: .6 }));
  var wood = new T.Mesh(new T.ConeGeometry(.013, .045, 6), new T.MeshStandardMaterial({ color: 0xE8C8A0 })); wood.position.y = .2225;
  var lead = new T.Mesh(new T.ConeGeometry(.004, .014, 6), new T.MeshStandardMaterial({ color: 0x2A2A2A })); lead.position.y = .238;
  var cap = new T.Mesh(new T.CylinderGeometry(.0135, .0135, .03, 10), new T.MeshStandardMaterial({ color: 0xE2BE6A, metalness: .6, roughness: .3 })); cap.position.y = -.215;
  var eraser = new T.Mesh(new T.CylinderGeometry(.013, .013, .025, 10), new T.MeshStandardMaterial({ color: 0xF0A090 })); eraser.position.y = -.24;
  pencil.add(shaft, wood, lead, cap, eraser);
  pencil.children.forEach(function (m) { m.castShadow = true; });
  pencil.rotation.set(0, .9, Math.PI / 2); pencil.position.set(-1.28, .014, .42); scene.add(pencil);
  // 纸星星
  var shape = new T.Shape();
  starPts(0, 0, .05, .022).forEach(function (p, i) { if (i) shape.lineTo(p[0], p[1]); else shape.moveTo(p[0], p[1]); });
  shape.closePath();
  var sgeo = new T.ExtrudeGeometry(shape, { depth: .01, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 1 });
  [[-1.22, -.42, 0xF6D06E, .3, 1], [-1.4, -.1, 0xEE9F86, 1.2, 1], [1.25, .25, 0x9CCFB8, 2.2, 1], [1.45, -.05, 0xF6D06E, .9, 1], [-1.15, .02, 0xF6D06E, 2.8, .6]].forEach(function (d) {
    var m = new T.Mesh(sgeo, new T.MeshStandardMaterial({ color: d[2], roughness: .7 }));
    m.rotation.set(-Math.PI / 2, 0, d[3]); m.position.set(d[0], .002, d[1]);
    m.scale.setScalar(d[4]); m.castShadow = true; m.receiveShadow = true; scene.add(m);
  });
  // 丝带书签(从书底边探出来, 弯成 S 形)
  var rc = mk(32, 256), rg = rc.getContext('2d');
  rg.fillStyle = '#B8324A'; rg.beginPath();
  rg.moveTo(0, 0); rg.lineTo(32, 0); rg.lineTo(32, 256); rg.lineTo(16, 226); rg.lineTo(0, 256);
  rg.closePath(); rg.fill(); rg.fillStyle = 'rgba(255,255,255,.18)'; rg.fillRect(4, 0, 3, 236);
  var rgeo = new T.PlaneGeometry(.034, .3, 1, 10), rp = rgeo.attributes.position;
  for (var ri = 0; ri < rp.count; ri++) {
    var ry = rp.getY(ri), ru = (ry + .15) / .3;
    rp.setXYZ(ri, rp.getX(ri) + Math.sin(ru * 2.4) * .03, 0, -ry);
  }
  rgeo.computeVertexNormals();
  var ribbon = new T.Mesh(rgeo, new T.MeshStandardMaterial({ map: tex(rc), alphaTest: .5, side: T.DoubleSide, roughness: .5 }));
  ribbon.position.set(.06, .0015, .8); ribbon.receiveShadow = true; scene.add(ribbon);
  // 台灯光里的浮尘
  var N = 70, dpos = new Float32Array(N * 3), seeds = [];
  for (var di = 0; di < N; di++) seeds.push([rnd(-1.3, 1.3), rnd(.1, 1.3), rnd(-.7, .9), rnd(0, 6.28), rnd(.2, .6)]);
  var dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dpos, 3));
  var dust = new T.Points(dg, new T.PointsMaterial({ size: .012, map: softTex, color: 0xFFE6B8, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .45 }));
  scene.add(dust);
  fx.push(function (dt, t) {
    seeds.forEach(function (sd, i) {
      dpos[i * 3] = sd[0] + Math.sin(t * .1 * sd[4] + sd[3]) * .15;
      dpos[i * 3 + 1] = .1 + ((sd[1] + t * .015 * sd[4]) % 1.3);
      dpos[i * 3 + 2] = sd[2] + Math.cos(t * .08 * sd[4] + sd[3]) * .1;
    });
    dg.attributes.position.needsUpdate = true;
  });

  /* ---- 大书本的替身: 只投影不显色(引擎里书本身是实体, 这里书是 CSS 层) ---- */
  var proxy = new T.Mesh(new T.BoxGeometry(1, .06, 4 / 3), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  proxy.castShadow = true; proxy.position.set(.5, .03, 0); scene.add(proxy);

  /* ---- 相机: 每帧对齐 CSS 侧的 yawC / polC / viewScale ---- */
  var openSm = 0, tmpV = new T.Vector3(), bk = document.getElementById('book'), pwPx = 460;
  function resize() {
    var W = window.innerWidth, H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    pwPx = (bk.offsetWidth || 921) / 2;                 // CSS 世界的 1 单位 = pw 像素
    camera.fov = 2 * Math.atan(H / (2 * 3.16 * pwPx)) * 180 / Math.PI;
    camera.updateProjectionMatrix();
  }
  /* 开合进度直接读 #book 的 CSS transform 真值(合上 translateX = -pw/2, 摊开 = 0)。
     指数插值猜的曲线跟 CSS 的 cubic-bezier(.42,.05,.3,1) 不重合, 开合中途
     阴影替身会跑到书的轮廓外, 露一圈硬边的黑框。 */
  function openAmount() {
    var m = getComputedStyle(bk).transform;
    if (!m || m === 'none') return 1;
    var a = m.slice(m.indexOf('(') + 1, -1).split(',');
    var dx = parseFloat(a.length === 16 ? a[12] : a[4]) || 0;
    return clamp(1 + dx / (pwPx * .5), 0, 1);
  }
  function placeCam(dt) {
    openSm = openAmount();
    var tx = lerp(.5, 0, openSm);                       // 合上=书心 .5, 摊开=0 (引擎 cam.tx)
    var d = 3.16 / viewScale;
    var az = yawC, pol = polC;
    var tgt = tmpV.set(tx, .17, .1);                    // 引擎 lookAt 点
    camera.position.set(tgt.x + Math.sin(az) * Math.sin(pol) * d, tgt.y + Math.cos(pol) * d, tgt.z + Math.cos(az) * Math.sin(pol) * d);
    camera.lookAt(tgt);
    camera.updateMatrixWorld();                        // project() 用的是上一帧矩阵, 必须手动刷新
    /* 引擎的相机瞄在书面上方 .17 处 → 书心在画面里略偏下; CSS 书被 translateY(1.5vh) 摆在屏幕中线偏下。
       用 setViewOffset 把两个「书心屏幕位置」对齐, 否则台灯投影会比 CSS 书低一截, 像悬空的 */
    camera.clearViewOffset();
    var v = new T.Vector3(tx, 0, 0).project(camera);
    var sy = (1 - v.y) / 2 * window.innerHeight;
    var want = window.innerHeight * .5 + .015 * window.innerHeight;
    camera.setViewOffset(window.innerWidth, window.innerHeight, 0, sy - want, window.innerWidth, window.innerHeight);
    // 阴影替身跟随开合
    proxy.scale.x = lerp(1, 2, openSm);
    proxy.position.x = lerp(.5, 0, openSm);
  }

  addEventListener('resize', resize);
  resize();

  var prev = performance.now(), t = 0;
  (function loop(now) {
    requestAnimationFrame(loop);
    now = now || performance.now();
    if (document.hidden) { prev = now; return; }
    var dt = Math.min(.05, Math.max(.001, (now - prev) / 1000)); prev = now; t += dt;
    placeCam(dt);
    for (var i = 0; i < fx.length; i++) fx[i](dt, t);
    renderer.render(scene, camera);
  })(prev);

  window.__desk = { scene: scene, camera: camera, renderer: renderer, proxy: proxy, lamp: lamp };  // 调试钩子
})();
</script>
</body>
</html>
'''

# 手工拼 JS 对象字面量(repr 的 Python 单引号键不是合法 JS)
books_js = '[' + ','.join(
    "{title:'%s',sub:'%s',file:'%s'}" % (b['title'], b['sub'], b['file'])
    for b in BOOKS
) + ']'
page = PAGE.replace('__COVERS__', COVERS_JS).replace('__BOOKS__', books_js)
# 书桌 3D 层: 内联引擎同款 three.js 运行时(与 popup-studio build.py 同一个 r128 文件)
three_js = THREE_JS.read_text(encoding='utf-8')
assert '</script' not in three_js.lower(), 'three.min.js 里出现 </script> 片段, 不能直接内联'
page = page.replace('__THREE__', three_js)
assert page.count('<script>') == page.count('</script>'), 'script 标签不配对!'
open(OUT, 'w', encoding='utf-8').write(page)
print('生成 %s  %.0f KB' % (OUT, len(page) / 1024))
