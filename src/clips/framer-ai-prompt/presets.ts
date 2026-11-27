import { THEME_PRESETS } from '../../core/themes';
import type { FramerAiPromptProps } from './schema';

export const framerAiPromptReferencePreset: FramerAiPromptProps = {
  content: {
    headerTitle: 'New Chat',
    placeholder: 'Ask Framer...',
    promptText:
      'Create a sleek black homepage for an AI well-being research lab called Bloom.',
    modelName: 'Opus 4.8',
  },
  theme: THEME_PRESETS.cobaltNeon,
  camera: {
    enableMacroPush: true,
    macroScale: 2.35,
  },
};

/** 自媒体中文替换示例：直接修改 content 与 theme 即可一键换皮出片 */
export const framerAiPromptSelfMediaPreset: FramerAiPromptProps = {
  content: {
    headerTitle: 'AI 创作工作台',
    placeholder: '输入你的创意指令…',
    promptText: '帮我把这段枯燥的数据报告，直接做成苹果发布会级别的动态信息图。',
    modelName: 'Gemini Pro',
  },
  theme: {
    ...THEME_PRESETS.cobaltNeon,
    accent: '#7c3aed',
    accentSecondary: '#c4b5fd',
  },
  camera: {
    enableMacroPush: true,
    macroScale: 2.1,
  },
};
