# -*- coding: utf-8 -*-
"""把「纯白背景」的生成图批量抠成透明 PNG(rembg)。

  ~/.claude/skills/image-beauty-combo/.venv/bin/python tools/cut_bg.py 达芬奇手稿/assets_src 达芬奇手稿/assets_cut

已存在的跳过(断点续跑)。
"""
import pathlib, sys, time
from PIL import Image
from rembg import remove, new_session

src = pathlib.Path(sys.argv[1])
dst = pathlib.Path(sys.argv[2])
dst.mkdir(parents=True, exist_ok=True)
sess = new_session('u2net')
files = sorted(p for p in src.glob('*.png') if not p.name.startswith('._'))
done = 0
for p in files:
    out = dst / p.name
    if out.exists():
        continue
    t0 = time.time()
    im = Image.open(p).convert('RGB')
    remove(im, session=sess).save(out)
    done += 1
    print(f'{p.name}  {time.time()-t0:.1f}s', flush=True)
print(f'完成 {done} 张，共 {len(files)} 张')
