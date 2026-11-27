function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function sampleKeyframes(kfs, u) {
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (u >= a.t && u <= b.t) {
      const k = easeInOutCubic((u - a.t) / Math.max(1e-5, b.t - a.t));
      return {
        p1: [a.p1[0] + (b.p1[0] - a.p1[0]) * k, a.p1[1] + (b.p1[1] - a.p1[1]) * k],
        p2: [a.p2[0] + (b.p2[0] - a.p2[0]) * k, a.p2[1] + (b.p2[1] - a.p2[1]) * k],
      };
    }
  }
  const last = kfs[kfs.length - 1];
  return { p1: last.p1, p2: last.p2 };
}

function fmtNum(v) {
  const r = Math.round(v * 100) / 100;
  if (Math.abs(r - Math.round(r)) < 0.005) return String(Math.round(r));
  return r.toFixed(2).replace(/0$/, '');
}

export class BezierCurveEditorScene {
  constructor(canvas, refs, config) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.refs = refs;
    this.config = config;

    // Populate OO labels & color swatches
    Object.entries(config.labels).forEach(([k, val]) => {
      if (this.refs.labels[k]) this.refs.labels[k].textContent = val;
    });

    this.refs.swatchBar.innerHTML = '';
    this.swatchEls = config.swatches.map((hex, i) => {
      const el = document.createElement('div');
      el.className = 'swatch' + (i === config.activeSwatchIndex ? ' active' : '');
      el.style.background = hex;
      this.refs.swatchBar.appendChild(el);
      return el;
    });
  }

  renderFrame(frame, totalFrames) {
    const pr = frame / Math.max(1, totalFrames - 1);
    const cfg = this.config;
    const { p1, p2 } = sampleKeyframes(cfg.keyframes, pr);
    const accent = cfg.swatches[cfg.activeSwatchIndex];

    // Toggle subtle hit-point visualization briefly near end-mid so inspector feels alive
    const showHits = pr > 0.56 && pr < 0.80;
    this.refs.checkbox.classList.toggle('checked', showHits);
    this.refs.checkbox.style.borderColor = showHits ? accent : 'rgba(255,255,255,0.28)';
    this.refs.checkbox.style.background = showHits ? accent : 'transparent';

    // Update live Curve numeric inputs
    this.refs.curveInputs[0].textContent = fmtNum(p1[0]);
    this.refs.curveInputs[1].textContent = fmtNum(p1[1]);
    this.refs.curveInputs[2].textContent = fmtNum(p2[0]);
    this.refs.curveInputs[3].textContent = fmtNum(p2[1]);

    // Sync accent color across sliders
    document.documentElement.style.setProperty('--accent', accent);

    // Draw High-DPI 2x Canvas2D Bezier Editor Plot on Left!
    const ctx = this.ctx;
    const dpr = 2;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 960, 600);

    // Exact plot rectangle matching reference (250 x 250)
    const ox = 173;
    const oy = 426; // origin (0,0) bottom-left
    const size = 250;

    const toPx = (u, v) => [ox + u * size, oy - v * size];
    const [x0, y0] = toPx(0, 0);
    const [x3, y3] = toPx(1, 1);
    const [cx1, cy1] = toPx(p1[0], p1[1]);
    const [cx2, cy2] = toPx(p2[0], p2[1]);

    // Subtle L-shaped coordinate axes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, oy - size);
    ctx.lineTo(x0, oy);
    ctx.lineTo(ox + size, oy);
    ctx.stroke();

    // Dashed tangent tether lines from endpoints to control points
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(cx1, cy1);
    ctx.moveTo(x3, y3);
    ctx.lineTo(cx2, cy2);
    ctx.stroke();
    ctx.restore();

    // Optional translucent hit-radius rings when "Visualise hit points" toggles
    if (showHits) {
      ctx.fillStyle = accent + '26';
      ctx.strokeStyle = accent + '70';
      ctx.lineWidth = 1;
      for (const [hx, hy] of [[cx1, cy1], [cx2, cy2]]) {
        ctx.beginPath();
        ctx.arc(hx, hy, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Subtle glowing magenta Bezier curve
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x3, y3);
    ctx.stroke();
    ctx.restore();

    // Crisp core stroke
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x3, y3);
    ctx.stroke();

    // Dimmed anchor dots at (0,0) and (1,1)
    for (const [ax, ay] of [[x0, y0], [x3, y3]]) {
      ctx.beginPath();
      ctx.arc(ax, ay, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = accent + '44';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ax, ay, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = accent + 'aa';
      ctx.fill();
    }

    // Vivid control handle dots at P1 & P2
    for (const [hx, hy] of [[cx1, cy1], [cx2, cy2]]) {
      ctx.save();
      ctx.shadowColor = accent;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(hx, hy, 5.6, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.restore();
    }

    // Crisp macOS cursor tracking P1 handle cleanly!
    const curX = cx1 + 2;
    const curY = cy1 + 4;
    this.refs.cursor.style.transform = `translate(${curX.toFixed(2)}px, ${curY.toFixed(2)}px)`;

    ctx.restore();
  }
}
