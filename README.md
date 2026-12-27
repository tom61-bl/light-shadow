> **Part of the [Visual Atlas](https://github.com/tom61-bl/visual-atlas) 18-Volume Interactive Visual Aesthetics Flagship** ([Open Portal](https://tom61-bl.github.io/visual-atlas/) · [Issue 00 Manifesto](https://tom61-bl.github.io/visual-atlas/manifesto/))

# 光影志 · Light & Shadow (Visual Atlas · Issue 03)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-打开暗房杂志-d6a554?style=for-the-badge)](https://tom61-bl.github.io/light-shadow/)
[![Visual Atlas](https://img.shields.io/badge/Series-Visual%20Atlas%2003%2F18-15120f?style=for-the-badge)](https://github.com/tom61-bl/visual-atlas)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-74b88a?style=for-the-badge)](./LICENSE)
[![Content License: CC BY-SA 4.0](https://img.shields.io/badge/Content-CC%20BY--SA%204.0-9ab8e8?style=for-the-badge)](./LICENSE-CONTENT)

> **你从来没见过物体本身，你见过的全是它弹回来的光。抽掉影子，一栋大楼在视网膜上只剩一张纸。**
>
> **You have never seen an object itself—only the light bouncing off it. Strip away shadow, and a skyscraper collapses into a flat sheet of paper.**

---

## 3 秒看懂为什么值得打开 / Why Open This

- **零安装暗房实验室**：纯前端零构建，点开即玩 6 个物理级交互实验，覆盖从点光源本影/半影、距离平方反比衰减到 Three.js 实时三点布光。
- **一盏台灯拯救烂自拍**：亲手把台灯从翻车证件照平光、恐怖片底光拖到 45° 伦勃朗黄金机位，实时看鼻影、颧骨雕塑、眼神光与光比变化，并一键导出高清 PNG 分享卡。
- **Zero-Build Interactive Darkroom**: Six physics-grounded visual essays—umbra/penumbra geometry, inverse-square falloff, a 1-lamp portrait rescue lab with exportable share cards, and real-time Three.js 3-point sculpting.

<!-- Preview GIF / Screenshot Slot -->
<!-- Replace with recorded darkroom beam & selfie rescue demo GIF -->
<!-- ![Light & Shadow Darkroom Demo](docs/preview-darkroom.gif) -->

---

## 六章高潮编排 / Six-Chapter Interactive Flow

| 章节 / Chapter | 主题 / Topic | 核心交互与物理引擎 / Interactive Lab |
|---|---|---|
| **Cover** | 银盐暗房封面 | GPU `translate3d` 惯性阻尼烛火光束 + 触控闲置漂移 + 离屏自动休眠 |
| **Ch.01** | 硬影如刀，柔影如奶油 | 真实本影/半影几何切割 + 光源尺寸滑块 + `1/d²` 墙面照度剖面曲线 |
| **Ch.02** | 欺骗大脑四百年的体积术 | 明暗五调石膏球 × 卡拉瓦乔暗箱聚光灯双模式 |
| **Ch.03** | **一盏台灯拯救烂自拍** | 翻车平光/底光/顶光 vs 45° 伦勃朗/侧窗柔光 + 实时眼神光/光比诊断 + PNG 分享卡 |
| **Ch.04** | 主光立骨，辅光透气，轮廓抠像 | Three.js r160 实时三维石膏胸像三点布光 + 主辅光比遥测 + 离屏休眠 |
| **Ch.05** | 自然光没有开关，只有时机与测光 | 朝夕色温轨迹 × 逆光点测光剪影/金边 × 高低调像素直方图三联实验 |
| **Ch.06** | 关掉客厅吸顶灯，世界多出三层景深 | 五幕日常布光现场 + 本地存档捕光手实地打卡志 |

---

## Visual Atlas 五部曲导航 / Series Navigation

| 期号 | 刊名 / Issue | 核心主题 / Focus | 在线阅读 / Live |
|---|---|---|---|
| **00** | Visual Atlas 宣言 | 系列总馆与审美坐标系 | [tom61-bl.github.io/visual-atlas](https://tom61-bl.github.io/visual-atlas/) |
| **01** | 字体志 | 笔画、字重、排印与情绪 | [tom61-bl.github.io/font-magazine-v1](https://tom61-bl.github.io/font-magazine-v1/) |
| **02** | 色彩志 | 色相、明度、冷暖与配色系统 | [tom61-bl.github.io/color-atlas](https://tom61-bl.github.io/color-atlas/) |
| **03** | **光影志 (本期)** | 本影半影、人像布光与三点雕塑 | [tom61-bl.github.io/light-shadow](https://tom61-bl.github.io/light-shadow/) |
| **04** | 品牌美学解剖 | 视觉资产拆解与符号系统 | [tom61-bl.github.io/brand-aesthetics-deconstruction](https://tom61-bl.github.io/brand-aesthetics-deconstruction/) |

---

## 本地运行与物理校验 / Local Run & Verification

```bash
# 1. 启动本地静态服务器 / Start local static server
python -m http.server 8000
# 打开 http://localhost:8000

# 2. 校验全部脚本语法 / Syntax check
node --check js/physics.js js/main.js js/ch01-what.js js/ch02-volume.js js/ch03-selfie.js js/ch04-three-point.js js/ch05-natural.js js/ch06-daily.js
```

---

## GitHub 仓库元数据与 Topics 建议 / Repository Metadata

| 字段 / Field | 推荐内容 / Recommended Value |
|---|---|
| **Description** | 光影志 (Visual Atlas 03) — 交互式暗房光学杂志：本影半影物理模拟、一盏台灯自拍急救实验室与 Three.js 三点布光。 |
| **Website** | `https://tom61-bl.github.io/light-shadow/` |
| **Topics** | `visual-atlas`, `photography`, `lighting`, `interactive-essay`, `threejs`, `canvas`, `optics`, `portrait-lighting`, `design-education`, `chinese` |

---

## 双重许可协议 / Dual License

- **代码部分 / Source Code** (`*.html`, `*.css`, `*.js`): [MIT License](./LICENSE)
- **图文与科普内容 / Editorial Copy & Visuals**: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
