#!/usr/bin/env python3
"""《望庐山瀑布》Fish Audio 配音：逐句调 /v1/tts/stream/with-timestamp，出 voice_out/<id>_<角色>.mp3

  python3 dub_fish.py --sample        # 每个角色试音 1 句（voice_out/_sample_*）
  python3 dub_fish.py                 # 全本 41 句（进片 26 + 点读 15）
  python3 dub_fish.py --only S1-01 S3-02

API key 从 ~/.frametell/config.json 的 tts.fishaudio 读，不写进任何文件。
音色 = dub.json 里 voices.<角色>.fish_voice（reference_id）；speed 钳 0.7–1.2。
"""
import json, pathlib, sys, time, urllib.request

BOOK = pathlib.Path(__file__).resolve().parent.parent
OUT = BOOK / 'voice_out'
CFG = json.load(open(pathlib.Path.home() / '.frametell/config.json'))
KEY = CFG['tts']['fishaudio']
MODEL = 's2.1-pro'
API = 'https://api.fish.audio'
PROXY = urllib.request.ProxyHandler({'https': 'http://127.0.0.1:7890', 'http': 'http://127.0.0.1:7890'})
OPENER = urllib.request.build_opener(PROXY)

dub = json.load(open(BOOK / 'dub/dub.json', encoding='utf-8'))
ROLES = {r: v.get('fish_voice') for r, v in dub['voices'].items()}
RATE = {r: float(v.get('speech_rate', 1.0)) for r, v in dub['voices'].items()}


def synth(text, ref, speed=1.0):
    """返回 mp3 字节。SSE 流里逐块拼 audio_base64。"""
    body = json.dumps({'text': text, 'format': 'mp3', 'normalize': True, 'latency': 'normal',
                       'prosody': {'speed': speed}, **({'reference_id': ref} if ref else {})}).encode()
    req = urllib.request.Request(f'{API}/v1/tts/stream/with-timestamp', data=body, method='POST',
                                 headers={'Content-Type': 'application/json', 'Authorization': f'Bearer {KEY}', 'model': MODEL})
    chunks = []
    for line in OPENER.open(req, timeout=120).read().decode().split('\n'):
        if not line.startswith('data:'):
            continue
        try:
            ev = json.loads(line[5:].strip())
        except ValueError:
            continue
        if ev.get('audio_base64'):
            import base64
            chunks.append(base64.b64decode(ev['audio_base64']))
    if not chunks:
        raise RuntimeError('no audio in response')
    return b''.join(chunks)


def run(lines, tag=''):
    OUT.mkdir(exist_ok=True)
    ok, fail = 0, []
    for l in lines:
        ref = ROLES.get(l['role'])
        if not ref:
            fail.append((l['id'], f'角色 {l["role"]} 无 fish_voice')); continue
        name = f"{tag}{l['id']}_{l['role']}.mp3" if tag else f"{l['id']}_{l['role']}.mp3"
        try:
            mp3 = synth(l['text'], ref, max(.7, min(1.2, float(l.get('rate', RATE[l['role']])))))
            (OUT / name).write_bytes(mp3)
            ok += 1
            print(f"OK {name}  {len(mp3) // 1024} KB", flush=True)
        except Exception as e:
            fail.append((l['id'], str(e)[:120])); print(f"FAIL {l['id']}  {e}", flush=True)
        time.sleep(1.0)
    print(f'\n完成 {ok}/{len(lines)}' + (f'，失败：{fail}' if fail else ''))
    if not tag:
        json.dump({'lines': [{'id': l['id'], 'role': l['role'], 'text': l['text'],
                              'rate': float(l.get('rate', RATE[l['role']])), 'gap': l.get('gap', 0),
                              **({'web': True} if l.get('web') else {}),
                              **({'tab': True} if l.get('tab') else {})}
                             for l in dub['script']]},
                  open(OUT / 'script.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('→ voice_out/script.json')


if __name__ == '__main__':
    args = sys.argv[1:]
    if args and args[0] == '--sample':
        seen, rows = set(), []
        for l in dub['script']:
            if l['role'] not in seen:
                seen.add(l['role']); rows.append(l)
        run(rows, tag='_sample_')
    elif args and args[0] == '--only':
        ids = set(args[1:]); run([l for l in dub['script'] if l['id'] in ids])
    else:
        run(dub['script'])
