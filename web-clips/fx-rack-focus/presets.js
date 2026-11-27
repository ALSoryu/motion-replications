export const PRESETS = {
  reference: {
    bgColor: '#f6f8fb',
    focusPrefix: 'FOCUS',
    cards: [
      { id: 'megaphone', label: 'MEGAPHONE', captionLeft: '01 · 35MM', captionRight: 'Megaphone', zDepth: 0, focusVal: 0, type: 'scoop' },
      { id: 'watering', label: 'WATERING CAN', captionLeft: '02 · 50MM', captionRight: 'Watering can', zDepth: -180, focusVal: -180, type: 'can' },
      { id: 'cone', label: 'TRAFFIC CONE', captionLeft: '03 · 85MM', captionRight: 'Traffic cone', zDepth: -363, focusVal: -363, type: 'cone' },
    ],
  },
  selfMedia: {
    bgColor: '#f6f8fb',
    focusPrefix: '焦点深度',
    cards: [
      { id: 'fg', label: '前景焦点 · F1.4', captionLeft: 'F1.4', captionRight: '前景主体', zDepth: 0, focusVal: 0, type: 'scoop' },
      { id: 'mg', label: '中景过渡 · F2.8', captionLeft: 'F2.8', captionRight: '中景层次', zDepth: -180, focusVal: -180, type: 'can' },
      { id: 'bg', label: '远景拉焦 · F5.6', captionLeft: 'F5.6', captionRight: '远景主体', zDepth: -363, focusVal: -363, type: 'cone' },
    ],
  },
};
