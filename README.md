# Motion Replications Monorepo (Multi-Engine High-Craft Edition)

面向自媒体视频制作的高精度动效复刻仓库：不局限于单一工具，针对不同视觉风格采用最适合的前端图形引擎（**WebGL2 GLSL 实时着色器 / 3D SDF 光线步进 / GPU 20,000 微粒系统 / Three.js PBR 玻璃与棚拍渲染 / HTML5+CSS3 微距镜头 / Remotion**），并全面坚持**面向对象封装 + `presets.js` 一键换皮架构**。

---

## 核心架构

### 1. `web-clips/` — 极限画质原生 WebGL2 / Three.js / GLSL 旗舰动效引擎（7 个旗舰重制版）

所有旗舰高阶动效均封装为独立面向对象的 Scene 类，并通过 `scripts/render-web.mjs` 驱动 ARM64 Headless Chromium（Metal ANGLE WebGL2 硬件加速）逐帧确定性渲染为 `CRF 15` 电影级 H.264 MP4：

| Slug | 名称 | 核心图形引擎 | 视觉亮点 |
| --- | --- | --- | --- |
| `topography-poster` | 3D 地形线条海报 | **WebGL2 GLSL 3D Raymarching** | 真实 3D 雕塑经度等高线透视压缩、下缘点阵消融、双半调圆点板遇地形变珊瑚红、Riso 颗粒朱红太阳 |
| `liquid-metal-flower` | 液态玫瑰金花朵 | **WebGL2 GLSL 3D SDF 光线步进** | 96 步真实 3D 液态水银/玫瑰金花瓣融合、商业摄影柔光箱 HDRI 反射、菲涅尔白边、光滑地面倒影与光学眩光 |
| `particle-orb-3d` | 3D 微粒球核形变 | **WebGL2 GPU 22,700 点精灵着色器** | 13,500 壳层波浪微粒 + 2,400 外晕尘埃 + 6,800 青色核心粒子（原子轨道 ↔ 3D 分层数据栈丝滑形变） |
| `ai-thinking-matrix` | 8 态 3D 球面 AI 矩阵 | **WebGL2 GLSL 3D 球面棋盘着色器** | 8 个独立 3D 鱼眼球面棋盘微图标，各有独立旋转/扫描/顿挫算法 + 文字微光流扫 |
| `framer-ai-prompt` | Framer AI 钴蓝电弧输入框 | **WebGL2 SDF 光学辉光 + HTML5 微距相机** | 4 层物理指数衰减钴蓝/青白电弧边框与 3.15x 微距推拉镜头 1:1 世界坐标同步 |
| `gacha-capsule` | 3D 扭蛋胶囊与实体硬币 | **Three.js 3D PBR 玻璃 + 镜面反射** | `RoomEnvironment` 棚拍反射、菲涅尔边缘透明玻璃罩、宝蓝金属领圈、5 枚带滚花银边 3D 硬币真实堆叠与地面倒影 |
| `odd-lights-coverflow` | 奇趣台灯 3D 封面流 | **Three.js 3D 棚拍台灯 + 透视画廊** | 运行时离屏 3D 棚拍 8 盏标志性设计台灯（毛绒红灯/交通锥/百褶灯/包豪斯漏斗灯等），呈 V 形透视封面流滚动 |
| `bezier-curve-editor` | AI 剪辑贝塞尔变速曲线 | **High-DPI Canvas2D + 暗黑专业参数面板** | 洋红发光曲线与控制手柄实时联动、7 色预设、实时数值框与吸附热区可视化（AI 剪辑变速教学利器） |
| `gallery-film` | AI 分镜拉片 3D 电影封面流 | **Three.js 3D 宽银幕电影画廊 + 场记 HUD** | 宽银幕 3D V 形透视分镜流 + 右上角场记板 + 底部 6×2 镜头时间码索引表（AI 视频拉片对比专用） |
| `curtains-pixels` | AI 章节转场像素矩阵切屏 | **WebGL2 GLSL 交错像素块幕布着色器** | 黑黄巨字章节页 + 16×10 像素矩阵有机波浪擦除转场 + 底部导航胶囊点击（章节切屏 & 扩散去噪隐喻） |
| `vgpu-uniforms` | AI 向量空间七彩粒子环 | **WebGL2 GPU 16,000 光谱 3D 粒子环** | 倾斜 3D 环形彩虹粒子星云 + 动态倍速 Uniform 调速与左下角倍率角标（AI 科普向量空间/Token 流） |
| `fx-rack-focus` | AI 运镜光学拉焦景深演示 | **Three.js 3D 棚拍 + 光学散景拉焦引擎** | 前/中/后景三层真实高斯散景动态变焦 + 底部 `FOCUS` 焦距读数与镜头焦段切换（AI 视频运镜教学） |
| `carousel-progress-scrubber` | AI 智能切片时间轴预览条 | **High-DPI 多镜头时间轴 + 吸附滑块** | 多画幅视频切片横排滑动 + 底部高光进度条拖拽联动（AI 自动剪辑 / 切片教学演示） |
| `multi-state-badge` | AI 任务状态多态胶囊 | **物理弹簧布局微交互 + 暗黑点阵底纹** | `Start → Processing → Done` 弹性自适应宽度胶囊、旋转加载弧与对勾绘制（AI 工作流万能 HUD 贴纸） |
| `gallery-barrel` | AI 风格对比墙 3D 圆柱环幕 | **Three.js 3D 弧形圆柱环幕画廊** | 8 张带真实圆柱曲率的圆角高光素材卡 360° 立体环绕（AI 多风格滤镜 / 多模型出图对比墙） |
| `three-tsl` | AI 扩散去噪炭笔点画 Shader | **WebGL2 GPU 16,500 点画形变着色器** | 炭黑与朱红 3D 点画球体 ↔ 45° 斜线木刻版画粒子群湍流形变（Diffusion 扩散加噪/去噪视觉隐喻） |
| `color-picker` | AI 调色控制霓虹色轮 | **High-DPI Canvas2D 发光光谱花瓣色轮** | 12 瓣重叠光谱色轮 + 磨砂放大镜悬停高亮 + 动态虹彩外环（AI 视频调色/LUT 控制教学） |
| `now-playing` | AI 配音/配乐动态播放卡片 | **iOS 弹性抽屉卡片 + 霓虹封面绘制** | 暗黑雨夜封面播放卡片、进度条推进与顶部下拉弹性收起/展开（ElevenLabs / Suno 音频教学演示） |
| `collision-hover-grid` | AI 注意力矩阵波纹扫频 | **High-DPI Canvas2D 20×20 物理拖尾矩阵** | 深灰 20×20 像素矩阵随指针扫过激发高亮衰减彗星拖尾（Transformer Attention 注意力矩阵科普） |

#### 一键渲染与自媒体换皮用法

```bash
# 1. 渲染 1:1 复刻原版 (preset=reference)
node scripts/render-web.mjs topography-poster
node scripts/render-web.mjs liquid-metal-flower
node scripts/render-web.mjs particle-orb-3d
node scripts/render-web.mjs ai-thinking-matrix
node scripts/render-web.mjs framer-ai-prompt
node scripts/render-web.mjs gacha-capsule
node scripts/render-web.mjs odd-lights-coverflow

# 或一次全部渲染 7 个 WebGL2 / Three.js 旗舰动效：
npm run render:web:all

# 2. 一键切换为中文自媒体换皮版 (preset=selfMedia)
node scripts/render-web.mjs framer-ai-prompt --preset=selfMedia
node scripts/render-web.mjs ai-thinking-matrix --preset=selfMedia
node scripts/render-web.mjs gacha-capsule --preset=selfMedia
```

每个 `web-clips/<slug>/` 目录均采用统一面向对象结构：
- `meta.json`：分辨率、帧率、帧数、对应素材 ID 与引擎元数据
- `presets.js`：结构化配置对象（内置 `reference` 原版与 `selfMedia` 自媒体中文示例，改文案/配色/素材无需碰着色器或动画逻辑）
- `Scene.js`：面向对象场景类（暴露确定性 `renderFrame(frame, totalFrames, fps)` 接口）
- `index.html`：支持浏览器直接预览（`?preset=selfMedia`）与无头逐帧导出

---

### 2. `src/` — Remotion 面向对象可复用组件库（19 个动效全覆盖）

- `src/core/`：通用面向对象图元（`StageCanvas`、`CameraRig`、`LuminousBorder`、`OdometerNumber`、`PointerActor`、`themes`、`math`）
- `src/compositions/`：覆盖 Typography / Information / Interface / Effects 四大板块 Top 5 全部 19 个动效
- `npm run studio` 启动 Remotion Studio 实时调试，或 `npm run render:all` 渲染 Remotion 合集

---

## 输出产物 (`outputs/`)

所有已渲染的高清 H.264 MP4 均位于 `outputs/`，其中上述 7 个旗舰高阶动效已升级为 WebGL2 GLSL / Three.js 3D PBR 渲染版并同步绑定到本地 Motion Workbench 双屏对比播放器。
