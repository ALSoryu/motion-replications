function springEase(t) {
  const x = Math.max(0, Math.min(1, t));
  if (x === 0 || x === 1) return x;
  return 1 - Math.exp(-7.2 * x) * Math.cos(9.0 * x);
}

// High-craft neon rain-soaked midnight highway + synthwave muscle-car cover painter!
function paintAlbumArt(canvas, cfg) {
  const W = 400;
  const H = 400;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Deep stormy midnight sky & misty moon
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#07090f');
  sky.addColorStop(0.52, '#141a28');
  sky.addColorStop(0.68, '#10141c');
  sky.addColorStop(1, '#07080b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Full moon halo upper-right
  const moon = ctx.createRadialGradient(310, 128, 4, 310, 128, 52);
  moon.addColorStop(0, 'rgba(225, 236, 255, 0.92)');
  moon.addColorStop(0.35, 'rgba(130, 165, 220, 0.25)');
  moon.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = moon;
  ctx.beginPath(); ctx.arc(310, 128, 52, 0, Math.PI * 2); ctx.fill();

  // Distant neon city skyline
  ctx.fillStyle = '#0c1018';
  for (let i = 0; i < 20; i++) {
    const bh = 38 + ((i * 29) % 72);
    ctx.fillRect(i * 21, 240 - bh, 17, bh);
  }

  // Wet asphalt highway vanishing to horizon center-right
  ctx.fillStyle = '#0b0d12';
  ctx.beginPath();
  ctx.moveTo(0, H); ctx.lineTo(140, 240); ctx.lineTo(315, 240); ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();

  // Glowing crimson & cyan rain reflections streaking down the wet highway!
  for (let i = 0; i < 16; i++) {
    const x0 = 155 + i * 10;
    const x1 = 40 + i * 24;
    const g = ctx.createLinearGradient(x0, 245, x1, H);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(255, 42, 60, 0.72)' : 'rgba(80, 180, 255, 0.35)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x0, 245); ctx.lineTo(x1, H); ctx.stroke();
  }

  // Sleek classic dark muscle car rear three-quarter silhouette + glowing 3-bar crimson tail lights!
  ctx.fillStyle = '#06070a';
  ctx.beginPath();
  ctx.moveTo(42, 315);
  ctx.lineTo(74, 246);
  ctx.lineTo(138, 224);
  ctx.lineTo(222, 224);
  ctx.lineTo(256, 260);
  ctx.lineTo(260, 326);
  ctx.lineTo(42, 326);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(140, 185, 255, 0.32)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Glowing triple Mustang-style crimson tail lights
  ctx.save();
  ctx.shadowColor = '#ff1c35';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ff384e';
  for (let k = 0; k < 3; k++) {
    ctx.fillRect(62 + k * 14, 276, 8, 16);
    ctx.fillRect(166 + k * 14, 276, 8, 16);
  }
  ctx.restore();

  // Bold metallic chrome band-poster typography at top (exact vibe of Velocity Reigns!)
  ctx.save();
  ctx.textAlign = 'center';
  const metal = ctx.createLinearGradient(0, 28, 0, 148);
  metal.addColorStop(0, '#f8fafc');
  metal.addColorStop(0.5, '#94a3b8');
  metal.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = metal;
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 12;
  ctx.font = 'italic 900 58px Impact, "Arial Black", sans-serif';
  ctx.fillText(cfg.coverTitleTop, W / 2, 86);
  ctx.font = 'italic 900 52px Impact, "Arial Black", sans-serif';
  ctx.fillText(cfg.coverTitleBot, W / 2, 136);
  ctx.fillStyle = '#ff4455';
  ctx.font = '700 16px "SF Mono", ui-monospace, monospace';
  ctx.fillText(cfg.coverSub, W / 2, 162);
  ctx.restore();
}

export class NowPlayingScene {
  constructor(refs, config) {
    this.refs = refs;
    this.config = config;

    paintAlbumArt(refs.coverCanvas, config);
    refs.title.textContent = config.trackTitle;
    refs.artist.textContent = config.artist;
    refs.elapsed.textContent = config.elapsed;
    refs.remaining.textContent = config.remaining;
  }

  renderFrame(frame, totalFrames, fps) {
    const t = frame / fps; // 0..3.6s
    const pr = frame / Math.max(1, totalFrames - 1);

    // Choreographed iOS Dynamic Sheet collapse & expand matching now_1.jpg -> now_2.jpg!
    // 0.00..1.40s: Expanded full card playing (progress advances smoothly)
    // 1.40..2.15s: Cursor clicks top chevron -> card springs smoothly downward toward bottom sheet edge!
    // 2.15..2.80s: Compact peek / slide-down hold -> 2.80..3.60s: Springs cleanly back to full hero card!
    let sheetDown = 0;
    if (t < 1.35) {
      sheetDown = 0;
    } else if (t < 2.10) {
      sheetDown = springEase((t - 1.35) / 0.58);
    } else if (t < 2.70) {
      sheetDown = 1;
    } else {
      sheetDown = 1 - springEase((t - 2.70) / 0.65);
    }

    const cardY = 208 + sheetDown * 112;
    const cardScale = 1 - sheetDown * 0.02;
    this.refs.card.style.transform = `translate(-50%, ${cardY.toFixed(2)}px) scale(${cardScale.toFixed(4)})`;

    // Advance playback progress bar smoothly
    const playPct = (this.config.progressStart + pr * 0.14) * 100;
    this.refs.progressFill.style.width = `${playPct.toFixed(2)}%`;

    // Cursor arrives cleanly to tap chevron then hovers above sheet (exact match to now_2.jpg!)
    const curX = 480;
    const curY = t < 1.35
      ? 150 + (224 - 150) * Math.min(1, t / 0.9)
      : 224 + sheetDown * 6;
    this.refs.cursor.style.transform = `translate(${curX.toFixed(1)}px, ${curY.toFixed(1)}px)`;
  }
}
