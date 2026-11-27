import { THEME_PRESETS } from '../../core/themes';
import type { TopographyPosterProps } from './schema';

export const topographyPosterReferencePreset: TopographyPosterProps = {
  content: {
    headline: '',
    subline: '',
    showPausePill: false,
  },
  field: {
    contourLevels: 15,
    speed: 1,
    sunRadius: 72,
  },
  theme: THEME_PRESETS.topographyStone,
};

/** 自媒体深度长视频封面/章节卡替换示例 */
export const topographyPosterSelfMediaPreset: TopographyPosterProps = {
  content: {
    headline: 'SYSTEM TOPOLOGY',
    subline: '大模型底层演进图谱 · 01',
    showPausePill: false,
  },
  field: {
    contourLevels: 16,
    speed: 1.1,
    sunRadius: 70,
  },
  theme: THEME_PRESETS.topographyStone,
};
