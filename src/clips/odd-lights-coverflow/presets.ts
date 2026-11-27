import { THEME_PRESETS } from '../../core/themes';
import type { OddLightsProps } from './schema';

export const oddLightsReferencePreset: OddLightsProps = {
  content: {
    brandLeft: 'Odd',
    brandItalic: 'Lights',
    catalogTag: 'NO. 01 — ARCHIVE',
    cards: [
      { id: 'c1', title: 'Crimson Dome', accentColor: '#c81e22', shape: 'dome' },
      { id: 'c2', title: 'Studio Spot', accentColor: '#d9d5cc', shape: 'desk' },
      { id: 'c3', title: 'Traffic Cone', accentColor: '#ea580c', shape: 'cone' },
      { id: 'c4', title: 'Pleated Sun', accentColor: '#eab308', shape: 'pleated' },
      { id: 'c5', title: 'Origami Blue', accentColor: '#3b6ea5', shape: 'origami' },
      { id: 'c6', title: 'Blush Shell', accentColor: '#e5989b', shape: 'oval' },
      { id: 'c7', title: 'Obsidian Arc', accentColor: '#27272a', shape: 'minimal' },
    ],
  },
  theme: THEME_PRESETS.crimsonEditorial,
};

/** 自媒体好物/作品集展示替换示例 */
export const oddLightsSelfMediaPreset: OddLightsProps = {
  content: {
    brandLeft: 'Design',
    brandItalic: 'Picks',
    catalogTag: '2026 TOP 07',
    cards: oddLightsReferencePreset.content.cards,
  },
  theme: {
    ...THEME_PRESETS.crimsonEditorial,
    background: '#141413',
  },
};
