import type { AlloMetricCompareProps } from './schema';

export const alloMetricCompareReferencePreset: AlloMetricCompareProps = {
  content: {
    brandName: 'Allo',
    subtitle: 'A friendly, free, and open source font family.',
    beforeLabel: 'All of Allo',
    beforeValue: '4.3 MB',
    afterLabel: 'Just your Allo',
    afterPrefix: 'from',
    afterValue: '11 KB',
    ctaBefore: 'Download ↓',
    ctaAfter: 'Make yours →',
    secondaryLeft: 'npm i allo-font',
    secondaryRight: 'GitHub',
  },
  theme: {
    background: '#ffffff',
    surface: '#ececeb',
    ink: '#141413',
    muted: '#71717a',
    accent: '#fae115',
    accentSecondary: '#141413',
  },
};

/** 自媒体性能/成本暴降对比模板示例 */
export const alloMetricCompareSelfMediaPreset: AlloMetricCompareProps = {
  content: {
    brandName: 'Turbo',
    subtitle: '一条参数化对比卡，把降本增效讲透。',
    beforeLabel: '传统工作流成本',
    beforeValue: '4.3 小时',
    afterLabel: 'AI 自动化之后',
    afterPrefix: '仅需',
    afterValue: '11 秒',
    ctaBefore: '手动剪辑',
    ctaAfter: '一键渲染 →',
    secondaryLeft: 'Remotion Pipeline',
    secondaryRight: 'GitHub 源码',
  },
  theme: {
    background: '#ffffff',
    surface: '#ececeb',
    ink: '#141413',
    muted: '#71717a',
    accent: '#d9f45f',
    accentSecondary: '#141413',
  },
};
