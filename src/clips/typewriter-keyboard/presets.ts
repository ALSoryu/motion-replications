import type { TypewriterKeyboardProps } from './schema';

export const typewriterKeyboardReferencePreset: TypewriterKeyboardProps = {
  content: {
    typedText: 'TYPEWRITER FEELS SO GOOD!',
    suggestions: ['"type"', 'types', 'typed'],
    deleteKeyColor: '#c81e22',
  },
  theme: {
    background: '#f5f5f7',
    surface: '#e5e7eb',
    ink: '#18181b',
    muted: '#6b7280',
    accent: '#c81e22',
  },
};

/** 自媒体文案敲击特效替换示例 */
export const typewriterKeyboardSelfMediaPreset: TypewriterKeyboardProps = {
  content: {
    typedText: 'CODE IS THE NEW CAMERA.',
    suggestions: ['"code"', 'remotion', 'motion'],
    deleteKeyColor: '#ea580c',
  },
  theme: typewriterKeyboardReferencePreset.theme,
};
