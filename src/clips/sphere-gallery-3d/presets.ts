import { THEME_PRESETS } from '../../core/themes';
import type { SphereGalleryProps } from './schema';

export const sphereGalleryReferencePreset: SphereGalleryProps = {
  content: {
    radius: 196,
    cards: [
      { id: '1', bg: '#f9a8d4', accent: '#65a30d', label: 'KIWI' },
      { id: '2', bg: '#fef08a', accent: '#2563eb', label: 'BLUE' },
      { id: '3', bg: '#c4b5fd', accent: '#facc15', label: 'BOLT' },
      { id: '4', bg: '#d1fae5', accent: '#dc2626', label: 'BERRY' },
      { id: '5', bg: '#fed7aa', accent: '#7c2d12', label: 'CHOC' },
      { id: '6', bg: '#67e8f9', accent: '#e11d48', label: 'SWIRL' },
      { id: '7', bg: '#fecaca', accent: '#991b1b', label: 'MELON' },
      { id: '8', bg: '#fde68a', accent: '#ea580c', label: 'MANGO' },
      { id: '9', bg: '#bbf7d0', accent: '#047857', label: 'MINT' },
      { id: '10', bg: '#e9d5ff', accent: '#7e22ce', label: 'GRAPE' },
      { id: '11', bg: '#bae6fd', accent: '#0369a1', label: 'SODA' },
      { id: '12', bg: '#fbcfe8', accent: '#be185d', label: 'PEACH' },
      { id: '13', bg: '#fef9c3', accent: '#ca8a04', label: 'LEMON' },
      { id: '14', bg: '#fed7aa', accent: '#c2410c', label: 'CREAM' },
      { id: '15', bg: '#fca5a5', accent: '#b91c1c', label: 'CHERRY' },
      { id: '16', bg: '#a7f3d0', accent: '#0f766e', label: 'LIME' },
    ],
  },
  theme: THEME_PRESETS.obsidianMono,
};

/** 自媒体工具/案例宇宙替换示例 */
export const sphereGallerySelfMediaPreset: SphereGalleryProps = {
  content: {
    radius: 205,
    cards: sphereGalleryReferencePreset.content.cards.map((c, idx) => ({
      ...c,
      label: `CASE ${String(idx + 1).padStart(2, '0')}`,
    })),
  },
  theme: THEME_PRESETS.obsidianMono,
};
