import type { GachaCapsuleProps } from './schema';

export const gachaCapsuleReferencePreset: GachaCapsuleProps = {
  content: {
    recipient: 'Alex',
    totalDisplay: '$3,218.21',
    summarySub: '5 stocks · 22 shares',
    footerTitle: 'Opens Dec 25, 2026',
    footerSub: 'Last close Nov 25, 2026 · Nasdaq',
    tokens: [
      { ticker: 'KO', name: 'Coca-Cola', shares: '5 shares', color: '#dc2626', textColor: '#ffffff' },
      { ticker: 'NKE', name: 'Nike', shares: '4 shares', color: '#ea580c', textColor: '#ffffff' },
      { ticker: 'DIS', name: 'Disney', shares: '6 shares', color: '#1d4ed8', textColor: '#ffffff' },
      { ticker: 'SPOT', name: 'Spotify', shares: '1 share', color: '#22c55e', textColor: '#052e16' },
      { ticker: 'AAPL', name: 'Apple', shares: '6 shares', color: '#18181b', textColor: '#ffffff' },
    ],
  },
  theme: {
    background: '#f5f5f7',
    surface: '#ffffff',
    ink: '#18181b',
    muted: '#71717a',
    accent: '#2563eb',
    accentSecondary: '#22c55e',
  },
};

/** 自媒体投资/工具包盲盒开箱替换示例 */
export const gachaCapsuleSelfMediaPreset: GachaCapsuleProps = {
  content: {
    recipient: '创作者',
    totalDisplay: '¥9,980',
    summarySub: '5 款核心 AI 工具 · 全年省时 600h',
    footerTitle: '2026 效率工具盲盒已封存',
    footerSub: '随时点击一键解包复用',
    tokens: [
      { ticker: 'AI', name: 'Gemini', shares: '核心引擎', color: '#2563eb', textColor: '#ffffff' },
      { ticker: 'RM', name: 'Remotion', shares: '代码出片', color: '#18181b', textColor: '#d9f45f' },
      { ticker: 'FG', name: 'Figma', shares: '界面设计', color: '#ea580c', textColor: '#ffffff' },
      { ticker: 'NT', name: 'Notion', shares: '知识沉淀', color: '#3f3f46', textColor: '#ffffff' },
      { ticker: 'GH', name: 'GitHub', shares: '源码托管', color: '#16a34a', textColor: '#ffffff' },
    ],
  },
  theme: gachaCapsuleReferencePreset.theme,
};
