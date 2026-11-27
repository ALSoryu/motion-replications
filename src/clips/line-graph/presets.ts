import { THEME_PRESETS } from '../../core/themes';
import type { LineGraphProps } from './schema';

export const lineGraphReferencePreset: LineGraphProps = {
  content: {
    title: '',
    suffix: '%',
    points: [
      { x: 74, y: 214, delta: -42 },
      { x: 170, y: 264, delta: -73 },
      { x: 272, y: 198, delta: -30 },
      { x: 368, y: 216, delta: -18 },
      { x: 472, y: 162, delta: 72 },
      { x: 572, y: 98, delta: 88 },
    ],
  },
  theme: THEME_PRESETS.emeraldDark,
};

/** 自媒体中文数据复盘示例：可直接换标题、数据点与主题色 */
export const lineGraphSelfMediaPreset: LineGraphProps = {
  content: {
    title: '频道完播率周趋势',
    suffix: '%',
    points: [
      { x: 74, y: 220, delta: -24 },
      { x: 170, y: 256, delta: -48 },
      { x: 272, y: 192, delta: 12 },
      { x: 368, y: 170, delta: 36 },
      { x: 472, y: 132, delta: 85 },
      { x: 572, y: 84, delta: 94 },
    ],
  },
  theme: THEME_PRESETS.emeraldDark,
};
