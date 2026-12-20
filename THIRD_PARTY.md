# 第三方资源

| 资源 | 用途 | 协议 | 来源 |
|---|---|---|---|
| three.js r147 | 3D 渲染 | MIT | https://github.com/mrdoob/three.js |
| Fluent Emoji 3D（圣诞老人、麋鹿、雪橇、礼物、房子、圣诞树、雪人） | 场景切换时的旧版粒子点云 | MIT © Microsoft | https://github.com/microsoft/fluentui-emoji |
| Great Vibes | 英文花体 | SIL OFL 1.1 | Google Fonts / @fontsource/great-vibes |
| Zhi Mang Xing 志莽行书 | 中文手写体（贺卡、名字） | SIL OFL 1.1 | Google Fonts / @fontsource/zhi-mang-xing |
| WebGLImageFilter 的 polaroid 色彩矩阵 | 拍立得滤镜参数 | MIT © Dominic Szablewski | https://github.com/phoboslab/WebGLImageFilter |
| 贴纸素材（assets/source/sticker-sheet-*.jpg） | 照片贴纸 | 作者自行生成 | — |

说明：
- Jingle Bells 旋律为公有领域，由 WebAudio 实时合成，无音频文件。
- 镭射卡效果为自行实现，未使用 pokemon-cards-css（GPL）代码。
- 贴纸素材中两张疑似他人 IP 的图（一只卡通熊、一个带兔子表情的蛋糕）已排除，见 tools/3_export_stickers.py 的 `skip`。

## 离线手写与示例照片

- [Long Cang 龙藏体](https://github.com/google/fonts/tree/main/ofl/longcang) © 2018 The Long Cang Project Authors，转换为 WOFF2 内嵌，附带 [SIL OFL 1.1](assets/fonts/LongCang-OFL.txt)。
- 三个 GLB 均由本项目 tools/models.mjs 生成，网页使用 Three.js r147 的 GLTFLoader 读取。

- assets/ink.json 是从 [hanzi-writer-data 2.0.1](https://www.npmjs.com/package/hanzi-writer-data/v/2.0.1) 选出的 236 个字，源自 Make Me a Hanzi 和文鼎字型，保留笔画和中线。仅该数据适用 [ARPHIC PUBLIC LICENSE](assets/ARPHICPL.TXT)。原始许可文件内嵌在成品的 arphic-license 下载链接中。
- assets/demo-photos 为项目提供的五张 AI 生成示例照片，人物虚构。
