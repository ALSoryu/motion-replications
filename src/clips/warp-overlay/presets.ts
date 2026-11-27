import type { WarpOverlayProps } from './schema';

export const warpOverlayReferencePreset: WarpOverlayProps = {
  content: {
    screenTitle: 'Inbox',
    items: [
      { title: 'Weekly team update', preview: 'Summary of key milestones and design tasks...', selected: true },
      { title: 'Your subscription confirmation', preview: 'Thanks for upgrading to Pro workspace...', selected: false },
      { title: 'Invoice #1234 for April', preview: 'Your monthly statement is now available...', selected: false },
      { title: 'Security alert: New login', preview: 'A new MacBook Pro signed into your account...', selected: false },
      { title: 'Upcoming maintenance notice', preview: 'Scheduled 15-minute window this Sunday...', selected: false },
    ],
    confirmTitle: '1 item',
    confirmMessage: 'Are you sure you want to delete these entries? You can’t undo this action.',
    confirmCta: 'Delete',
    cancelCta: 'Cancel',
  },
  theme: {
    background: '#0a0f0e',
    surface: '#141717',
    ink: '#f4f4f5',
    muted: '#71717a',
    accent: '#dc2626',
    accentSecondary: '#f97316',
  },
};

/** 自媒体高危操作/重要提醒弹窗转场替换示例 */
export const warpOverlaySelfMediaPreset: WarpOverlayProps = {
  content: {
    screenTitle: '任务队列',
    items: [
      { title: '旧版传统剪辑模板', preview: '耗时 4 小时手动关键帧版本…', selected: true },
      { title: 'Remotion 参数化组件库', preview: '已推送 GitHub 并支持一键换肤', selected: false },
      { title: 'AI 自动分镜脚本', preview: '待审核第 12 期视频大纲', selected: false },
      { title: '音频字幕对齐轨道', preview: '自动生成 SRT 时间轴完成', selected: false },
    ],
    confirmTitle: '确认清理 1 项',
    confirmMessage: '确定彻底告别低效手动剪辑流程吗？此操作将开启自动化工作流。',
    confirmCta: '立即清理',
    cancelCta: '再想想',
  },
  theme: warpOverlayReferencePreset.theme,
};
