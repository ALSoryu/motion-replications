function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// High-craft editorial photography card painter matching reference multi-aspect-ratio film clips!
function paintClipCanvas(width, height, style) {
  const c = document.createElement('canvas');
  c.width = width * 2;
  c.height = height * 2;
  const ctx = c.getContext('2d');
  ctx.scale(2, 2);

  if (style === 'street-shadow') {
    // High-contrast sunlit Tokyo crosswalk with dramatic silhouette shadows!
    ctx.fillStyle = '#0d1012';
    ctx.fillRect(0, 0, width, height);
    // Sunlit warm concrete building facade on right two-thirds
    ctx.fillStyle = '#d8d2c7';
    ctx.fillRect(width * 0.27, 0, width * 0.73, height * 0.65);
    // Bright blue glass window reflection at top
    ctx.fillStyle = '#2d82c4';
    ctx.fillRect(width * 0.34, 8, 56, 48);
    ctx.strokeStyle = '#d8d2c7';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 56; x += 14) {
      ctx.beginPath(); ctx.moveTo(width * 0.34 + x, 8); ctx.lineTo(width * 0.34 + x, 56); ctx.stroke();
    }
    // Street floor with sunlight stripes & pedestrian silhouettes
    ctx.fillStyle = '#262b30';
    ctx.fillRect(0, height * 0.65, width, height * 0.35);
    ctx.fillStyle = '#9aa2aa';
    for (let i = 0; i < 6; i++) ctx.fillRect(18 + i * 42, height * 0.78, 22, 16);
    // Silhouettes
    ctx.fillStyle = '#080a0c';
    ctx.beginPath(); ctx.arc(134, 128, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(126, 136, 16, 42);
    ctx.beginPath(); ctx.arc(82, 144, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(77, 150, 10, 26);
  } else if (style === 'amber-slats') {
    // Iconic vertical warm golden wood louvers & walking silhouette!
    ctx.fillStyle = '#18110a';
    ctx.fillRect(0, 0, width, height);
    for (let x = 0; x < width; x += 7) {
      ctx.fillStyle = x % 14 === 0 ? '#d8a665' : '#734a24';
      ctx.fillRect(x, 0, 3.2, height * 0.80);
    }
    // Warm floor wash
    const fg = ctx.createLinearGradient(0, height * 0.75, 0, height);
    fg.addColorStop(0, '#5a3b1f');
    fg.addColorStop(1, '#26180c');
    ctx.fillStyle = fg;
    ctx.fillRect(0, height * 0.78, width, height * 0.22);
    // Foreground dark coat edge on right + tiny walker on left
    ctx.fillStyle = '#3a3b3e';
    ctx.beginPath();
    ctx.moveTo(width, 28);
    ctx.quadraticCurveTo(width * 0.56, 75, width * 0.64, height);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0d0906';
    ctx.beginPath(); ctx.arc(38, 128, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(34, 134, 8, 26);
  } else if (style === 'pastel-plush') {
    // Vivid pastel-pink plush cloud characters (exact visual pop matching reference right card!)
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#c24d64');
    bg.addColorStop(1, '#f4a4b6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    const drawPlush = (cx, cy, r) => {
      const g = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.3, r * 0.1, cx, cy, r);
      g.addColorStop(0, '#ffd4df');
      g.addColorStop(0.7, '#f29eb4');
      g.addColorStop(1, '#c86a82');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      // Cute dark oval eyes + rosy cheeks
      ctx.fillStyle = '#182442';
      ctx.beginPath(); ctx.ellipse(cx - r * 0.22, cy - r * 0.08, r * 0.08, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + r * 0.22, cy - r * 0.08, r * 0.08, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx - r * 0.22, cy - r * 0.15, r * 0.04, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + r * 0.22, cy - r * 0.15, r * 0.04, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e85a82';
      ctx.beginPath(); ctx.ellipse(cx - r * 0.44, cy + r * 0.08, r * 0.14, r * 0.07, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + r * 0.44, cy + r * 0.08, r * 0.14, r * 0.07, 0, 0, Math.PI * 2); ctx.fill();
    };
    drawPlush(42, 48, 52);
    drawPlush(140, 42, 54);
    drawPlush(232, 52, 52);
    drawPlush(146, 152, 76);
  } else if (style === 'neon-arcade') {
    const g = ctx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, '#0f172a');
    g.addColorStop(0.5, '#3b1566');
    g.addColorStop(1, '#090d16');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#f43f5e';
      ctx.lineWidth = 3;
      ctx.strokeRect(20 + i * 32, 26 + (i % 2) * 24, 24, 96);
    }
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, '#16283b');
    g.addColorStop(0.6, '#d96b38');
    g.addColorStop(1, '#12151a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#0c0f14';
    ctx.fillRect(0, height * 0.68, width, height * 0.32);
  }
  return c.toDataURL('image/png');
}

export class CarouselProgressScrubberScene {
  constructor(refs, config) {
    this.refs = refs;
    this.config = config;

    this.refs.track.innerHTML = '';
    this.totalTrackW = 0;
    const gap = 14;
    config.clips.forEach((clip, i) => {
      const card = document.createElement('div');
      card.className = 'clip-card';
      card.style.width = `${clip.width}px`;
      const imgUrl = paintClipCanvas(clip.width, 200, clip.style);
      card.innerHTML = `
        <img src="${imgUrl}" alt="clip-${i}" />
        ${clip.tag ? `<div class="clip-badge">${clip.tag}</div>` : ''}
      `;
      this.refs.track.appendChild(card);
      this.totalTrackW += clip.width + (i > 0 ? gap : 0);
    });
  }

  renderFrame(frame, totalFrames) {
    const pr = frame / Math.max(1, totalFrames - 1);

    // Smooth bidirectional timeline scrub with brief hold pause!
    let scrub;
    if (pr < 0.50) {
      scrub = 0.08 + 0.78 * easeInOutCubic(pr / 0.50);
    } else if (pr < 0.62) {
      scrub = 0.86;
    } else {
      scrub = 0.86 - 0.78 * easeInOutCubic((pr - 0.62) / 0.38);
    }

    const viewportW = 720;
    const maxShift = Math.max(120, this.totalTrackW - viewportW);
    const tx = 10 - scrub * maxShift;
    this.refs.track.style.transform = `translateX(${tx.toFixed(2)}px)`;

    // Bottom precision scrubber bar (width 400px centered at x=280..680, y=408)
    const barW = 400;
    const thumbW = 118;
    const thumbLeft = scrub * (barW - thumbW);
    this.refs.thumb.style.left = `${thumbLeft.toFixed(2)}px`;
    this.refs.thumb.style.width = `${thumbW}px`;

    // Crisp macOS cursor gripping & dragging the white scrubber thumb!
    const curX = 280 + thumbLeft + thumbW * 0.52;
    const curY = 409;
    this.refs.cursor.style.transform = `translate(${curX.toFixed(2)}px, ${curY.toFixed(2)}px)`;
  }
}
