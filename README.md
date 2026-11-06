# popup-books · 立体书房

两本纸艺立体书（《坐井观天》《日月潭的一天》）的网页版 + 翻页式藏书目录册 `index.html`。

打开 `index.html` 即是书房首页：左右两本合着的书，单击翻页、双击开书。

## 目录

```
index.html                书房目录册（由 tools/build_flip_index.py 生成，纯 CSS 无 WebGL）
tools/
  build_flip_index.py     生成 index.html
  check_flip.py           全流程自检（翻页 / 缩放 / 进书 / 返回）
  check_audio.py          声音自检（离线渲染，量翻页声与底噪电平）
  make_flat_covers.py     合成两本书的平面封面 → tools/covers/
  inject_back.py          给书页注入「‹ 书房」返回按钮 + 开场黑场（幂等）
  shot_riyuatan.py        日月潭页面截图验证
坐井观天/
  坐井观天.html           可玩的单文件书（自包含，9.3 MB）
  src/                    story.js 等书的源码
  assets/                 build.py 用的成品素材
  dub/                    配音脚本与音色配置
  amb/                    环境音
  film/cues.json          镜头与机关时机
  assets_map.json         素材映射
  *.md                    剧情文档与生图提示词
日月潭/                   同上
```

## 重建

```bash
python3 tools/build_flip_index.py   # 改完脚本重跑，再跑自检
python3 tools/check_flip.py         # 期望末行「全部通过」
python3 tools/check_audio.py        # 期望末行「声音自检通过」
```

## 声音

全部由 WebAudio 实时合成，**不加载任何音频文件**（单文件、离线可用）。首次点击/按键时解锁 `AudioContext`。

- **翻页声**：`rustle()` 与小书引擎 `engine.js` 同一条配方——3200→1200Hz 带通扫频（纸面摩擦）+ 5000Hz 高通短促尾音（纸张回弹）。合上/翻开封面时音量 ×1.25（这张纸更厚）。
- **图书馆底噪**：200Hz 低通房间低频（0.06Hz 慢摆，像远处的通风）+ 极轻空气嘶声 + 每 11–28 秒一次随机音高的**远处翻书声**。层级控制在翻页峰值之下约 25dB。
- **静音**：navbar 右下喇叭键，状态存 `localStorage.fsMuted`。

改音量只动 `build_flip_index.py` 里 `startBed()` 的 `layer()` 参数（底噪）或 `rustle()` 里的 `vol`（翻页），改完跑 `check_audio.py` 看电平是否还在合理区间。

书的重新打包走 popup-studio 技能：`build.py <BOOK_DIR>` → `shoot.py`。

## 大件不在仓库里

渲染产物体积大且可重生成，留在 `~/Downloads/立体书/` 原处：

| 目录 | 内容 | 体积 |
|---|---|---|
| `*/film/` | 帧序列、预览、音轨 | 2.6 G |
| `*/out/` | 成片 mp4 与封面 | 432 M |
| `*/dist/` | 打包出的离线网页副本 | 74 M |
| `*/stems/` `*/shots/` `*/refs/` `*/assets_src/` `*/voice_out/` | 分轨、截图、参考图、原图、TTS 输出 | ~120 M |

`.gitignore` 已按同一口径排除；在仓库里重跑 build 产生这些目录时也不会误提交。

## 视角参数（别乱改）

目录册的 3D 姿态是相机 orbit 的 CSS 等价式：

```css
#pose { transform: rotateX(var(--tilt)) rotateZ(var(--yaw)); }
```

`--tilt` = 极角 `pol` 本身（`.86rad = 49.27°`），**不是** `90−pol`；横向环绕是 `rotateZ`（书在自身平面内转），**不是** `rotateY`。改错会让书顶边多倾 6.4°、纵深压缩差 16%。见 memory `popup-studio-build-lessons.md`。
