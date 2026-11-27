import type { LiquidMetalFlowerProps } from './schema';

export const liquidMetalFlowerReferencePreset: LiquidMetalFlowerProps = {
  content: {
    petalCount: 5,
    brandCaption: '',
  },
  theme: {
    background: '#060c14',
    surface: '#0f2030',
    ink: '#f5dcc8',
    muted: '#94a3b8',
    accent: '#d8a484',
    accentSecondary: '#fff4eb',
  },
};

/** 自媒体片尾品牌雕塑定版替换示例 */
export const liquidMetalFlowerSelfMediaPreset: LiquidMetalFlowerProps = {
  content: {
    petalCount: 5,
    brandCaption: 'SORYU STUDIO',
  },
  theme: liquidMetalFlowerReferencePreset.theme,
};
