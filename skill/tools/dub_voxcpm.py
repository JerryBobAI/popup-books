#!/usr/bin/env python3
"""popup-books · VoxCPM2 本地配音（主路径，2026-11-08 起）：逐句克隆合成 voice_out/<id>_<角色>.mp3

  ~/Projects/voxcpm/venv/bin/python tools/dub_voxcpm.py BOOK_DIR            # 全本
  ~/Projects/voxcpm/venv/bin/python tools/dub_voxcpm.py BOOK_DIR --sample   # 每个角色试音 1 句（voice_out/_sample_*）
  ~/Projects/voxcpm/venv/bin/python tools/dub_voxcpm.py BOOK_DIR --only S1-01 S3-02
  ~/Projects/voxcpm/venv/bin/python tools/dub_voxcpm.py BOOK_DIR --match DIR  # 逐条对齐 DIR 旧配音响度（替换场景）

音色 = dub.json 里 voices.<角色>.voxcpm_voice（bsf/anna/cindy…，音色库见 reference/voices.md）。
dub.json 没有 voxcpm_voice 的角色 = 跳过不生成，voice_out 里该角色旧文件原样保留（混源模式，
《坐井观天》慢慢先例）；角色多时先让用户确认对应再合成。

必须用 voxcpm venv 跑（torch/voxcpm/soundfile 都在那边）；MPS fp32，RTF ~0.85，
进程内首条含参考编码开销属正常。输出统一 44.1kHz mono 128k mp3。
voxcpm 原始电平比云端 TTS 轻 9-24dB：默认逐条对齐 -18dB mean（-1dBFS 削波保护），
替换场景用 --match 逐条对齐旧版，保持书内混音平衡不变。
"""
import json, pathlib, subprocess, sys, tempfile, time

BOOK = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else '.').resolve()
OUT = BOOK / 'voice_out'
VOX = pathlib.Path.home() / 'Projects/voxcpm'
MODEL_DIR = VOX / 'pretrained_models/VoxCPM2'
TARGET_MEAN = -18.0  # dB，与 CosyVoice 版坐井观天实测电平带一致


def argv_flags():
    args = sys.argv[1:]
    only, match = [], None
    if '--only' in args:
        i = args.index('--only')
        only = args[i + 1:]
        del args[i:]
    if '--match' in args:
        i = args.index('--match')
        match = pathlib.Path(args[i + 1]).resolve()
        del args[i:i + 2]
    sample = '--sample' in args
    return only, match, sample


def vol(path):
    import re
    r = subprocess.run(['ffmpeg', '-i', str(path), '-af', 'volumedetect', '-f', 'null', '-'],
                       capture_output=True, text=True)
    mean = re.search(r'mean_volume: (-?[\d.]+) dB', r.stderr)
    peak = re.search(r'max_volume: (-?[\d.]+) dB', r.stderr)
    return (float(mean.group(1)) if mean else TARGET_MEAN,
            float(peak.group(1)) if peak else -3.0)


def align_gain(path, target_mean, ref_peak_guard=True):
    """增益到目标 mean，peak 超 -1dBFS 时回退增益防削波，原位覆盖。"""
    mean, peak = vol(path)
    gain = target_mean - mean
    if ref_peak_guard and peak + gain > -1.0:
        gain = -1.0 - peak
    if abs(gain) < 0.3:
        return 0.0
    tmp = str(path) + '.tmp.mp3'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(path),
                    '-af', f'volume={gain:.1f}dB', '-c:a', 'libmp3lame', '-b:a', '128k', tmp], check=True)
    tmp = pathlib.Path(tmp)
    tmp.replace(path)
    return gain


def run(lines, voices, tag='', match=None):
    import torch
    from voxcpm import VoxCPM
    import soundfile as sf

    todo = [l for l in lines if l['role'] in voices]
    if not todo:
        print('没有角色配置了 voxcpm_voice（dub.json voices 里补，音色库见 reference/voices.md）')
        return
    print(f'待生成 {len(todo)} 条（跳过 {len(lines) - len(todo)} 条无音色角色=保留原声）', flush=True)

    model = VoxCPM.from_pretrained(str(MODEL_DIR), load_denoiser=False, device='mps')
    sr = model.tts_model.sample_rate
    ref_cache = {r: (str(VOX / f'voices/{v}.wav'),
                     (VOX / f'voices/{v}.txt').read_text(encoding='utf-8').strip())
                 for r, v in voices.items()}

    OUT.mkdir(exist_ok=True)
    ok, fail = 0, []
    for i, l in enumerate(todo, 1):
        name = f"{tag}{l['id']}_{l['role']}.mp3" if tag else f"{l['id']}_{l['role']}.mp3"
        out_mp3 = OUT / name
        tmp_wav = pathlib.Path(tempfile.gettempdir()) / f'dubvox_{l["id"]}.wav'
        try:
            t0 = time.time()
            vw, vt = ref_cache[l['role']]
            torch.manual_seed(42)
            wav = model.generate(l['text'], cfg_value=2.0, inference_timesteps=6,
                                 prompt_wav_path=vw, prompt_text=vt, reference_wav_path=vw)
            sf.write(tmp_wav, wav, sr)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(tmp_wav),
                            '-ar', '44100', '-ac', '1', '-b:a', '128k', str(out_mp3)], check=True)
            dur = len(wav) / sr
            if match:
                ref = match / name
                if ref.exists():
                    m, _ = vol(ref)
                    align_gain(out_mp3, m)  # 对齐旧版该条电平
            else:
                align_gain(out_mp3, TARGET_MEAN)
            print(f"[{i}/{len(todo)}] {name} {voices[l['role']]} | {dur:.1f}s | RTF {(time.time()-t0)/dur:.2f}", flush=True)
            ok += 1
        except Exception as e:
            fail.append((l['id'], str(e)[:120]))
    tmp_wav.unlink(missing_ok=True)
    print(f'[done] 成功 {ok}，失败 {len(fail)}')
    for fid, err in fail:
        print(f'  ✗ {fid}: {err}')
    if fail:
        sys.exit(1)


def main():
    only, match, sample = argv_flags()
    dub = json.load(open(BOOK / 'dub/dub.json', encoding='utf-8'))
    voices = {r: v['voxcpm_voice'] for r, v in dub['voices'].items() if v.get('voxcpm_voice')}
    lines = json.load(open(OUT / 'script.json', encoding='utf-8'))['lines']
    if sample:
        seen, picked = set(), []
        for l in lines:
            if l['role'] in voices and l['role'] not in seen:
                seen.add(l['role'])
                picked.append(l)
        run(picked, voices, tag='_sample_', match=None)
    elif only:
        run([l for l in lines if l['id'] in only], voices, match=match)
    else:
        run(lines, voices, match=match)


if __name__ == '__main__':
    main()
