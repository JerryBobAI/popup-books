# -*- coding: utf-8 -*-
"""生成 <repo>/index.html —— 翻页式藏书目录册(纯 CSS,无 WebGL)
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

# 固定顺序的老书放这里；新书自动按完成时间追加在后面，不用改脚本
ORDER = ['坐井观天', '日月潭的一天']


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
        if len(htmls) != 1:
            continue
        h = htmls[0]
        n = page_count(d)
        out.append({
            'title': h.stem,
            'sub': '一本会站起来的纸艺立体书 · %s 个跨页' % (n or 5),
            'file': '%s/%s' % (d.name, h.name),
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
            mfc.ensure(b['title'], str(art), str(shot if shot.exists() else art), str(cov))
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
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>立体书房 · 藏书目录</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  /* --pw 对齐小书: 小书书宽 2.0 世界单位 vs 视野宽 2.005 = 横向占屏 ~100%(实测 cam.dist=2.053 fov=32) */
  :root { --pw: min(32vw, 52vh, 470px); --tilt: 49.27deg; --yaw: 0deg; }
  html, body { height: 100%; overflow: hidden; }
  body {
    background: radial-gradient(120% 90% at 50% 30%, #2a1e13 0%, #1a120b 58%, #120d08 100%);
    font-family: "Songti SC", "STSong", "SimSun", serif;
    display: flex; align-items: center; justify-content: center;
    user-select: none; -webkit-user-select: none;
    /* 触屏拖拽视角必需: 否则纵向拖被浏览器当滚动接管, pointer 流被 cancel(横向无滚动空间幸存) */
    touch-action: none; overscroll-behavior: none;
  }
  /* 顶部题签 */
  #head {
    position: fixed; top: 30px; left: 0; right: 0; text-align: center;
    pointer-events: none;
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
       CSS 侧同理 P = 1.58 × 书宽(2·pw) = 3.16·pw */
    perspective: calc(var(--pw) * 3.16);
    filter: drop-shadow(0 34px 44px rgba(0,0,0,.55));
    transform: translateY(1.5vh);
    transition: transform .18s ease-out;
  }
  /* 姿态层: 拖拽 lerp 每帧驱动, 绝不能带 transition(否则每帧变化被 .85s 平滑吞掉=糊+滞后) */
  #pose {
    transform-style: preserve-3d;
    /* 相机 orbit 的 CSS 等价变换(2026-11-06 矩阵推导 + three.js 真值对数):
       书平躺桌面 → 绕相机横移等价于「书在自身平面内转 az,再把整个平面按极角 pol 后仰」,
       即 M_css = R_x(pol)·R_z(az)。CSS 从左到右=外层到内层,故 rotateX 在最左。
       实测校验(az=31.5°, pol=.86): 如此顶边倾角 18.61°,与 three.js 相机投影 18.62° 逐位吻合;
       用 rotateY 会得 25.0°(多 6.4°),且 rotateX 需写 pol(49.27°)、不是 90-pol(41°)。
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
  .face {
    position: absolute; inset: 0; overflow: hidden;
    backface-visibility: hidden; -webkit-backface-visibility: hidden;
    border-radius: 6px 14px 14px 6px;
    box-shadow: inset 0 0 0 1px rgba(60,42,24,.25);
  }
  .face.back {
    transform: rotateY(180deg);
    background:
      repeating-linear-gradient(0deg, rgba(120,100,70,.05) 0 1px, transparent 1px 4px),
      linear-gradient(90deg, #e9dfc6, #e2d6b8 60%, #d9cba8);
    border-radius: 14px 6px 6px 14px;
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
  /* 封面扫光(同小书引擎 sheen: 每 5s 斜向扫过一遍, AdditiveBlending≈screen) */
  .book-cover::after {
    content: ""; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(112deg, transparent 43%, rgba(255,255,255,.3) 50%, transparent 57%);
    background-size: 250% 100%;
    mix-blend-mode: screen;
    animation: coverSheen 5s linear infinite;
  }
  @keyframes coverSheen {
    0%   { background-position: 165% 0; }
    100% { background-position: -65% 0; }
  }
  @media (prefers-reduced-motion: reduce) { .book-cover::after { animation: none; opacity: 0; } }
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
  /* 进出书转场 = 纯淡入淡出:大书渐暗(#fade),书页面黑场渐显(#fsbFade);返回反之 */
  #fade { position: fixed; inset: 0; background: #120d08; opacity: 0; pointer-events: none; z-index: 190; transition: opacity .45s ease; }
  #fade.on { opacity: 1; }
  #seal {
    position: fixed; right: 24px; bottom: 20px; font-size: 11px; letter-spacing: 3px;
    color: #6e5c44; pointer-events: none; font-family: "PingFang SC", sans-serif;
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
<div id="stage"><div id="pose"><div id="book"></div></div></div>
<div class="navbar">
  <button class="nav" id="prev">‹</button>
  <div id="dots"></div>
  <button class="nav" id="next">›</button>
  <button class="nav" id="mute" aria-label="静音" aria-pressed="false">
    <svg id="ico-snd" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
    <svg id="ico-mute" viewBox="0 0 24 24" aria-hidden="true" hidden><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
  </button>
</div>
<div id="fade"></div>
<div id="seal">藏书 · 立体书室</div>
<div id="bootFade"></div>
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
  cur = n;
  render(keep);
  setTimeout(function () {
    moving.classList.remove('turning');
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
    // rotateX 角 = 极角 pol 本身(小书 pol=.86rad=49.27°),不是 90-pol
    pose.style.setProperty('--tilt', (polC * 57.2958).toFixed(3) + 'deg');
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
    if (right) { if (cur >= 1 && cur <= N - 2) bi = cur; }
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

// 开场黑场渐显(与书页面进出场的暗转衔接)
var bootFade = document.getElementById('bootFade');
function bootHide() { bootFade.style.opacity = '0'; }
if (document.readyState === 'complete') bootHide();
else { addEventListener('load', bootHide); setTimeout(bootHide, 2500); }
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
assert page.count('<script>') == page.count('</script>'), 'script 标签不配对!'
open(OUT, 'w', encoding='utf-8').write(page)
print('生成 %s  %.0f KB' % (OUT, len(page) / 1024))
