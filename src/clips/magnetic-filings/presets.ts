import { THEME_PRESETS } from '../../core/themes';
import type { MagneticFilingsProps } from './schema';

export const magneticFilingsReferencePreset: MagneticFilingsProps = {
  grid: {
    cols: 14,
    rows: 14,
    needleLength: 17,
    fieldMode: 'attract',
  },
  content: {
    caption: '',
  },
  waypoints: [
    { frame: 0, x: 472, y: 392 },
    { frame: 52, x: 355, y: 356 },
    { frame: 105, x: 96, y: 352 },
    { frame: 156, x: 92, y: 348 },
    { frame: 208, x: 226, y: 226 },
    { frame: 261, x: 368, y: 92 },
  ],
  theme: THEME_PRESETS.paperLight,
};

/** 自媒体概念隐喻替换示例（暗黑荧光绿磁场） */
export const magneticFilingsSelfMediaPreset: MagneticFilingsProps = {
  grid: {
    cols: 14,
    rows: 14,
    needleLength: 18,
    fieldMode: 'attract',
  },
  content: {
    caption: 'ATTENTION FIELD · 注意力指向机制',
  },
  waypoints: [
    { frame: 0, x: 80, y: 220 },
    { frame: 90, x: 220, y: 220 },
    { frame: 180, x: 360, y: 120 },
    { frame: 261, x: 220, y: 320 },
  ],
  theme: {
    ...THEME_PRESETS.obsidianMono,
    surface: '#111614',
    ink: '#d9f45f',
    accent: '#d9f45f',
  },
};
