// Deterministic pointer path across the 20x20 matrix so every frame can be rendered at any timestamp cleanly!
function pointerPosAt(t) {
  // Grid occupies x: 300..660 (360px), y: 120..480 (360px)
  // Smooth organic figure-8 + rapid horizontal sweeps across rows (matching grid_1.jpg!)
  const w = 360;
  const ox = 300;
  const oy = 120;
  if (t < 1.15) {
    const k = t / 1.15;
    return [ox + 20 + k * (w - 10), oy + 62 + Math.sin(k * Math.PI * 2.2) * 38];
  } else if (t < 2.25) {
    const k = (t - 1.15) / 1.10;
    return [ox + 8 + k * (w + 18), oy + 292 - (k > 0.3 ? 18 : 0)];
  } else {
    const k = (t - 2.25) / 1.25;
    return [ox + w - k * (w - 20), oy + 185 + Math.cos(k * Math.PI * 2.5) * 95];
  }
}

export class CollisionHoverGridScene {
  constructor(canvas, refs, config) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.refs = refs;
    this.config = config;
    if (refs.header) refs.header.textContent = config.headerText || '';
  }

  renderFrame(frame, totalFrames, fps) {
    const ctx = this.ctx;
    const cfg = this.config;
    const tNow = frame / fps;

    const cols = cfg.cols;
    const rows = cfg.rows;
    const gridSize = 360;
    const cellW = gridSize / cols;
    const ox = (960 - gridSize) / 2;
    const oy = (600 - gridSize) / 2;

    // Evaluate cell activation intensity by sampling recent pointer history (0.95s smooth physics trail decay!)
    const heat = new Float32Array(cols * rows);
    const trailSec = 0.95;
    const steps = 90;
    for (let s = 0; s <= steps; s++) {
      const dt = (s / steps) * trailSec;
      const ts = tNow - dt;
      if (ts < 0) continue;
      const [px, py] = pointerPosAt(ts);
      const col = Math.floor((px - ox) / cellW);
      const row = Math.floor((py - oy) / cellW);
      if (col >= 0 && col < cols && row >= 0 && row < rows) {
        const decay = Math.pow(1 - dt / trailSec, 1.55);
        const idx = row * cols + col;
        if (decay > heat[idx]) heat[idx] = decay;
      }
    }

    ctx.save();
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 960, 600);

    // Subtle dark outer frame
    ctx.fillStyle = '#0f1416';
    ctx.fillRect(ox - 1, oy - 1, gridSize + 2, gridSize + 2);

    const [br, bg, bb] = cfg.cellBase;
    const [hr, hg, hb] = cfg.cellHot;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const v = heat[r * cols + c];
        const rr = Math.round(br + (hr - br) * v);
        const gg = Math.round(bg + (hg - bg) * v);
        const bb2 = Math.round(bb + (hb - bb) * v);
        ctx.fillStyle = `rgb(${rr},${gg},${bb2})`;
        const x = ox + c * cellW;
        const y = oy + r * cellW;
        ctx.fillRect(x + 0.5, y + 0.5, cellW - 1, cellW - 1);
      }
    }
    ctx.restore();

    const [cx, cy] = pointerPosAt(tNow);
    this.refs.cursor.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
  }
}
