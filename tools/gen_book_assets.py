# -*- coding: utf-8 -*-
"""按《书名》_立体书_提示词.md 批量生成素材图(am-image-gen + 画风参考图)。

  python3 tools/gen_book_assets.py --book 达芬奇手稿 [--only S1_ 00_] [--dry]

文档里的每条 ```text 描述 + 角色设定 + 通用风格 拼成提示词;画风参考图固定传两张
同风格的旧素材(只借画风,不借内容);双状态图自动把上一状态当参考图。
输出到 <book>/assets_src/<原名>.png,已存在的跳过(断点续跑)。
"""
import argparse, json, pathlib, re, subprocess, sys, time

GEN = pathlib.Path.home() / 'Skills/am-image-gen/scripts/generate.py'
PY = '/opt/homebrew/bin/python3.14'

# 画风锚:坐井观天是同画风成品,一张大场景 + 一张小道具
STYLE_REFS = [
    pathlib.Path('/Users/baoxiehao/Projects/popup-books/坐井观天/assets/cover.png'),
    pathlib.Path('/Users/baoxiehao/Projects/popup-books/坐井观天/assets/snail.png'),
]

# 双状态图:后一张拿前一张当参考
PAIR_REFS = {
    'S1_手稿纸堆_鼓': 'S1_手稿纸堆_平',
    'S3_机翼_上': 'S3_机翼_下',
    'S5_壳盖_开': 'S5_壳盖_闭',
    'S6_伞面_鼓': 'S6_伞面_平',
    'S7_手稿页_有字': 'S7_手稿页_空白',
}

GEN_SUFFIX = (
    '扁平的手绘插画，不是照片、不是立体纸雕实拍；只参考参考图的画风与上色质感，'
    '不要出现参考图里的青蛙、蜗牛、石头或任何参考图里的角色。'
)


def parse_doc(doc):
    """返回 [(文件名, 比例, 星, 说明, 描述)]"""
    pat = re.compile(
        r'\*\*([^\s*]+\.png)\*\*\s*·\s*([^·]+?)\s*·\s*(★|☆)\s*·\s*([^\n]*)\n+```text\n(.*?)\n```',
        re.S)
    return [(m.group(1), m.group(2).strip(), m.group(3), m.group(4).strip(), m.group(5).strip())
            for m in pat.finditer(doc)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--book', required=True, help='书目录名,如 达芬奇手稿')
    ap.add_argument('--root', default=str(pathlib.Path.home() / 'Projects/popup-books'))
    ap.add_argument('--only', nargs='*', help='只生成文件名以这些前缀开头的')
    ap.add_argument('--dry', action='store_true')
    ap.add_argument('--model', default='gpt-image-2',
                    help='生图模型（moderation_blocked 时按分流换线：无脸图 qwen-image-3.0 / 露脸 gemini-3.1-flash-image-preview）')
    args = ap.parse_args()

    book = pathlib.Path(args.root) / args.book
    doc = next(book.glob('*_立体书_提示词.md')).read_text(encoding='utf-8')
    entries = parse_doc(doc)
    if not entries:
        sys.exit('文档解析不到条目')

    # 角色设定块
    chars = {}
    for name, block in re.findall(r'### ([^\n]+)\n+```text\n(.*?)\n```', doc, re.S):
        chars[name.strip()] = block.strip()
    style = re.search(r'## 通用风格[^\n]*\n+```text\n(.*?)\n```', doc, re.S).group(1).strip()
    style = style.replace('透明背景PNG', '纯白色背景')

    out = book / 'assets_src'
    out.mkdir(exist_ok=True)
    done, failed = 0, []

    for fname, ratio, star, note, desc in entries:
        stem = fname[:-4]
        if args.only and not any(stem.startswith(p) for p in args.only):
            continue
        target = out / fname
        if target.exists():
            print(f'  跳过(已有) {fname}')
            continue

        parts = [desc]
        for name, block in chars.items():
            if f'加{name}' in note:
                parts.append(block)
        parts.append(style)
        parts.append(GEN_SUFFIX)
        prompt = '\n\n'.join(parts)

        refs = [p for p in STYLE_REFS if p.exists()]
        base = PAIR_REFS.get(stem)
        if base and (out / f'{base}.png').exists():
            refs.insert(0, out / f'{base}.png')          # 状态一致性优先
        for name in chars:
            if f'加{name}' in note and (out / f'00_{name}_参考.png').exists():
                refs.insert(0, out / f'00_{name}_参考.png')
        refs = refs[:4]
        if 'qwen' in args.model:
            refs = refs[:3]                              # qwen 系参考图上限 3 张

        cmd = [PY, str(GEN), prompt, '--model', args.model,
               '--aspect-ratio', ratio, '--out', str(out)]
        if refs:
            cmd += ['--refs', ','.join(str(r) for r in refs)]
        if args.dry:
            print(f'[{stem}] {ratio} refs={[r.name for r in refs]}')
            continue

        before = {p.name for p in out.glob('am-*')}
        print(f'[{stem}] 生成中… refs={[r.name for r in refs]}', flush=True)
        t0 = time.time()
        r = subprocess.run(cmd, capture_output=True, text=True)
        new = [p for p in out.glob('am-*') if p.name not in before]
        if r.returncode != 0 or not new:
            print(f'  ✗ 失败 {r.stdout[-300:]} {r.stderr[-300:]}')
            failed.append(stem)
            continue
        new[0].rename(target)
        cost = ''
        try:
            cost = ' $%.3f' % json.loads(r.stdout[r.stdout.index('{'):])['cost_total_usd']
        except Exception:
            pass
        print(f'  ✓ {fname}  {time.time()-t0:.0f}s{cost}', flush=True)
        done += 1

    print(f'\n完成 {done} 张' + (f'，失败 {len(failed)}：{" ".join(failed)}' if failed else ''))


if __name__ == '__main__':
    main()
