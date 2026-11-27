# Motion Replications · 动效代码复刻合集

基于 **Remotion + React + TypeScript + Zod** 构建的参数化动效复刻仓库。每条动效均支持通过 `defaultProps` / Zod Schema 一键替换文案、配色、数据点与节奏，并附带高清渲染成品 MP4。

## 已复刻列表

| # | 名称 | 分类 | 分辨率 / 帧率 / 时长 | 源码目录 | 复刻成品视频 |
| :-: | :--- | :---: | :---: | :--- | :--- |
| 1 | **Framer · 霓虹流光 AI 对话框打字入场** | 界面演示 | `1920×1076` · 30fps · 3.2s | [`src/clips/framer-ai-prompt/`](./src/clips/framer-ai-prompt/) | [`outputs/framer-ai-prompt.mp4`](./outputs/framer-ai-prompt.mp4) |
| 2 | **信息图解 · 折线图表路径绘制与数值联动** | 信息图解 | `960×600` · 60fps · 2.4s | [`src/clips/line-graph/`](./src/clips/line-graph/) | [`outputs/line-graph.mp4`](./outputs/line-graph.mp4) |
| 3 | **文字排版 · 中心扩散乱码解码文字** | 文字排版 | `960×600` · 60fps · 6.6s | [`src/clips/scramble-text/`](./src/clips/scramble-text/) | [`outputs/scramble-text.mp4`](./outputs/scramble-text.mp4) |

## 本地预览与 Remix

```bash
npm install
npm run studio
```

在 Remotion Studio 右侧面板可直接修改 Zod 参数（标题、提示词、模型名、主题色、折线节点数值、乱码文案等）实时预览，修改后运行渲染命令导出 MP4：

```bash
# 渲染单条
npm run render:framer
npm run render:linegraph
npm run render:scramble

# 一键渲染全部
npm run render:all
```

## 目录结构

```text
├── src/
│   ├── index.ts
│   ├── Root.tsx
│   └── clips/
│       ├── framer-ai-prompt/   # 霓虹流光 AI 对话框（含微距推拉与打字机）
│       ├── line-graph/         # 暗黑折线图 + 光标联动 + 滚轮数字涨跌徽章
│       └── scramble-text/      # 中心扩散乱码解码动态排版
└── outputs/                    # H.264 渲染成品 MP4
```
