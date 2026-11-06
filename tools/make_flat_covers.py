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
SONG = '/System/Library/Fonts/Supplemental/Songti.ttc'

def sample_bg(shot):
    """从旧网页版截图取封面底色(圆窗外左上区域均值)"""
    im = Image.open(shot).convert('RGB')
    px = im.load()
    region = [(int(W*0.30), int(H*0.36)), (int(W*0.70), int(H*0.36)),
              (int(W*0.30), int(H*0.72)), (int(W*0.70), int(H*0.72))]
    xs = []
    for cx, cy in region:
        for dx in range(-12, 13, 6):
            for dy in range(-8, 9, 4):
                xs.append(px[max(0,min(W-1,cx+dx)), max(0,min(H-1,cy+dy))])
    n = len(xs)
    avg = tuple(sum(c[i] for c in xs)//n for i in range(3))
    return avg

def circle_img(src, size, bg):
    """圆形裁剪主画(4x 超采样抗锯齿);透明区垫米白底"""
    im = Image.open(src).convert('RGBA')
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

def make(title, cover_png, shot, out, bg_scale):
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

    # 书名(按字数自适应字号)
    size = int(W * (0.16 if len(title) <= 4 else 0.115))
    f_title = font(SONG, size, index=4)  # ttc 内 bold
    bbox = d.textbbox((0, 0), title, font=f_title)
    tw = bbox[2] - bbox[0]
    tx = (W - tw) // 2 - bbox[0]
    ty = int(H * 0.105)
    # 字阴影(压凹感)
    d.text((tx+2, ty+3), title, font=f_title, fill=tuple(int(c*0.55) for c in dark))
    d.text((tx, ty), title, font=f_title, fill=gold)

    # 副题(用书名字形实测底缘 bbox[3] 定位,别用字号估算——宋体下缘更深会重叠)
    sub = '一本会站起来的纸艺立体书'
    f_sub = font(SONG, 26, index=0)
    bb = d.textbbox((0, 0), sub, font=f_sub)
    sw = bb[2] - bb[0]
    d.text(((W - sw)//2 - bb[0], ty + bbox[3] + 20), sub, font=f_sub, fill=gold_soft)

    # 圆窗:米白底圈 + 主画 + 金描边
    ring_r = int(W * 0.335)
    cx, cy = W//2, int(H * 0.56)
    d.ellipse([cx-ring_r-14, cy-ring_r-14, cx+ring_r+14, cy+ring_r+14], fill=cream)
    art = circle_img(cover_png, ring_r*2, cream)
    im.paste(art, (cx-ring_r, cy-ring_r), art)
    d.ellipse([cx-ring_r, cy-ring_r, cx+ring_r, cy+ring_r], outline=gold, width=4)
    d.ellipse([cx-ring_r-8, cy-ring_r-8, cx+ring_r+8, cy+ring_r+8], outline=gold_soft, width=2)

    # 翻开它
    tip = '·  翻 开 它  ·'
    f_tip = font(SONG, 30, index=0)
    bb = d.textbbox((0, 0), tip, font=f_tip)
    d.text(((W-(bb[2]-bb[0]))//2 - bb[0], int(H*0.865)), tip, font=f_tip, fill=gold)

    im.save(out, 'JPEG', quality=88)
    print('合成', title, '->', out, '底色', base)

def ensure(title, art, shot, out, bg_scale=0.78):
    """封面已存在就跳过；缺了就按同一套版式合成（build_flip_index.py 自动补新书封面用）"""
    if os.path.exists(out):
        return out
    make(title, art, shot, out, bg_scale)
    return out


if __name__ == '__main__':
    for job in JOBS:
        make(*job)
