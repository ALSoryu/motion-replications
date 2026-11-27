# Motion Replications · 面向对象（OOP）自媒体动效代码复刻库

基于 **Remotion + React + TypeScript + Zod** 构建的**面向对象参数化动效复刻库**。现已完整复刻工作台 4 大板块评分 Top 5 共 **19 条高质感动效**（文字排版 Top 5 + ScrambleText、信息图解 Top 5、界面演示 Top 5、背景特效 Top 3）。

## 面向对象架构（为自媒体视频快速换元素而生）

所有动效基于统一的 `src/core/` 底层动效对象构建，拒绝硬编码写死：

- **`src/core/themes.ts` (`THEME_PRESETS`)**：统一主题色板对象（`cobaltNeon` / `emeraldDark` / `obsidianMono` / `crimsonEditorial` / `blueprintGreen` / `topographyStone` / `paperLight`），一键换肤。
- **`src/core/StageCanvas.tsx`**：舞台画布对象（统一底色、环境氛围光晕与字体栈）。
- **`src/core/CameraRig.tsx`**：镜头推拉对象（声明式入场缩放与微距特写 `macroPush`）。
- **`src/core/LuminousBorder.tsx`**：旋转流光霓虹边框对象（多层 Bloom + 锥形渐变）。
- **`src/core/OdometerNumber.tsx`**：纵轴数字滚轮对象（用于图表、金额表盘、指标卡片）。
- **`src/core/PointerActor.tsx` + `evaluateWaypoints`**：声明式路径指针对象（只需传 `{ frame, x, y }[]` 关键点）。
- **每条动效独立目录 `src/clips/<slug>/`**：
  - `schema.ts`：按 `content` / `theme` / `camera` / `motion` 分层的 Zod 对象模型
  - `presets.ts`：内置 `referencePreset`（1:1 视觉复刻）+ **`selfMediaPreset`（开箱即用的中文自媒体替换示例）**
  - `<Component>.tsx`：组合核心对象与独立子组件

---

## 全 19 条已复刻清单

### 文字排版（Top 5 + 1）
| Composition | 名称 | 源码目录 | 复刻成品 MP4 |
| :--- | :--- | :--- | :--- |
| `OddLightsCoverflow` | Odd Lights · 红底杂志级 3D 封面流与衬线排版 | [`src/clips/odd-lights-coverflow/`](./src/clips/odd-lights-coverflow/) | [`outputs/odd-lights-coverflow.mp4`](./outputs/odd-lights-coverflow.mp4) |
| `KreaWindowLogo` | Krea · K3 悬浮窗口 3D 字体定版 | [`src/clips/krea-window-logo/`](./src/clips/krea-window-logo/) | [`outputs/krea-window-logo.mp4`](./outputs/krea-window-logo.mp4) |
| `AlloMetricCompare` | Allo · 4.3 MB → 11 KB 极限性能对比排版 | [`src/clips/allo-metric-compare/`](./src/clips/allo-metric-compare/) | [`outputs/allo-metric-compare.mp4`](./outputs/allo-metric-compare.mp4) |
| `GalleryHelixEditorial` | GALLERY HELIX · 暗黑先锋杂志目录与空间视窗 | [`src/clips/gallery-helix-editorial/`](./src/clips/gallery-helix-editorial/) | [`outputs/gallery-helix-editorial.mp4`](./outputs/gallery-helix-editorial.mp4) |
| `SpecimenPoster` | 复古版画标本 · 博物馆级瑞士平面海报排版 | [`src/clips/specimen-poster/`](./src/clips/specimen-poster/) | [`outputs/specimen-poster.mp4`](./outputs/specimen-poster.mp4) |
| `ScrambleText` | 文字排版 · 中心扩散乱码解码文字 | [`src/clips/scramble-text/`](./src/clips/scramble-text/) | [`outputs/scramble-text.mp4`](./outputs/scramble-text.mp4) |

### 信息图解（Top 5）
| Composition | 名称 | 源码目录 | 复刻成品 MP4 |
| :--- | :--- | :--- | :--- |
| `TopographyPoster` | 红日与暗黑等高线 · 3D 地形 Shader 海报信息图 | [`src/clips/topography-poster/`](./src/clips/topography-poster/) | [`outputs/topography-poster.mp4`](./outputs/topography-poster.mp4) |
| `AiThinkingMatrix` | 8 态 AI 思考矩阵 · 点阵微动效状态图鉴 | [`src/clips/ai-thinking-matrix/`](./src/clips/ai-thinking-matrix/) | [`outputs/ai-thinking-matrix.mp4`](./outputs/ai-thinking-matrix.mp4) |
| `MagneticFilings` | 磁力铁屑 · 矢量方向场交互物理图解 | [`src/clips/magnetic-filings/`](./src/clips/magnetic-filings/) | [`outputs/magnetic-filings.mp4`](./outputs/magnetic-filings.mp4) |
| `BlueprintPerspective` | 复古绿底 · 建筑透视网格结构信息图 | [`src/clips/blueprint-perspective/`](./src/clips/blueprint-perspective/) | [`outputs/blueprint-perspective.mp4`](./outputs/blueprint-perspective.mp4) |
| `LineGraph` | 信息图解 · 折线图表路径绘制与数值联动 | [`src/clips/line-graph/`](./src/clips/line-graph/) | [`outputs/line-graph.mp4`](./outputs/line-graph.mp4) |

### 界面演示（Top 5）
| Composition | 名称 | 源码目录 | 复刻成品 MP4 |
| :--- | :--- | :--- | :--- |
| `GachaCapsule` | 3D 玻璃扭蛋仓 · 品牌股票代币物理掉落交互 | [`src/clips/gacha-capsule/`](./src/clips/gacha-capsule/) | [`outputs/gacha-capsule.mp4`](./outputs/gacha-capsule.mp4) |
| `FramerAiPrompt` | Framer · 霓虹流光 AI 对话框打字入场 | [`src/clips/framer-ai-prompt/`](./src/clips/framer-ai-prompt/) | [`outputs/framer-ai-prompt.mp4`](./outputs/framer-ai-prompt.mp4) |
| `TypewriterKeyboard` | 机械复古打字机 · 拟物按键 iPhone 键盘交互 | [`src/clips/typewriter-keyboard/`](./src/clips/typewriter-keyboard/) | [`outputs/typewriter-keyboard.mp4`](./outputs/typewriter-keyboard.mp4) |
| `FintechArcDial` | 暗黑 Fintech 转账 · 弧形精密刻度表盘交互 | [`src/clips/fintech-arc-dial/`](./src/clips/fintech-arc-dial/) | [`outputs/fintech-arc-dial.mp4`](./outputs/fintech-arc-dial.mp4) |
| `SphereGallery3D` | 3D 球面卡片宇宙 · 空间轨道立体画廊 | [`src/clips/sphere-gallery-3d/`](./src/clips/sphere-gallery-3d/) | [`outputs/sphere-gallery-3d.mp4`](./outputs/sphere-gallery-3d.mp4) |

### 背景特效（Top 3）
| Composition | 名称 | 源码目录 | 复刻成品 MP4 |
| :--- | :--- | :--- | :--- |
| `LiquidMetalFlower` | Krea · 液态金属球体形变花瓣 Logo | [`src/clips/liquid-metal-flower/`](./src/clips/liquid-metal-flower/) | [`outputs/liquid-metal-flower.mp4`](./outputs/liquid-metal-flower.mp4) |
| `ParticleOrb3D` | 背景特效 · 3D 粒子能量球空间循环 | [`src/clips/particle-orb-3d/`](./src/clips/particle-orb-3d/) | [`outputs/particle-orb-3d.mp4`](./outputs/particle-orb-3d.mp4) |
| `WarpOverlay` | 背景特效 · 流体扭曲遮罩转场特效 | [`src/clips/warp-overlay/`](./src/clips/warp-overlay/) | [`outputs/warp-overlay.mp4`](./outputs/warp-overlay.mp4) |

---

## 快速本地预览与自媒体 Remix

```bash
npm install
npm run studio
```

在 `src/Root.tsx` 中将任意 Composition 的 `defaultProps` 从 `*ReferencePreset` 切换为 `*SelfMediaPreset`，或在 Remotion Studio 右侧面板直接修改 `content` / `theme` 对象即可实时换文案、换图、换配色并导出 MP4！
