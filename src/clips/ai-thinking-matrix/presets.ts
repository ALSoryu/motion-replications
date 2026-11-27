import type { AiThinkingMatrixProps } from './schema';

export const aiThinkingMatrixReferencePreset: AiThinkingMatrixProps = {
  content: {
    states: [
      { label: 'Thinking', pattern: 'thinking' },
      { label: 'Searching', pattern: 'searching' },
      { label: 'Exploring', pattern: 'exploring' },
      { label: 'Deciding', pattern: 'deciding' },
      { label: 'Generating', pattern: 'generating' },
      { label: 'Extracting', pattern: 'extracting' },
      { label: 'Accelerating', pattern: 'accelerating' },
      { label: 'Defining', pattern: 'defining' },
    ],
    spotlightIndices: [1, 3, 6],
  },
  theme: {
    background: '#000000',
    surface: '#0a0a0a',
    ink: '#ffffff',
    muted: '#9ca3af',
    accent: '#ffffff',
    accentSecondary: '#52525b',
  },
};

/** 自媒体 AI Agent 工作流中文状态替换示例 */
export const aiThinkingMatrixSelfMediaPreset: AiThinkingMatrixProps = {
  content: {
    states: [
      { label: '深度思考', pattern: 'thinking' },
      { label: '全网检索', pattern: 'searching' },
      { label: '发散探索', pattern: 'exploring' },
      { label: '策略决策', pattern: 'deciding' },
      { label: '代码生成', pattern: 'generating' },
      { label: '要点提炼', pattern: 'extracting' },
      { label: '并行加速', pattern: 'accelerating' },
      { label: '精准定稿', pattern: 'defining' },
    ],
    spotlightIndices: [0, 3, 4],
  },
  theme: {
    background: '#000000',
    surface: '#0a0a0a',
    ink: '#f8fafc',
    muted: '#a1a1aa',
    accent: '#d9f45f',
    accentSecondary: '#3f3f46',
  },
};
