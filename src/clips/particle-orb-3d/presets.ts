import type { ParticleOrbProps } from './schema';

export const particleOrbReferencePreset: ParticleOrbProps = {
  content: {
    shellParticles: 280,
    coreParticles: 240,
    caption: '',
  },
  theme: {
    background: '#080d0c',
    surface: '#0d1514',
    ink: '#e2f2f0',
    muted: '#64748b',
    accent: '#5eead4',
    accentSecondary: '#38bdf8',
  },
};

/** 自媒体 AI 助手态视觉循环替换示例 */
export const particleOrbSelfMediaPreset: ParticleOrbProps = {
  content: {
    shellParticles: 300,
    coreParticles: 260,
    caption: 'NEURAL CORE · ACTIVE',
  },
  theme: {
    ...particleOrbReferencePreset.theme,
    accent: '#d9f45f',
    accentSecondary: '#34d399',
  },
};
