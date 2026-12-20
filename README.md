# 专属圣诞树 · Christmas Gift Page

一个单文件 HTML 的圣诞祝福网页，用来做**网盘拉新**的资源包：录效果视频引流 → 群里发网盘链接 → 用户下载这个 html 自己做。

> **接手请先读 [HANDOFF.md](HANDOFF.md)**：项目目标是网盘分发（本地离线打开），不是做网站。

- **成品文件（放进网盘的主文件）**：`docs/index.html`（约 8 MB，核心素材已内嵌，可离线运行）
- 在线版（可选补充）：开启 GitHub Pages 后访问 `https://<用户名>.github.io/<仓库名>/`

## 制作完成后怎么送给朋友

- 在照片下方直接换滤镜、选相框、加礼物贴纸或预览三种闪卡。编辑完成后点「送给 TA」。
- 互动版会保存一个独立 HTML，含成品照片、祝福和场景设置。愿望默认不打包。请只发给指定收礼人，提醒对方下载后用浏览器打开。收礼人点「我也做」可新建空白礼物。
- 视频版需要手动开启和停止系统录屏。网页负责倒计时和自动演示，长按可提前退出。
- 分发前用 tools/author.html 打开空白制作页，填公开联系方式或 HTTPS 主页，下载带作者的版本。也可直接配置 author.json 再构建。默认隐藏联系方式。
- 在项目根目录使用 Playwright 运行 node tools/test-sharing.cjs 可离线验证五张照片编辑、导出、拆礼物和重新制作。

## 功能

| 模块 | 说明 |
|---|---|
| 首页 | 可用 5 张 AI 示例照片试玩闪卡，退出后恢复原照片。三种玩法卡片（圣诞树 / 水晶球 / 圣诞老人和麋鹿）每 4 秒自动轮播，粒子在三种造型间飞变 |
| 三步制作 | ① 写给 TA（名字、祝福语）② 照片（拍立得相机 / 相册，最多 5 张）③ 挑样子（配色、树顶、点击特效、镭射卡），选择时上方实时预览 |
| 开场 | 粒子拼出 “Merry Christmas + 名字”（手写体），再聚成所选场景 |
| 圣诞树 | 粒子聚合成分层的 GLB 雪松，带灯串、珍珠、礼物和蝴蝶结，树顶可选星星/爱心/雪花/月亮，拍立得挂在树上 |
| 水晶球 | 玻璃球 + 烫金底座刻名字；球内雪地小镇（独立 GLB 木屋、远村、雪松、木桥与雪人）；摇手机或点击下雪；照片在球内环绕 |
| 圣诞老人 | 麋鹿（红鼻子闪烁）拉雪橇，全身圣诞老人坐在雪橇上挥手，礼物；照片挂在绳上 |
| 拍立得相机 | `getUserMedia` 实时取景 + 拍立得滤镜 + 圣诞相框（彩灯/下雪/冬青/丝带，带缩略图预览）+ 橙色日期戳；拍完相纸吐出并显影 |
| 照片编辑 | 50 个贴纸（白边模切风格，可拖动/双指缩放旋转）、6 种胶片滤镜、相框、日期戳 |
| 3D 贺卡 | 场景成形后飞出贺卡 → 翻开 → 按称呼、正文、落款、日期依次书写。五种祝福可改写，支持暖金、松绿、冰蓝信纸，第一步可直接预览；收起后变成右上角信封按钮 |
| 镭射卡 | 点照片墙里的照片生成可倾斜的镭射卡（彩虹/闪粉/雪花三种） |
| 许愿 | 愿望变成星星绕场景旋转，点星星看内容 |
| 其他 | 烟花/光波/流星雨、Jingle Bells 合成铃声、录屏模式（自动演示，长按退出） |

## 目录结构

```
src/index.template.html   页面主体（HTML + CSS + JS），含占位符 /*THREE*/ /*GV*/ /*ZMX*/ /*ASSETS*/ /*FORM*/ /*STK*/
tools/models.mjs          从几何体制作三份独立的 GLB 场景
assets/models/*.glb       离线小镇、圣诞树、老人雪橇模型
src/miniatures.js         模型解析、实例化批量渲染、材质、炊烟与角色动作
src/greeting.js           贺卡排版、笔画动画与重播
src/greeting.css          贺卡与制作面板样式
src/demo.js               首页五张 AI 示例照片试玩
assets/ink.json           236 个汉字的离线笔顺数据，未收录字符逐字显示
src/formations.js         三种粒子造型（树 / 水晶球小镇 / 圣诞老人场景）
assets/stickers.json      贴纸（WebP data URI，分类：圣诞/礼物/甜品）
assets/assets.json        粒子过渡点云及旧版素材，构建时剔除旧版颜色图和深度图
assets/zmx.css            备用志莽行书离线子集
assets/fonts/             Long Cang 龙藏手写体和 Great Vibes 英文花体
assets/source/            素材原图（贴纸素材图、Fluent 3D 图）
tools/*.py                素材处理脚本（抠图、拆分贴纸、加白边、生成 3D 资源），路径需按实际调整
build.mjs                 把所有内容内联成 docs/index.html
docs/index.html           构建产物（GitHub Pages 从这里发布）
```

## 开发

```bash
npm install        # 安装 three@0.147.0（使用 r147 的 UMD 构建 three.min.js）
npm run build      # 生成 docs/index.html
```

改动后在本地用 `npx serve docs` 打开（相机必须在 https 或 localhost 下才能用）。

## 可选：在线版（GitHub Pages）

仓库 Settings → Pages → Source 选 `Deploy from a branch`，Branch 选 `main`，目录选 `/docs`，保存。几分钟后即可通过 https 链接访问，实时相机仍需浏览器支持和用户授权。

> 手机本地打开优先走系统拍照或相册。浏览器或网盘预览是否能执行脚本和调用拍照仍需真机确认。

## 场景和手写字
修改模型后执行 `node tools/models.mjs`，再执行 `node build.mjs`。仅修改排版或交互时可直接执行后者。三个 GLB 可以单独打开查看，玻璃球、底座、飘雪、照片和特效由网页动态生成。内置模型使用基础色和约定的节点名，导入带纹理或骨骼的第三方模型需要另行适配。

贺卡用龙藏体生成字形，用已有的汉字中线数据估算笔画显现时间，连笔处可能和手写轨迹略有差异。没有笔顺数据的字按顺序整字显示。

## 贺卡回归检查

已安装 Playwright 和 Chromium 时，在仓库根目录运行 `node tools/test-greeting.cjs`。使用 Edge 时设置环境变量 `BROWSER_CHANNEL=msedge`。检查断网状态下的书写顺序、重播、五条预设、减少动态效果和小屏长文本布局。

## 第三方资源与协议

见 [THIRD_PARTY.md](THIRD_PARTY.md)。

## 待办（交给后续开发）

见 [TODO.md](TODO.md)。
