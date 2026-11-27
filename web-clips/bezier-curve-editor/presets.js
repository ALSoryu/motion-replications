export const PRESETS = {
  reference: {
    bgColor: '#0a1010',
    swatches: ['#f6e01c', '#ff0877', '#d914e8', '#8a1cf5', '#2575fc', '#14d8f5', '#89f7c6'],
    activeSwatchIndex: 1,
    labels: {
      curve: 'Curve',
      pathWidth: 'pathWidth',
      axisWidth: 'axisWidth',
      controlRadius: 'controlRadius',
      tetherWidth: 'tetherWidth',
      hitPoints: 'Visualise hit points',
      hitRadius: 'hitRadius',
    },
    keyframes: [
      { t: 0.0, p1: [0.42, 0.14], p2: [0.25, 1.0] },
      { t: 0.35, p1: [0.50, 0.31], p2: [0.25, 1.0] },
      { t: 0.68, p1: [0.16, 0.86], p2: [0.36, 0.96] },
      { t: 1.0, p1: [0.42, 0.14], p2: [0.25, 1.0] },
    ],
  },
  selfMedia: {
    bgColor: '#090d12',
    swatches: ['#f6e01c', '#ff0877', '#d914e8', '#8a1cf5', '#2575fc', '#14d8f5', '#89f7c6'],
    activeSwatchIndex: 5,
    labels: {
      curve: '变速曲线',
      pathWidth: '曲线粗细',
      axisWidth: '坐标轴宽',
      controlRadius: '手柄半径',
      tetherWidth: '切线宽度',
      hitPoints: '显示吸附热区',
      hitRadius: '热区范围',
    },
    keyframes: [
      { t: 0.0, p1: [0.65, 0.04], p2: [0.20, 1.0] },
      { t: 0.38, p1: [0.18, 0.92], p2: [0.32, 1.0] },
      { t: 0.72, p1: [0.78, 0.12], p2: [0.22, 0.96] },
      { t: 1.0, p1: [0.65, 0.04], p2: [0.20, 1.0] },
    ],
  },
};
