function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class ColorPickerScene {
  constructor(canvas, refs, config) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.refs = refs;
    this.config = config;
    if (!config.showHud) this.refs.hud.style.display = 'none';
  }

  renderFrame(frame, totalFrames) {
    const pr = frame / Math.max(1, totalFrames - 1);
    const ctx = this.ctx;
    const cx = 480;
    const cy = 296;

    // Choreographed cursor gliding smoothly around the 12 spectral petals & clicking!
    const stops = this.config.stops;
    const targetAng = -Math.PI * 0.85 + easeInOutCubic(pr) * Math.PI * 1.45;
    const hoverIdx = ((Math.round(((targetAng + Math.PI / 2) / (Math.PI * 2)) * 12) % 12) + 12) % 12;
    const activeHue = stops[hoverIdx].hue;

    // Click pulse around pr = 0.35 and pr = 0.78 (switches outer ring from plush thick frosted halo to crisp rainbow!)
    const ringThickMix =
      pr < 0.35
        ? 1.0
        : pr < 0.55
        ? 1.0 - easeInOutCubic((pr - 0.35) / 0.20)
        : pr < 0.78
        ? 0.0
        : easeInOutCubic((pr - 0.78) / 0.22);

    ctx.save();
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 960, 600);

    // 1. Soft luminous multi-spectral ambient halo behind wheel!
    const aura = ctx.createRadialGradient(cx, cy, 42, cx, cy, 118);
    aura.addColorStop(0, `hsla(${activeHue}, 95%, 68%, 0.42)`);
    aura.addColorStop(0.55, `hsla(${(activeHue + 40) % 360}, 90%, 60%, 0.16)`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.fill();

    // 2. Outer Ring (morphs smoothly between thick frosted translucent ring & razor-crisp rainbow conic ring!)
    const outerR = 71;
    const conic = ctx.createConicGradient(-Math.PI / 2, cx, cy);
    for (let i = 0; i <= 12; i++) {
      const h = (i * 30) % 360;
      conic.addColorStop(i / 12, `hsl(${h}, 92%, ${66 + ringThickMix * 16}%)`);
    }
    ctx.save();
    ctx.lineWidth = 3.2 + ringThickMix * 9.5;
    ctx.strokeStyle = conic;
    ctx.shadowColor = `hsla(${activeHue}, 90%, 68%, 0.75)`;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 3. Outer 12 vivid spectral petals (overlapping circular discs matching Apple/Motion color flower!)
    const outerRingR = 40;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * Math.PI * 2;
      const px = cx + Math.cos(a) * outerRingR;
      const py = cy + Math.sin(a) * outerRingR;
      const isHover = i === hoverIdx;
      ctx.beginPath();
      ctx.arc(px, py, isHover ? 17.5 : 15.5, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${stops[i].hue}, 94%, 56%)`;
      ctx.fill();
    }

    // 4. Middle 12 lighter pastel petals
    const midRingR = 24;
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + (i / 12) * Math.PI * 2;
      const px = cx + Math.cos(a) * midRingR;
      const py = cy + Math.sin(a) * midRingR;
      ctx.beginPath();
      ctx.arc(px, py, 12.5, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${stops[i].hue}, 82%, 78%)`;
      ctx.fill();
    }

    // 5. Enlarged frosted glass lens magnifying hovered swatch (exact match to color_1.jpg & color_2.jpg!)
    const ha = targetAng;
    const hx = cx + Math.cos(ha) * 26;
    const hy = cy + Math.sin(ha) * 26;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(hx, hy, 22, 0, Math.PI * 2);
    ctx.fillStyle = `hsla(${activeHue}, 82%, 82%, 0.88)`;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.stroke();
    ctx.restore();

    // 6. Luminous pure-white center orb
    ctx.save();
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, 14.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // Sync crisp hand pointer cursor right onto the hovered color petal!
    this.refs.cursor.style.transform = `translate(${(hx - 14).toFixed(1)}px, ${(hy + 4).toFixed(1)}px)`;

    if (this.config.showHud) {
      this.refs.hudDot.style.background = `hsl(${activeHue}, 92%, 58%)`;
      this.refs.hudText.textContent = stops[hoverIdx].label;
    }
  }
}
