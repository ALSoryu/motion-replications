export const PRESETS = {
  reference: {
    headerTitle: 'GALLERY COVERFLOW',
    shots: [
      { idx: '00', code: 'CF26-00', name: 'FORECOURT', title: 'Forecourt', time: '23:41', meta: '23:41. SODIUM VAPOUR, WET TARMAC.', palette: ['#112530', '#ea7228', '#090e12'], mood: 'neon-street' },
      { idx: '01', code: 'CF26-01', name: 'UNDERPASS', title: 'Underpass', time: '23:58', meta: '23:58. FLUORESCENT CORRIDOR, 35MM.', palette: ['#0a2a2d', '#34c4b6', '#060c0d'], mood: 'tunnel' },
      { idx: '02', code: 'CF26-02', name: 'NIGHT BUS', title: 'Night bus', time: '00:12', meta: '00:12. UPPER DECK, RAIN ON GLASS.', palette: ['#1d1822', '#ff6432', '#0a080c'], mood: 'bokeh' },
      { idx: '03', code: 'CF26-03', name: 'TAIL LIGHTS', title: 'Tail lights', time: '00:27', meta: '00:27. ANAMORPHIC FLARE, 50MM.', palette: ['#161820', '#ff2a3c', '#06080c'], mood: 'taillights' },
      { idx: '04', code: 'CF26-04', name: 'CAR PARK ROOF', title: 'Car park roof', time: '00:49', meta: '00:49. LEVEL NINE, BLUE HOUR.', palette: ['#1a3d47', '#df7634', '#080e12'], mood: 'duo-rooftop' },
      { idx: '05', code: 'CF26-05', name: 'SHOP WINDOW', title: 'Shop window', time: '01:30', meta: '01:30. AMBER SILHOUETTE, SHALLOW DOF.', palette: ['#0e181e', '#e88d3a', '#070a0d'], mood: 'silhouette-amber' },
      { idx: '06', code: 'CF26-06', name: 'STAIRWELL', title: 'Stairwell', time: '01:52', meta: '01:52. CONCRETE ECHO, LOW KEY.', palette: ['#102229', '#5094a8', '#070b0d'], mood: 'tunnel' },
      { idx: '07', code: 'CF26-07', name: 'CROSSING', title: 'Crossing', time: '02:15', meta: '02:15. ZEBRA STRIPE, MOTION BLUR.', palette: ['#1e1a18', '#ff8c2c', '#090808'], mood: 'neon-street' },
      { idx: '08', code: 'CF26-08', name: 'WINDSCREEN', title: 'Windscreen', time: '02:40', meta: '02:40. DASHBOARD GLOW, DRIZZLE.', palette: ['#0f1c2b', '#ff4d4d', '#06080f'], mood: 'bokeh' },
      { idx: '09', code: 'CF26-09', name: 'RUNNER', title: 'Runner', time: '03:05', meta: '03:05. TRACKING SHOT, BACKLIT FOG.', palette: ['#12262e', '#f0a24b', '#070c0e'], mood: 'silhouette-amber' },
      { idx: '10', code: 'CF26-10', name: 'DOORWAY', title: 'Doorway', time: '03:33', meta: '03:33. WARM INTERIOR, FINAL CUT.', palette: ['#1a1310', '#f5a536', '#090706'], mood: 'taillights' },
    ],
  },
  selfMedia: {
    headerTitle: 'AI STORYBOARD',
    shots: [
      { idx: '00', code: 'SHOT-00', name: '赛博前院', title: '赛博雨夜前院', time: '00:04', meta: 'SEEDANCE 2.5 · 35MM ANAMORPHIC · F1.4', palette: ['#112530', '#ea7228', '#090e12'], mood: 'neon-street' },
      { idx: '01', code: 'SHOT-01', name: '荧光隧道', title: '地下通道推镜', time: '00:09', meta: 'RUNWAY GEN-4 · DOLLY IN · TEAL GRADE', palette: ['#0a2a2d', '#34c4b6', '#060c0d'], mood: 'tunnel' },
      { idx: '02', code: 'SHOT-02', name: '雨夜巴士', title: '车窗散景跟拍', time: '00:15', meta: 'KLING 2.0 · BOKEH TELEPHOTO · 85MM', palette: ['#1d1822', '#ff6432', '#0a080c'], mood: 'bokeh' },
      { idx: '03', code: 'SHOT-03', name: '红光尾灯', title: '高速尾灯拖影', time: '00:22', meta: 'VEO 3 · SHUTTER DRAG · NIGHT LUT', palette: ['#161820', '#ff2a3c', '#06080c'], mood: 'taillights' },
      { idx: '04', code: 'SHOT-04', name: '天台蓝调', title: '蓝调天台双人', time: '00:29', meta: 'SORA 2 · BLUE HOUR · CINEMA 2.39:1', palette: ['#1a3d47', '#df7634', '#080e12'], mood: 'duo-rooftop' },
      { idx: '05', code: 'SHOT-05', name: '琥珀剪影', title: '暖光橱窗剪影', time: '00:36', meta: 'MIDJOURNEY + I2V · BACKLIT SILHOUETTE', palette: ['#0e181e', '#e88d3a', '#070a0d'], mood: 'silhouette-amber' },
      { idx: '06', code: 'SHOT-06', name: '深邃楼梯', title: '极简建筑纵深', time: '00:42', meta: 'LOW-KEY LIGHTING · ARCHITECTURAL', palette: ['#102229', '#5094a8', '#070b0d'], mood: 'tunnel' },
      { idx: '07', code: 'SHOT-07', name: '十字路口', title: '雨夜街头快切', time: '00:48', meta: 'HANDHELD TRACKING · HIGH CONTRAST', palette: ['#1e1a18', '#ff8c2c', '#090808'], mood: 'neon-street' },
      { idx: '08', code: 'SHOT-08', name: '车内主观', title: '挡风玻璃光斑', time: '00:54', meta: 'POV SHOT · ANAMORPHIC STREAK', palette: ['#0f1c2b', '#ff4d4d', '#06080f'], mood: 'bokeh' },
      { idx: '09', code: 'SHOT-09', name: '逆光奔跑', title: '雾中跟焦奔跑', time: '01:02', meta: 'STEADICAM FOLLOW · VOLUMETRIC FOG', palette: ['#12262e', '#f0a24b', '#070c0e'], mood: 'silhouette-amber' },
      { idx: '10', code: 'SHOT-10', name: '片尾定格', title: '暖光门廊定版', time: '01:10', meta: 'FINAL LOCKOFF · COLOR GRADED', palette: ['#1a1310', '#f5a536', '#090706'], mood: 'taillights' },
    ],
  },
};
