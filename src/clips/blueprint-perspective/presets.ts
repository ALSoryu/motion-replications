import { THEME_PRESETS } from '../../core/themes';
import type { BlueprintPerspectiveProps } from './schema';

export const blueprintPerspectiveReferencePreset: BlueprintPerspectiveProps = {
  content: {
    hudText: 'SLANT 0.0°   MIN ×0.25   MAX ×3.20',
    glyphsTop: ['A', 'F', 'G'],
    glyphsBottom: ['H', 'E', 'S'],
  },
  motion: {
    cycles: 3,
    maxFanDeg: 42,
  },
  theme: THEME_PRESETS.blueprintGreen,
};

/** 自媒体科技架构蓝图风替换示例 */
export const blueprintPerspectiveSelfMediaPreset: BlueprintPerspectiveProps = {
  content: {
    hudText: 'ARCH 2.0   GRID 8×6   SCALE ×3.20',
    glyphsTop: ['A', 'I', 'X'],
    glyphsBottom: ['P', 'R', 'O'],
  },
  motion: {
    cycles: 2,
    maxFanDeg: 40,
  },
  theme: {
    ...THEME_PRESETS.blueprintGreen,
    background: '#0f3d5e',
    surface: '#144c75',
  },
};
