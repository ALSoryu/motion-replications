import type { FintechArcDialProps } from './schema';

export const fintechArcDialReferencePreset: FintechArcDialProps = {
  content: {
    recipientName: 'lena.eth',
    recipientAddr: '0x8f3a...c21d',
    currency: 'USDC',
    startBalance: 1284.5,
    targetAmount: 250,
    securityChecks: [
      'lena.eth points to 0x8f3a...c21d',
      'paid 6 times, last in Mar 2024',
      'no lookalikes detected',
      'active on Ethereum',
      'never reported',
    ],
    feeText: 'Ethereum · $0.02 fee · ~12 s',
  },
  theme: {
    background: '#f5f5f7',
    surface: '#141416',
    ink: '#ffffff',
    muted: '#8e8e93',
    accent: '#22c55e',
    accentSecondary: '#3b82f6',
  },
};

/** 自媒体商业/预算/收益拆解替换示例 */
export const fintechArcDialSelfMediaPreset: FintechArcDialProps = {
  content: {
    recipientName: 'creator.pro',
    recipientAddr: 'Monthly ROI · 2026',
    currency: 'USD',
    startBalance: 2400,
    targetAmount: 680,
    securityChecks: [
      '月均广告与商单净增长验证通过',
      'AI 自动化节省 42 小时剪辑工时',
      '零外包成本，全链路单人闭环',
      '单条视频完播率提升 38%',
      '可复用资产持续复利',
    ],
    feeText: 'Verified · 0 人工外包 · 即时生效',
  },
  theme: fintechArcDialReferencePreset.theme,
};
