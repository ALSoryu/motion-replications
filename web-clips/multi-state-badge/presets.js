export const PRESETS = {
  reference: {
    bgColor: '#0c1012',
    states: [
      { key: 'idle', label: 'Start', width: 92, icon: 'none' },
      { key: 'processing', label: 'Processing', width: 150, icon: 'spinner' },
      { key: 'done', label: 'Done', width: 102, icon: 'check' },
    ],
  },
  selfMedia: {
    bgColor: '#0c1012',
    states: [
      { key: 'idle', label: '开始生成', width: 120, icon: 'none' },
      { key: 'processing', label: 'AI 渲染中...', width: 164, icon: 'spinner' },
      { key: 'done', label: '导出完成', width: 132, icon: 'check' },
    ],
  },
};
