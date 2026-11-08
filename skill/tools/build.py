#!/usr/bin/env python3
"""popup-books · build a pop-up book from engine + one story file.

  python3 tools/build.py BOOK_DIR

BOOK_DIR must hold src/story.js and src/images.js (made by tools/prep_assets.py).
Writes BOOK_DIR/dist/:
  book.html     publishable web page (three.js from CDN, post-processing + fonts inline)
  <title>.html  standalone offline file (everything inline, double-click to open)
  dev.html      local test page (three.min.js beside it, system fonts)
  film.html     film-render page (local three, inline fonts, seeded randomness, FILM_MODE)
Dependencies (three@0.128.0, lxgw-wenkai-webfont) are installed once into ~/.popup-studio via npm.
"""
import base64, json, pathlib, re, shutil, subprocess, sys

PKG = pathlib.Path(__file__).resolve().parent.parent
ENG = PKG / 'engine'
CACHE = pathlib.Path.home() / '.popup-books'
NM = CACHE / 'node_modules'


def deps():
    if not (NM / 'three/build/three.min.js').exists() or not (NM / 'lxgw-wenkai-webfont/lxgwwenkai-regular.css').exists():
        CACHE.mkdir(exist_ok=True)
        subprocess.run(['npm', 'i', '--prefix', str(CACHE), 'three@0.128.0', 'lxgw-wenkai-webfont'], check=True)
    return (NM / 'three/build/three.min.js').read_text()


def main(book, as_name=None):
    book = pathlib.Path(book).resolve()
    story = (book / 'src/story.js').read_text()
    images = (book / 'src/images.js').read_text()
    m = re.search(r"title:\s*'([^']+)'", story); title = m.group(1) if m else '立体书'
    m = re.search(r"sub:\s*'([^']+)'", story); sub = m.group(1) if m else '一本会站起来的纸艺立体书'
    three = deps()
    # voiced lines: voice_out/<id>_*.mp3 + script.json → window.DUB (ordered rows), so tapping a
    # character speaks its clip and tapping the printed story text reads the whole page aloud
    dub = ''
    scr = book / 'voice_out/script.json'
    if scr.exists():
        rows = []
        for l in json.load(open(scr, encoding='utf-8'))['lines']:
            f = next((book / 'voice_out').glob(f"{l['id']}_*.mp3"), None)
            if f: rows.append('{"id": %s, "sc": %d, "t": %s, "gap": %.2f, "web": %s, "tab": %s, "src": "data:audio/mpeg;base64,%s"}' % (
                json.dumps(l['id'], ensure_ascii=False), int(l['id'][1:l['id'].index('-')]),
                json.dumps(l['text'], ensure_ascii=False), float(l.get('gap', 0)) + .35,
                'true' if l.get('web') else 'false', 'true' if l.get('tab') else 'false',
                base64.b64encode(f.read_bytes()).decode()))
        if rows: dub = '\nwindow.DUB = [\n' + ',\n'.join(rows) + '\n];\n'
    n = len(re.findall(r"\{\s*title:\s*'[^']*',\s*tab:", story)) or 5
    CN = '零一二三四五六七八九十'
    shell = (ENG / 'shell.html').read_text().replace('{{TITLE}}', title).replace('{{SUB}}', sub).replace('{{SPREADS}}', CN[n] if n <= 10 else str(n))
    engine = (ENG / 'engine.js').read_text().replace('/*@STORY@*/', story)
    audio_f = book / 'src/audio.js'
    audio = (audio_f.read_text() + '\n') if audio_f.exists() else ''
    js = '\n' + (ENG / 'core.js').read_text() + '\n' + images + dub + audio + '\n' + engine
    CDN = '<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>\n'
    POST = '<script>\n' + (ENG / 'post.js').read_text() + '\n</script>\n'
    page = shell.replace('{{SCRIPTS}}', CDN + POST + '<script>\n' + js + '\n</script>')
    dist = book / 'dist'; dist.mkdir(exist_ok=True)
    (dist / 'book.html').write_text(page)

    def doc(p):
        j = p.index('</style>') + 8
        return ('<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n'
                '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
                + p[:j] + '\n</head>\n<body>\n' + p[j:] + '\n</body>\n</html>\n')
    alone = page.replace(CDN, '<script>\n' + three + '\n</script>\n')
    (dist / f'{as_name or title}.html').write_text(doc(alone))
    shutil.copy(NM / 'three/build/three.min.js', dist / 'three.min.js')
    dev = re.sub(r'<link rel="stylesheet" href="https://(?:fonts\.googleapis|cdn\.jsdelivr)[^>]+>', '', doc(page)).replace(CDN, '<script src="three.min.js"></script>\n')
    (dist / 'dev.html').write_text(dev)

    # film page: inline the font chunks the text needs, seed Math.random so every render is identical
    FD = NM / 'lxgw-wenkai-webfont'
    chars = set(page); faces = []
    for blk in re.findall(r'@font-face \{.*?\}', (FD / 'lxgwwenkai-regular.css').read_text(), re.S):
        rng = re.search(r'unicode-range: ([^;}]+)', blk).group(1)   # no trailing ';' in this package
        hit = False
        for part in rng.split(','):
            a, _, b = part.strip()[2:].partition('-'); a = int(a, 16); b = int(b, 16) if b else a
            if any(a <= ord(c) <= b for c in chars): hit = True; break
        if not hit: continue
        f = re.search(r"url\(['\"]?\./files/([^)'\"']+\.woff2)", blk).group(1)
        faces.append("@font-face{font-family:'LXGW WenKai';font-weight:400;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"
                     % (base64.b64encode((FD / 'files' / f).read_bytes()).decode(), rng))
    seed = ("<script>window.FILM_MODE=true;(()=>{let a=20261029;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;"
            "let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();</script>\n")
    film = dev.replace('<style>', '<style>' + ''.join(faces) + '\n', 1).replace('<script src="three.min.js"></script>', seed + '<script src="three.min.js"></script>')
    (dist / 'film.html').write_text(film)
    print(f'built 《{title}》: book.html {len(page) // 1024} KB, standalone {len(alone) // 1024} KB, film {len(film) // 1024} KB')


if __name__ == '__main__':
    args = sys.argv[1:]
    as_name = None
    if '--as' in args:
        i = args.index('--as'); as_name = args[i + 1]; del args[i:i + 2]
    main(args[0] if args else '.', as_name)
