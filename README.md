# popup-books · 立体书房

两本纸艺立体书（《坐井观天》《日月潭的一天》）的网页版 + 翻页式藏书目录册 `index.html`。

打开 `index.html` 即是书房首页：左右两本合着的书，单击翻页、双击开书。

## 目录

```
index.html                书房目录册（由 tools/build_flip_index.py 生成，纯 CSS 无 WebGL）
tools/
  build_flip_index.py     生成 index.html
  check_flip.py           全流程自检（翻页 / 缩放 / 进书 / 返回）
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
```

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
