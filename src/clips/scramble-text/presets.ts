import { THEME_PRESETS } from '../../core/themes';
import type { ScrambleTextProps } from './schema';

export const scrambleTextReferencePreset: ScrambleTextProps = {
  content: {
    text: 'Stagger',
    subtitle: '',
    glyphSet: '■□◇░▒▓█†‡※@#$%&!()[]{}~.-`',
  },
  style: {
    fontSize: 52,
    waves: 3,
    staggerPerStep: 5.5,
  },
  theme: THEME_PRESETS.obsidianMono,
};

/** 自媒体章节标题替换示例 */
export const scrambleTextSelfMediaPreset: ScrambleTextProps = {
  content: {
    text: 'CHAPTER 01',
    subtitle: 'AI 工作流底层拆解',
    glyphSet: '■□◇░▒▓█†‡※@#$%&!()[]{}~.-`',
  },
  style: {
    fontSize: 58,
    waves: 2,
    staggerPerStep: 5,
  },
  theme: THEME_PRESETS.obsidianMono,
};
