import type { GalleryHelixProps } from './schema';

export const galleryHelixReferencePreset: GalleryHelixProps = {
  content: {
    masthead: 'GALLERY HELIX',
    subMeta: 'ARCHIVE 2026 / INDEX 01–08',
    items: [
      { code: '01', title: 'Foil parka', category: 'OUTERWEAR', accentA: '#0f2a33', accentB: '#e87924' },
      { code: '02', title: 'Hollow shroud', category: 'TAILORING', accentA: '#231116', accentB: '#dc2626' },
      { code: '03', title: 'Ash coat', category: 'OUTERWEAR', accentA: '#17191c', accentB: '#64748b' },
      { code: '04', title: 'Glass vest', category: 'UTILITY', accentA: '#0f172a', accentB: '#38bdf8' },
      { code: '05', title: 'Carbon cape', category: 'ARCHIVE', accentA: '#1c1917', accentB: '#d97706' },
      { code: '06', title: 'Vapor trench', category: 'OUTERWEAR', accentA: '#13201b', accentB: '#34d399' },
      { code: '07', title: 'Signal shell', category: 'TECHWEAR', accentA: '#1f162e', accentB: '#a855f7' },
      { code: '08', title: 'Obsidian knit', category: 'KNITWEAR', accentA: '#18181b', accentB: '#f43f5e' },
    ],
  },
  theme: {
    background: '#030303',
    surface: '#0b0b0c',
    ink: '#f4f4f5',
    muted: '#6b7280',
    accent: '#ef4444',
    accentSecondary: '#f97316',
  },
};

/** 自媒体专题目录/年度盘点替换示例 */
export const galleryHelixSelfMediaPreset: GalleryHelixProps = {
  content: {
    masthead: 'AI TOOL INDEX',
    subMeta: '2026 年度精选 · 01–06',
    items: [
      { code: '01', title: 'Remotion Studio', category: 'VIDEO', accentA: '#0f2438', accentB: '#38bdf8' },
      { code: '02', title: 'Framer Motion', category: 'UI/UX', accentA: '#22112a', accentB: '#d946ef' },
      { code: '03', title: 'Claude Code', category: 'AGENT', accentA: '#24180f', accentB: '#f97316' },
      { code: '04', title: 'Linear Design', category: 'SYSTEM', accentA: '#121526', accentB: '#6366f1' },
      { code: '05', title: 'Spline 3D', category: 'WEBGL', accentA: '#10241c', accentB: '#10b981' },
      { code: '06', title: 'Raycast Pro', category: 'WORKFLOW', accentA: '#291114', accentB: '#f43f5e' },
    ],
  },
  theme: galleryHelixReferencePreset.theme,
};
