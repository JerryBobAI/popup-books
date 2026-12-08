# popup-books · 立体书房

纸艺立体书的网页版书架 + 翻页式藏书目录册 `index.html`（现藏 5 本：坐井观天 / 日月潭的一天 / 日月潭旋转木马 / 达芬奇手稿 / 望庐山瀑布）。

打开 `index.html` 即是书房首页：左右两本合着的书，单击翻页、双击开书。
在线玩：[onemac.fun/study/popup-books/](https://onemac.fun/study/popup-books/) ｜ 档案页：[onemac.fun/works/popup-books/](https://onemac.fun/works/popup-books/)

## 目录

```
index.html                书房目录册（由 tools/build_flip_index.py 生成）
                          书本与翻页是纯 CSS；书桌层是内联 three.js（见下「书桌 3D 层」）
tools/
  build_flip_index.py     生成 index.html
  check_flip.py           全流程自检（翻页 / 缩放 / 进书 / 返回）
  check_audio.py          声音自检（离线渲染，量翻页声与底噪电平）
  make_flat_covers.py     合成两本书的平面封面 → tools/covers/
  inject_back.py          给书页注入「‹ 书房」返回按钮 + 开场黑场（幂等）
  shot_riyuatan.py        日月潭页面截图验证
01-坐井观天/
  坐井观天.html           可玩的单文件书（自包含，9.3 MB）
  src/                    story.js 等书的源码
  assets/                 build.py 用的成品素材
  dub/                    配音脚本与音色配置
  amb/                    环境音
  film/cues.json          镜头与机关时机
  assets_map.json         素材映射
  *.md                    剧情文档与生图提示词
02-日月潭/                同上（其余 02-日月潭_旋转木马 / 03-达芬奇手稿 / 04-望庐山瀑布 同构）
```

## 书桌 3D 层

目录册的桌面**不是 CSS 渐变仿制品**：`index.html` 底部有一块固定画布 `#desk3d`，内联了 popup-studio 引擎同款 three.js（r128），并原样复用 `engine.js` 的 `deskTex()` / `deskProps()` / 台灯 / 阴影配方——木纹桌面、马克杯、铅笔、纸星星、丝带、浮尘、蒸汽与小书本页面**同源**。CSS 大书本叠在画布之上。

**书本厚度只用与书面共面的页缘窄带**（底缘一条纸页堆叠纹），不做立体侧缘：`rotateX/rotateY` 立起来的片子在 `#stage`（3.16·pw）与 `#book`（1400px）两层 perspective 下会被放大 ~2× 并绕变形原点甩出书外，就是那两片凸出来的白片；这个俯角下真实侧缘只有 3–4px，不做反而干净。

**页角只能切 2–3px**（小书本的页角本来也基本是方的）：`.face` 的外角切到 14px 时，纸页底边变成圆弧，而下面那条页缘带是直的，两者之间会裂开一道楔形缝——改圆角必须同时看底边。

厚度**按实际张数分配**：`render()` 每翻一页写 `--fr-l` / `--fr-r`（左右两叠占整本厚度的比例，`.22` 是两块封板本身的厚度，其余按张数分），`.edge-f` 的高度跟着这两个变量走并带 `.85s` 过渡，所以翻页时能看见纸从右叠挪到左叠。合上态右叠 = 1，翻到最后一页时反过来。左半块只在摊开态存在，出现要等左页落定（延迟 `.6s`），消失则立刻——否则会浮在还没纸的空书位上。

两边是同一台虚拟相机的两种投影，每帧从 CSS 侧读同一组参数（`yawC` / `polC` / `viewScale`）驱动 three 相机，所以拖视角、滚轮缩放时桌面与水杯的透视永远跟书一致：

```
CSS  perspective = 3.16·pw 像素      ⇒  three 焦距 f = 3.16·pw 像素
世界 1 单位 = pw 像素                 ⇒  相机距离 = 3.16 / viewScale
```

`--pw` 由 `#book.offsetWidth/2` 实测（自定义属性 `min()` 在 `getComputedStyle` 里不解析成 px）。书本投影用「只投影不显色」的替身盒（`colorWrite: false` + `castShadow`）投到桌面，开合时跟着缩放。老设备没有 WebGL 时画布自动隐掉，书本照常可翻。

代价：`index.html` 因内联 three.js 由 ~700 KB 涨到 ~1.27 MB（仍是单文件、离线可用）。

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

渲染产物体积大且可重生成，留在 `~/Workspace/Multimedia/Video/popup-books/` 原处：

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

`--tilt` = **俯角 `90° − pol`**（`.86rad = 49.27°` → `40.73°`）。这里是极角，极角从竖直轴量起；直接写极角会陡 8.5°，俯视感过强——2026-11-07 用户实拍对比证伪了旧结论（旧版 README 写的「tilt = pol 本身」已废）。横向环绕是 `rotateZ`（书在自身平面内转），**不是** `rotateY`。

三维相机那边不要跟着「修」：`placeCam()` 里 `polC` 仍是引擎原值 `.86`，两边靠上面那条透视换算对齐，改一个必须同步改另一个。
