# popup-books · 目录与命令速查

给一个主题，一步步做出：一本可以在网页上玩的纸艺立体书，和一条逐帧渲染的短片（音效版 + 角色配音版 + 封面）。工作流写在 `SKILL.md`；这里是代码结构和命令。

## 目录

```
engine/        Three.js 纸雕引擎（通用，不随书改）：engine.js core.js post.js shell.html fix_hui.woff2.b64
engine-carousel/ 旋转木马立体书引擎：shell.html（含 /*@DATA@*/ /*@STORY@*/ 标记）
tools/         build.py 打包网页 · prep_assets.py 清理素材 · shoot.py 截图自检 · dub_fish.py Fish Audio 配音（主）· make_dub.py 生成 DashScope 配音脚本（备）
               plan.py 按配音排时间线 · render.py 预览/逐帧/音效/封面 · mix.py 合成两版视频
               旋转木马：build_carousel.py 打包网页+嵌配音 · shoot_carousel.py 截图自检 · plan_carousel.py 配音时间线
styles/visual/ 画面风格库（watercolor-papercraft = 水粉彩铅纸艺）
styles/video/  视频风格库（popup-book = 立体书 · carousel-book = 旋转木马立体书）
reference/     story_contract.md（story.js 怎么写）· voices.md（配音音色：tts-voxcpm 主 + Fish Audio/CosyVoice 备）
templates/     三个大纲 / 故事文件 / 提示词文档的格式，dub_template.py（配音脚本模板）
examples/xiaohongmao/  《小红帽》完整范例：story.js · prompts.md · assets_map.json · dub.json · cues.json
examples/luobodeng-carousel/  《一盏萝卜灯的两千年》旋转木马范例：story.js · cues.json（en + carousel.cue）· dub.json · assets_map.json
```

## 一本书的目录（BOOK_DIR）

```
assets_map.json          素材文件名 → story 里的 key + 尺寸
src/story.js             这本书的一切（照 examples 改）
src/images.js            prep_assets.py 生成
dub/dub.json             配音角色/音色/剧本 → make_dub.py → dub/《书名》_配音.py（用户本地运行）
film/cues.json           台词 → 机关、每页镜头焦点
film/plan.json …         plan.py 生成；frames/ preview/ cover/ sfx.wav voice_track.wav
dist/                    book.html（发布用）· 《书名》.html（离线版）· dev.html · film.html
out/                     《书名》_音效版.mp4 · 《书名》_配音版.mp4 · stems/ · 封面_*.jpg
```

## 命令

```bash
P=<skill 目录>; B=~/Downloads/<书名>   # 工程即交付，输入输出同目录
python3 $P/tools/prep_assets.py 素材.zip $B           # → src/images.js + assets/_sheet.png
python3 $P/tools/build.py $B                          # → dist/（有 voice_out/script.json + mp3 时自动嵌入 window.DUB，点角色播单句、点左页文字板整页连读）
python3 $P/tools/shoot.py $B --phone                  # → shots/_sheet.jpg
python3 $P/tools/dub_fish.py $B                       # Fish Audio 主路径 → voice_out/（--sample 试音 · --only S1-01 补单句）
python3 $P/tools/make_dub.py $B                       # 备选：→ dub/《书名》_配音.py（并 --dry 检查，用户本地跑）
python3 $P/tools/plan.py $B voice_out                 # → film/plan.json voice_track.wav timeline.txt（目录或 zip 都收）
python3 $P/tools/render.py preview $B                 # → film/preview/pv_sheet.jpg（6 帧）
python3 $P/tools/render.py frames $B --max-minutes 100   # 可反复运行，断点续渲
python3 $P/tools/render.py audio $B && python3 $P/tools/render.py cover $B
python3 $P/tools/mix.py $B                            # → out/

# 旋转木马（carousel-book）：素材和配音同上，换这三步，render/mix 共用
python3 $P/tools/build_carousel.py $B --voice voice_out.zip   # → dist/carousel.html · <书名>_旋转木马.html · film.html
python3 $P/tools/shoot_carousel.py $B                 # → shots/_sheet.jpg（全景、翻页中、每页张开）
python3 $P/tools/plan_carousel.py $B voice_out.zip    # → film/plan.json voice_track.wav timeline.txt
```

## 配音对齐冒烟（headless · 网页交付前跑）

Playwright 开 `dist/book.html`，参数 `--autoplay-policy=no-user-gesture-required`；进页后 hook `window.Audio` 构造器计数播报（`window.__plays`）。验证三条路 + 两个坑：

- **合书态首翻点书内**：视口宽 1280 时合书右缘约 x=950，点 (960,400) 落书外会触发轨道旋转而不是翻页，用 (900,380)。**翻 k 次落在第 k 跨页**（第 1 次点开封面=S1），截图循环按这个数落点，别 off-by-one 截错页。
- **点角色**：逐个 tap 坐标点一下，`__plays` +1 且时长指纹对得上该句 ffprobe——`Audio.duration` 恒比 ffprobe 高 0.2–0.3s，按此对齐比较。
- **点文字板**：左页板区多点试击（板坐标先截图校准），应按板上行序整页连读，句长序列与 mp3 时长自洽。
- **自动演示**：点 ▶ 后按页收集播报，主线句齐、无多余句；停止演示立即静音。
- 对不上先查两件事：台词文本逐字一致（引擎按去空白/标点后的文本匹配，曲引号混 ASCII 引号就 match 不上）、`web/tab` 标记对不对（板上句必须有 `tab:true`）。
- 截图核验每页文字板不被场景元素遮挡（板顶随行数升高；V 折长条的斜坡投影处理见 story_contract.md）。

依赖：python3 + numpy pillow scipy playwright（自带 Chromium）、ffmpeg、npm（首次 build 自动装 three@0.128.0 和站酷小薇字体到 ~/.popup-studio）。

## 扩展风格库

- 新画面风格：在 `styles/visual/` 加一个 md，必须有：美术规范表、通用风格后缀、角色设定写法、素材规格、配色示例。引擎不用改（素材都是透明 PNG）。
- 新视频风格：在 `styles/video/` 加一个 md，并说明用哪个引擎；不是立体书的形式（如剪纸皮影、翻翻书）需要新引擎目录 `engine-<name>/`，工具链（plan/render/mix）复用：只要页面提供 `window.__film = {start, step, audio, skip}` 和 `window.FILM_PLAN` 支持。
