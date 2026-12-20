# 专属圣诞树 · Christmas Gift Page

一个单文件 HTML 的圣诞祝福网页，用来做**网盘拉新**的资源包：录效果视频引流 → 群里发网盘链接 → 用户下载这个 html 自己做。

> **接手请先读 [HANDOFF.md](HANDOFF.md)**：项目目标是网盘分发（本地离线打开），不是做网站。

- **成品文件（放进网盘的主文件）**：`docs/index.html`（约 2 MB，所有资源已内嵌，可离线双击打开）
- 在线版（可选补充）：开启 GitHub Pages 后访问 `https://<用户名>.github.io/<仓库名>/`

## 功能

| 模块 | 说明 |
|---|---|
| 首页 | 三种玩法卡片（圣诞树 / 水晶球 / 圣诞老人和麋鹿）每 4 秒自动轮播，粒子在三种造型间飞变 |
| 三步制作 | ① 写给 TA（名字、祝福语）② 照片（拍立得相机 / 相册，最多 5 张）③ 挑样子（配色、树顶、点击特效、镭射卡），选择时上方实时预览 |
| 开场 | 粒子拼出 “Merry Christmas + 名字”（手写体），再聚成所选场景 |
| 圣诞树 | 粒子螺旋树，树顶可选星星/爱心/雪花/月亮，拍立得挂在树上 |
| 水晶球 | 玻璃球 + 烫金底座刻名字；球内雪地小镇（房子/圣诞树/雪人，3D 鼓面模型）；摇手机或点击下雪；照片在球内环绕 |
| 圣诞老人 | 麋鹿（红鼻子闪烁）拉雪橇，圣诞老人坐雪橇，礼物；照片挂在绳上 |
| 拍立得相机 | `getUserMedia` 实时取景 + 拍立得滤镜 + 圣诞相框（彩灯/下雪/冬青/丝带，带缩略图预览）+ 橙色日期戳；拍完相纸吐出并显影 |
| 照片编辑 | 50 个贴纸（白边模切风格，可拖动/双指缩放旋转）、6 种胶片滤镜、相框、日期戳 |
| 3D 贺卡 | 场景成形后飞出贺卡 → 翻开 → 手写体逐行写出祝福；收起后变成右上角信封按钮 |
| 镭射卡 | 点照片墙里的照片生成可倾斜的镭射卡（彩虹/闪粉/雪花三种） |
| 许愿 | 愿望变成星星绕场景旋转，点星星看内容 |
| 其他 | 烟花/光波/流星雨、Jingle Bells 合成铃声、录屏模式（自动演示，长按退出） |

## 目录结构

```
src/index.template.html   页面主体（HTML + CSS + JS），含占位符 /*THREE*/ /*GV*/ /*ZMX*/ /*ASSETS*/ /*FORM*/ /*STK*/
src/formations.js         三种粒子造型（树 / 水晶球小镇 / 圣诞老人场景）
assets/stickers.json      贴纸（WebP data URI，分类：圣诞/礼物/甜品）
assets/assets.json        3D 鼓面模型数据：点云 + 颜色贴图 + 深度图（由 Fluent Emoji 生成）
assets/zmx.css            志莽行书离线子集（只含祝福语常用字；联网时从 jsDelivr 加载完整字库）
assets/fonts/             Great Vibes 英文花体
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

仓库 Settings → Pages → Source 选 `Deploy from a branch`，Branch 选 `main`，目录选 `/docs`，保存。几分钟后即可通过 https 链接访问，**手机打开就能直接调用摄像头**。

> 相机说明：Claude 预览、本地 `file://` 打开、部分 App 内置浏览器都会禁止摄像头，页面会自动提示并改用系统相机拍照作为备用。

## 第三方资源与协议

见 [THIRD_PARTY.md](THIRD_PARTY.md)。

## 待办（交给后续开发）

见 [TODO.md](TODO.md)。
