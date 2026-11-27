import type { SpecimenPosterProps } from './schema';

export const specimenPosterReferencePreset: SpecimenPosterProps = {
  content: {
    topColumns: [
      { top: 'ERMAN', bottom: 'XXIV' },
      { top: 'MALAK', bottom: 'XI' },
      { top: 'ARCHIVE', bottom: 'MMXXVI' },
    ],
    leftLabel: { line1: 'NATURALIA', line2: 'ANIMALIA' },
    rightLabel: { line1: 'SPECIMEN', line2: 'NO.001' },
    bottomColumns: [
      { top: 'CAB.01', bottom: 'HALMSTAD' },
      { top: '', bottom: 'HALLAND' },
      { top: 'DR.01', bottom: 'SVERIGE' },
    ],
  },
  theme: {
    background: '#f3f2ed',
    surface: '#f3f2ed',
    ink: '#1a1a18',
    muted: '#6f6d66',
    accent: '#1a1a18',
    border: 'rgba(26, 26, 24, 0.08)',
  },
};

/** 自媒体深度科普/人文专栏开场海报替换示例 */
export const specimenPosterSelfMediaPreset: SpecimenPosterProps = {
  content: {
    topColumns: [
      { top: 'VOL.01', bottom: 'SERIES' },
      { top: 'DESIGN', bottom: 'ARCHIVE' },
      { top: 'EDITION', bottom: 'MMXXVI' },
    ],
    leftLabel: { line1: 'ANATOMY', line2: 'OF MOTION' },
    rightLabel: { line1: 'EPISODE', line2: 'NO.012' },
    bottomColumns: [
      { top: 'CHAPTER', bottom: 'SHANGHAI' },
      { top: '', bottom: 'STUDIO' },
      { top: 'CODE.01', bottom: 'REMOTION' },
    ],
  },
  theme: specimenPosterReferencePreset.theme,
};
