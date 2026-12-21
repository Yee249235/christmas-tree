# 项目书 · 专属圣诞礼物（交接给下一位 AI / 开发者）

> 更新：2026-12-21（Claude）。这份文档取代之前所有交接说明，旧版本在 Git 历史里（`git log -- HANDOFF.md`）。
> **接手第一件事：`git status` 确认工作区干净，`git log --oneline -15` 看最近做了什么。**

---

## 1. 这是什么

一个**单文件、离线可用、手机优先**的圣诞礼物网页。用户放照片、写祝福、选场景（圣诞树 / 水晶球 / 圣诞老人雪橇），生成一份可以拆、可以转、可以许愿的 3D 互动礼物。

**商业用途**：网盘拉新 + 小红书引流。
1. 用这个网页录效果视频，发到抖音或小红书。
2. 观众求同款，引导进群。
3. 群里发网盘链接，用户下载 html 自己做。拉新佣金来自网盘注册和转存。
4. 新渠道：上架**小红书「小工具」**，挂在笔记下面直接玩（见第 5 节）。

**产品是「文件」，不是网站**。衡量标准有三条：视频够不够吸引人；用户下载后能不能在手机上顺利做出来；做完好不好分享。

## 2. 三个产物

| 产物 | 位置 | 用途 | 怎么生成 |
|---|---|---|---|
| 网盘单文件 | `docs/index.html`，复制为 `D:\圣诞\圣诞礼物.html`（约 8 MB） | **主线**：网盘分发，离线双击打开 | `node build.mjs` |
| 小红书小工具包 | `build/xhs/christmas-gift-xhs.zip`（约 5 MB） | 上传到小红书 Builder Hub → 小工具 | `node build.mjs && node tools/build-xhs.mjs` |
| GitHub Pages 在线版 | https://yee249235.github.io/christmas-tree/ | 可选，用来演示。大陆访问不稳定 | push `main` 后自动部署（来源 `main /docs`） |

- `D:\圣诞\圣诞礼物.html` 每次改完都要同步：内容和 `docs/index.html` 完全一致，作者信息为空。旧版备份在 `build/backup-dist/`。
- `D:\圣诞\作者设置.html` 是作者自用工具，用来生成带署名的分发版，不要动。`收礼演示-AI示例.html` 是旧快照，不会自动更新。
- 用户决定：**不搭服务器、不搞香港服务器或备案**，网盘分发能用就行（2026-12-20）。

## 3. 目录与构建

```
src/index.template.html   主页面：HTML + CSS + 主逻辑（约 1400 行，含 /*占位符*/）
src/bootstrap.js          最早执行：读取收到的礼物数据、cleanPage、作者信息、XHS 环境判断
src/share.js / share.html 送礼面板：保存互动 HTML、录屏引导、全屏、收礼拆礼物、小红书保存/发笔记
src/experience.js/.css    成品页交互、送礼面板样式
src/greeting.js/.css      手写贺卡（Long Cang 字体 + ink.json 笔顺）、信纸 7 色、祝福下拉
src/miniatures.js         三个场景的 GLB 加载与动画
src/fabric.js             短绒材质、「看月光雪夜 / 点亮许愿树 / 收一份小礼物」按钮
src/demo.js               首页「试玩」，带 5 张 AI 示例照片
src/formations.js         粒子造型
assets/                   models/*.glb、fonts、ink.json、stickers.json、demo-photos、assets.json
build.mjs                 把上述全部内联成 docs/index.html
tools/build-xhs.mjs       把 docs/index.html 拆成小红书要求的 zip（见第 5 节）
tools/test-*.cjs          回归测试（Playwright）
```

**构建**：`npm i` → `node build.mjs`。three.js 用 r147 UMD（`node_modules/three/build/three.min.js`）内联。

**测试**（每次改完都跑，三个都要通过）：
```
node tools/test-assets.cjs     # 离线字体、GLB
node tools/test-greeting.cjs   # 30 句祝福逐一手写
node tools/test-sharing.cjs    # 5 张照片编辑、导出互动 HTML、拆礼物、我也做
```
需要 Playwright。Windows 上可以设 `BROWSER_CHANNEL=msedge`。测试覆盖不到真实摄像头和真机手感。

## 4. 功能清单（都已完成，接手时必须保留）

**流程**
- 首页三张场景卡：圣诞树·挂满照片和灯 / 水晶球·雪夜小镇 / 圣诞雪橇·麋鹿送礼来。可以试玩示例照片。
- 三步制作：①写给 TA ②照片 ③挑样子。完成后粒子拼出名字开场 → 场景成形 → 手写贺卡飞出。

**3D 与交互**
- 360° 旋转：按住横向拖动接管，松手保留角度和惯性，圣诞树恢复自转。水晶球和雪橇松手 0.7 秒后回到正面。轻点和拖动是分开的。代码在 `spinW`、`endDrag()`、`idleTap()`、`canTurn()`。
- 圣诞树上的照片**在所有阶段都挂在树上跟着树转**（2026-12-21 改，原来选照片时是固定 5 个位置）。
- 成品页的取景会把模型整体放在底部按钮、「看月光…」按钮和提示文字上方（`camTargets()` 的 done 分支）。录屏模式下用满全屏。

**照片**
- 实时取景拍立得（需要 https 或 localhost；`localCamera` 按能力判断，不再按触屏判断）。本地 `file://` 打开时退回系统相机或相册。
- 编辑器：
  - 照片可以在相框内**拖动、双指或滚轮缩放**来调整取景，存在 `photo.crop={z,x,y}`，`cropRect()` / `sqCrop()` 负责裁剪。竖图默认取景偏上。
  - 贴纸面板是**跟手的底部抽屉**：拖动面板、选项卡或贴纸区都能拉高或收起，松手按速度和位置吸附。在贴纸区上滑时先拉高面板，到顶后才滚动。
  - 拍立得卡片按剩余空间自适应（`fit()` + ResizeObserver），白边按 `--pw` 比例计算，不会被切掉。
  - 贴纸 50 个，滤镜、相框、日期戳都有。
- 最多 5 张照片，有照片墙和闪卡。「照片闪卡」选项始终显示。

**祝福与文字**
- 祝福下拉 30 句，分类：全部 / 恋人 / 朋友 / 家人 / 新年。数据在 `BLESS`、`BLESS_TAG`、`BLESS_CAT`，可以自己改写。
- 点屏幕弹出的祝福也是 30 句，洗牌不重复（`RAND` + `nextBless()`）。
- 许愿：30 句「比如」（`WISH`）。每次打开许愿框，以及**每点一次空输入框**都换一句；不打字直接点「许愿」，就用当前那句。
- 许愿星走椭圆轨道，侧向半径按屏幕宽度计算，星星和文字始终在屏幕内（`updWishes()`）。
- **敏感词过滤**（`BAD_WORDS` / `BAD_RE` / `clean()`）：名字、祝福、愿望，以及收到的礼物都会过滤。覆盖脏话、黄赌毒、引流（加微信、网址、7 位以上数字），命中替换成 ♥。字符之间的空格和标点会被忽略。已经避开「生日你快乐」「妈妈的」「大麻烦」这类误伤。

**样式**
- 信纸 7 色：暖金、松绿、冰蓝、樱粉、雪白、星紫、奶咖。
- 点屏特效 7 种 + 随机：光波、烟花、流星、爱心、彩带、雪花、星光（`runFx()` / `particles()`）。

**送礼**
- 「保存互动礼物 .html」：把礼物数据塞进 `parcelData` 槽，生成新文件，朋友打开就是拆礼物页。可选「连同愿望一起送出」。
- 「录视频」：倒数后自动全屏（隐藏地址栏和状态栏）并自动演示，长按 1 秒退出。
- 左上角「全屏录屏」按钮，iPhone Safari 不支持网页全屏，会自动隐藏。

## 5. 小红书小工具版（2026-12-21 新增，已打包，待上架）

**平台规则**（来源：小红书「小工具容器能力清单」 https://miniapp-sandbox.xiaohongshu.com/minitool/doc ）
- 上传 zip，根目录只能有一个 `index.html`。脚本必须是外链 `<script src="./x.js">`，**禁止内联 `<script>` 和 `onclick=`** 这类内联事件。
- 运行时不能联网，资源全部放进包里。
- 禁用的能力：`a[download]` / blob 下载、`requestFullscreen`、剪贴板、`window.open`、`eval`、iframe、外链跳转。
- 可用的能力：`getUserMedia` 摄像头（系统弹窗授权）、`<input type=file>` 选图，以及 `window.xhs.miniTool.*` 接口。我们用到 `writeTempFile`、`saveImageToPhotosAlbum`、`postNote`。
- **12 月 22 日起，上传时必须勾选「相机」权限，否则调用会被拦截。**

**实现方式**
- 不另开分支，同一套代码运行时判断：`const XHS=!!(window.xhs&&window.xhs.miniTool)`，写在 `bootstrap.js`。
- 在 XHS 环境下：
  - 隐藏「保存 .html」「复制打开说明」「连同愿望」「全屏录屏」和作者外链。
  - 显示「保存礼物画面到相册」：`giftPoster()` 生成 1080×1440 海报，包括场景截图、Merry Christmas、祝福、送给/来自，再调用 `saveImageToPhotosAlbum`。
  - 显示「发一篇小红书笔记」：海报加最多 8 张成品照，经 `writeTempFile` 后调用 `postNote`，带标题、正文和话题。
- `tools/build-xhs.mjs` 负责打包：去掉 `parcelData` 槽（`bootstrap.js` 已兼容缺失）；把两个许可证的 data: 下载链接改成 `licenses.json`；6 段内联脚本按原顺序拆成 `js/01.js`～`js/06.js`；再自检内联脚本、内联事件、`javascript:`、`download=`、`eval` / `new Function`。

**已验证**：用 localhost 加模拟的 `window.xhs` 测过：实时取景能用，送礼面板切换正确，保存和发笔记的调用参数正确，全程没有任何外网请求，也没有报错。

**还没做 / 下一步**
1. 用户还没确认小红书账号是否已开通「小工具」权限。真机上传前需要用户登录 Builder Hub。
2. 真机验证：相机授权、保存相册、发笔记、性能（8 MB 资源、WebGL）。
3. 平台建议大资源放 `assets/` 用相对路径引用，不要 base64 内联，否则享受不到静态资源优化（客户端 9.53.3+）。目前 GLB、字体、示例照片仍是 base64 内联在 js 和 css 里，体积约 5 MB zip，能跑。可以优化：`build-xhs.mjs` 把 `MODELS`、`DEMO`、字体拆成文件，再用 `fetch('./assets/...')` 加载。注意：网盘版仍必须保持单文件。
4. 可选：`share({type:'card'})` 分享卡片、`setKeepScreenOn` 录屏时保持常亮、云存储做「礼物链接」（内测接口，单条 64KB，照片放不下，只能存文字和设置）。

## 6. 工作约定（重要）

- **只做用户点名的需求**。用户预算有限，不要顺手重构、换框架或改别的部分。用户曾经因为被改了没要求改的东西而生气。
- **Git**：改之前 `git status` 必须干净；一个需求一个提交，提交信息用中文写清楚改了什么。出问题用 `git revert <提交>` 单独撤回，**不要用 GitHub 或旧版本覆盖本地**，也不要 reset 或清理未跟踪文件。生成物 `docs/index.html` 单独提交，信息写「重新构建 docs/index.html」。
- **换行符**：源文件里 CRLF 和 LF 混用，编辑时要保持原样（`git config core.autocrlf false`）。整文件重写会造成全文件 diff。
- **构建产物不要手改**：只改 `src/`、`assets/`，然后重新构建。
- 本地仓库在 `D:\圣诞\christmas-tree`，远端 https://github.com/Yee249235/christmas-tree （目前**公开**）。用户担心源码被盗用，已建议改成私有；改成私有后 GitHub Pages 会失效，网盘版不受影响。用户还没决定。
- 用户在手机上看效果，常用浏览器带地址栏（国产浏览器）。**不要让用户在 claude.ai 的旧预览页里测**：那个版本旧，而且禁止下载和摄像头。

## 7. 已知问题与待办

**待用户决定**
- [ ] 分发版要不要做 JS 混淆。这只能提高门槛，浏览器代码无法完全防看。
- [ ] GitHub 仓库是否改为私有。
- [ ] 小红书版是否上架，账号权限是否已开通。

**待真机验证**
- [ ] 各浏览器本地打开 html：iOS Safari、安卓 Chrome、夸克、UC、系统自带浏览器。网盘 App 内预览大概率不跑 JS，教程里要写「先下载，再用浏览器打开」。
- [ ] 第二次快门、切换镜头、拒绝权限、连拍 5 张后释放摄像头（`startCam` / `closeStream` / `keepShot`）。
- [ ] 中低端安卓帧率。可以考虑 FPS 低于 30 时自动降粒子数和 `setPixelRatio`。
- [ ] 国产浏览器是否允许网页全屏。
- [ ] 360° 拖动的真机手感：灵敏度在 `pointermove` 的 `Math.PI*1.8/...`，自转速度在 `.3`。

**资源包（网盘里放什么，还没做）**
```
圣诞礼物网页/
├── 圣诞礼物.html            ← docs/index.html
├── 使用教程（图文/视频）    ← 先下载再用浏览器打开、拍照、保存、录屏
├── 效果演示.mp4
└── 圣诞贴纸素材包/（可选）
```
视频和文案里不要直接放网盘名或链接，只在群里发。

**体验 / 代码（低优先级）**
- [ ] 贴纸边缘（第二张素材图）可以重新抠图。
- [ ] `index.template.html` 太大，以后可以拆模块，但仍要输出单文件。没有用户要求不要做。
- [ ] three.js r147 较旧，为了 UMD 单文件内联才用它。

## 8. 关键代码位置速查（src/index.template.html，除非另注）

| 功能 | 位置 |
|---|---|
| 粒子造型切换 | `setFormation()`（formations.js） |
| 取景 | `camTargets()` / `fitRegion()` |
| 旋转 | `spinW`、`canTurn()`、`endDrag()`、`idleTap()`、loop 里的 rotY 段 |
| 树上照片位置 | `PT[]` 计算段（idle 旧固定槽位已用 `if(false)` 停用，保留作参考） |
| 照片裁剪 / 滤镜 / 合成 | `cropRect()`、`sqCrop()`、`applyFilter()`、`renderDec()` |
| 编辑器 | `openEditor()`、`drawBase()`、`photoStart()` / `photoMove()` / `setCrop()`、底部抽屉段 |
| 贴纸 | `drawStk()`、`select()`、`#sgrid` |
| 祝福 / 点屏祝福 / 许愿 | `BLESS*`、`RAND` + `nextBless()`、`WISH` + `nextWishIdea()`、`makeWish()`、`updWishes()` |
| 敏感词 | `BAD_WORDS`、`BAD_RE`、`clean()`、document 级 input 捕获监听 |
| 点屏特效 | `FX`、`runFx()`、`particles()`、`surprise()` |
| 相机 | `localCamera`、`openCam()`、`startCam()`、`camHelp()` |
| 送礼 / 收礼 / 全屏 / 小红书 | `src/share.js`：`saveGift()`、`receiveGift()`、`fsOn()`、`giftPoster()`、`if(XHS){...}` |
| 贺卡 | `src/greeting.js`；信纸样式在 `src/greeting.css` |

## 9. 最近的提交（新的在上）

```
6e487ad / 6500be8  成品页模型放在底部按钮上方，不挡水晶球底座的字
557ece6 / 0db127c  许愿：每点一次空输入框换一句「比如」
d5c00d1 / cbf67bc  全屏录屏按钮 + 录视频时自动全屏
1ea13d0 / 98768a4  编辑器跟手抽屉、许愿 30 句 + 椭圆轨道、树上照片随树转、敏感词过滤
74a339e / e196708  照片拖动缩放取景、贴纸面板展开、提示语上移
42210a0           触屏电脑实时取景修复
… 更早：360° 旋转、祝福下拉 30 句、卡片改名、信纸 7 色、特效 7 种、闪卡始终显示
43f941e           Codex 交接时的原样快照
```
（本轮小红书适配的提交见 `git log`。）
