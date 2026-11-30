# -*- coding: utf-8 -*-
"""合成两本书的平面完整封面(900x1200 3:4):底色+金框+书名+副题+圆窗主画+翻开它"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
import pathlib
CV = pathlib.Path(__file__).resolve().parent / 'covers'
CV.mkdir(exist_ok=True)

JOBS = [
    ('坐井观天', str(CV / 'cover_clean_坐井观天.png'),
     str(CV / 'cover_坐井观天.jpg'), str(CV / 'cover_flat_坐井观天.jpg'), 0.72),
    ('日月潭的一天', str(CV / 'cover_clean_日月潭的一天.png'),
     str(CV / 'cover_日月潭的一天.jpg'), str(CV / 'cover_flat_日月潭的一天.jpg'), 0.82),
]
W, H = 900, 1200
# 封面字体: 霞鹜文楷(与全书统一, tools/fonts/);缺 TTF 时退系统宋体
WENKAI = pathlib.Path(__file__).resolve().parent / 'fonts' / 'LXGWWenKai-Regular.ttf'
SONG = str(WENKAI) if WENKAI.exists() else '/System/Library/Fonts/Supplemental/Songti.ttc'
TITLE_FACE = 0 if WENKAI.exists() else 4  # Songti.ttc 的 bold 在 index 4; 文楷 ttf 单 face
# 文楷子集缺字形(「筝」「脊」实锤: bbox 高为 0, 画出来是空白)的字符逐字回落系统宋体
SONG_FULL = '/System/Library/Fonts/Supplemental/Songti.ttc'
_FB = {}

def _fallback(f):
    key = round(f.size)
    if key not in _FB:
        _FB[key] = ImageFont.truetype(SONG_FULL, key, index=0)
    return _FB[key]

def draw_cjk(d, xy, s, f, fill):
    """逐字绘制; 主字体缺字形的字换系统宋体, 其余仍走主字体(文楷)
    缺字形判定用 getmask 高度(getbbox 对空字形返回 (0,基线,宽,基线), bbox[3]>0 会骗过判定)"""
    x, y = xy
    for ch in s:
        use = f if f.getmask(ch).size[1] > 0 else _fallback(f)
        d.text((x, y), ch, font=use, fill=fill)
        x += use.getlength(ch)

def sample_bg(shot):
    """从旧网页版截图取封面底色(圆窗外左上区域均值);按图自身尺寸取样,任意大小的图都不越界"""
    im = Image.open(shot).convert('RGB')
    px = im.load()
    w, h = im.size
    region = [(int(w*0.30), int(h*0.36)), (int(w*0.70), int(h*0.36)),
              (int(w*0.30), int(h*0.72)), (int(w*0.70), int(h*0.72))]
    xs = []
    for cx, cy in region:
        for dx in range(-12, 13, 6):
            for dy in range(-8, 9, 4):
                xs.append(px[max(0,min(w-1,cx+dx)), max(0,min(h-1,cy+dy))])
    n = len(xs)
    avg = tuple(sum(c[i] for c in xs)//n for i in range(3))
    return avg

def crop_content(im):
    """裁掉 AI 伪透明外围(棋盘格/白角/黑底——alpha 全不透明,是画出来的)。
    ① 彩色像素(R≈G≈B 的是伪透明带)闭运算后按行/列占比 ≥15% 投影取 bbox(去大块黑白带,忽略光晕散点)
    ② bbox 四角若仍是灰阶(紧贴内容圆的棋盘格环) → 距离变换找内容内切圆,裁圆外接方"""
    import numpy as np
    from scipy import ndimage
    rgb = np.asarray(im.convert('RGB'), dtype=int)
    h, w = rgb.shape[:2]
    mask = (rgb.max(axis=2) - rgb.min(axis=2)) >= 14
    r = max(3, int(min(w, h) * 0.04))
    yy, xx = np.mgrid[-r:r+1, -r:r+1]
    mask = ndimage.binary_closing(mask, structure=(xx**2 + yy**2) <= r*r)
    xs = np.where(mask.mean(axis=0) >= 0.15)[0]
    ys = np.where(mask.mean(axis=1) >= 0.15)[0]
    if not len(xs) or not len(ys):
        return im
    x0, x1, y0, y1 = xs[0], xs[-1], ys[0], ys[-1]
    gray = (rgb.max(axis=2) - rgb.min(axis=2)) < 14
    def corner_gray(cx, cy):
        x_a = slice(max(0,cx-45), min(w,cx+45)); y_a = slice(max(0,cy-45), min(h,cy+45))
        return gray[y_a, x_a].mean()
    corners = [corner_gray(x0+10, y0+10), corner_gray(x1-10, y0+10),
               corner_gray(x0+10, y1-10), corner_gray(x1-10, y1-10)]
    if sum(c >= 0.6 for c in corners) >= 3:   # ≥3 角是灰阶 → 紧贴环残留,转内容圆裁剪
        dt = ndimage.distance_transform_edt(mask)
        cy, cx = np.unravel_index(np.argmax(dt), dt.shape)
        r = int(dt[cy, cx] * 0.995)
        return im.crop((max(0, cx-r), max(0, cy-r), min(w, cx+r), min(h, cy+r)))
    px = max(2, int(min(x1-x0, y1-y0) * 0.02))   # 2% padding 防切边
    return im.crop((max(0, x0-px), max(0, y0-px), min(w, x1+px+1), min(h, y1+px+1)))

def circle_img(src, size, bg):
    """圆形裁剪主画(4x 超采样抗锯齿);透明区垫米白底;伪透明外围先裁掉"""
    im = Image.open(src).convert('RGBA')
    im = crop_content(im)
    s = min(im.size)
    left = (im.width - s) // 2
    top = (im.height - s) // 2
    im = im.crop((left, top, left + s, top + s)).resize((size*4, size*4), Image.LANCZOS)
    mask = Image.new('L', (size*4, size*4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size*4-1, size*4-1), fill=255)
    out = Image.new('RGBA', (size*4, size*4), bg + (255,))
    out.paste(im, (0, 0), im)   # 原图 alpha 合成到米白底
    out.putalpha(mask)
    return out.resize((size, size), Image.LANCZOS)

def font(path, size, index=0):
    return ImageFont.truetype(path, size, index=index)

def make(title, cover_png, shot, out, bg_scale, sub='一本会站起来的纸艺立体书', tip='·  翻 开 它  ·'):
    base = sample_bg(shot)
    base = tuple(int(c * bg_scale) for c in base)
    dark = tuple(int(c*0.82) for c in base)
    light = tuple(min(255, int(c*1.12)) for c in base)
    im = Image.new('RGB', (W, H), base)
    # 上下渐变(上亮下暗,纸面质感)
    for y in range(H):
        t = y / (H-1)
        c = tuple(int(light[i]*(1-t) + dark[i]*t) for i in range(3))
        ImageDraw.Draw(im).line([(0, y), (W, y)], fill=c)
    d = ImageDraw.Draw(im)
    gold = (226, 195, 124)
    gold_soft = (214, 183, 110)
    cream = (238, 228, 200)

    # 双金框
    d.rectangle([46, 46, W-47, H-47], outline=gold, width=3)
    d.rectangle([62, 62, W-63, H-63], outline=gold_soft, width=1)
    # 四角斜纹点缀
    for cx, cy, sx, sy in [(78, 78, 1, 1), (W-78, 78, -1, 1), (78, H-78, 1, -1), (W-78, H-78, -1, -1)]:
        for k in range(3):
            off = 10 + k*10
            d.line([(cx - sx*0, cy + sy*off), (cx + sx*off, cy + sy*0)], fill=gold_soft, width=2)

    # 书名(按字数自适应字号;超宽按实测字宽再缩,防长标题溢出画布)
    size = int(W * (0.16 if len(title) <= 4 else 0.115))
    f_title = font(SONG, size, index=TITLE_FACE)
    bbox = d.textbbox((0, 0), title, font=f_title)
    tw = bbox[2] - bbox[0]
    if tw > W * 0.86:
        size = int(size * W * 0.86 / tw)
        f_title = font(SONG, size, index=TITLE_FACE)
        bbox = d.textbbox((0, 0), title, font=f_title)
        tw = bbox[2] - bbox[0]
    tx = (W - tw) // 2 - bbox[0]
    ty = int(H * 0.105)
    # 字阴影(压凹感)
    draw_cjk(d, (tx+2, ty+3), title, f_title, tuple(int(c*0.55) for c in dark))
    draw_cjk(d, (tx, ty), title, f_title, gold)

    # 副题(用书名字形实测底缘 bbox[3] 定位,别用字号估算——宋体下缘更深会重叠)
    f_sub = font(SONG, 26)
    bb = d.textbbox((0, 0), sub, font=f_sub)
    sw = bb[2] - bb[0]
    draw_cjk(d, ((W - sw)//2 - bb[0], ty + bbox[3] + 20), sub, f_sub, gold_soft)

    # 圆窗:米白底圈 + 主画 + 金描边
    ring_r = int(W * 0.335)
    cx, cy = W//2, int(H * 0.56)
    d.ellipse([cx-ring_r-14, cy-ring_r-14, cx+ring_r+14, cy+ring_r+14], fill=cream)
    art = circle_img(cover_png, ring_r*2, cream)
    im.paste(art, (cx-ring_r, cy-ring_r), art)
    d.ellipse([cx-ring_r, cy-ring_r, cx+ring_r, cy+ring_r], outline=gold, width=4)
    d.ellipse([cx-ring_r-8, cy-ring_r-8, cx+ring_r+8, cy+ring_r+8], outline=gold_soft, width=2)

    # 尾语(翻开它/转一圈)
    f_tip = font(SONG, 30)
    bb = d.textbbox((0, 0), tip, font=f_tip)
    draw_cjk(d, ((W-(bb[2]-bb[0]))//2 - bb[0], int(H*0.865)), tip, f_tip, gold)

    im.save(out, 'JPEG', quality=88)
    print('合成', title, '->', out, '底色', base)

def ensure(title, art, shot, out, bg_scale=0.78, **kw):
    """封面已存在就跳过；缺了就按同一套版式合成（build_flip_index.py 自动补新书封面用）"""
    if os.path.exists(out):
        return out
    make(title, art, shot, out, bg_scale, **kw)
    return out


if __name__ == '__main__':
    for job in JOBS:
        make(*job)
