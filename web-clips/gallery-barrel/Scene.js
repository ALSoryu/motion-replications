import * as THREE from 'three';

function paintStudioBeverageTexture(card, seed) {
  const W = 512;
  const H = 680;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Rounded-card alpha mask for crisp curved-glass edges!
  const r = 22;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(W - r, 0);
  ctx.quadraticCurveTo(W, 0, W, r);
  ctx.lineTo(W, H - r);
  ctx.quadraticCurveTo(W, H, W - r, H);
  ctx.lineTo(r, H);
  ctx.quadraticCurveTo(0, H, 0, H - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.clip();

  // Moody studio tabletop & backdrop gradient
  const bg = ctx.createRadialGradient(W * 0.48, H * 0.36, 20, W * 0.5, H * 0.5, H * 0.72);
  bg.addColorStop(0, card.bg[0]);
  bg.addColorStop(1, card.bg[1]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Glossy wet dark tabletop reflection surface
  const tbl = ctx.createLinearGradient(0, H * 0.72, 0, H);
  tbl.addColorStop(0, 'rgba(0,0,0,0.42)');
  tbl.addColorStop(0.4, 'rgba(255,255,255,0.06)');
  tbl.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = tbl;
  ctx.fillRect(0, H * 0.72, W, H * 0.28);

  // Backlit studio halo behind the crystal glass
  const halo = ctx.createRadialGradient(W * 0.5, H * 0.48, 10, W * 0.5, H * 0.48, 200);
  halo.addColorStop(0, card.accent + '66');
  halo.addColorStop(0.55, card.accent + '18');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // Draw sculpted high-gloss glass + glowing liquid + ice cubes + splash droplets!
  const cx = W * 0.5;
  if (card.glass === 'coupe') {
    // Wide coupe cocktail glass on slender stem
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 4;
    // Base & stem
    ctx.beginPath(); ctx.ellipse(cx, 545, 72, 14, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.fillRect(cx - 5, 345, 10, 200);
    // Coupe bowl liquid
    const liq = ctx.createLinearGradient(cx - 125, 220, cx + 125, 360);
    liq.addColorStop(0, card.accent);
    liq.addColorStop(0.55, card.accent2);
    liq.addColorStop(1, '#1a0a24');
    ctx.fillStyle = liq;
    ctx.beginPath();
    ctx.moveTo(cx - 124, 232);
    ctx.bezierCurveTo(cx - 128, 342, cx - 44, 355, cx, 355);
    ctx.bezierCurveTo(cx + 44, 355, cx + 128, 342, cx + 124, 232);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crisp meniscus ellipse
    ctx.beginPath(); ctx.ellipse(cx, 232, 124, 22, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill(); ctx.stroke();
  } else if (card.glass === 'highball') {
    // Tall crystal highball tumbler with glowing amber/ruby ice cubes!
    const liq = ctx.createLinearGradient(cx - 82, 175, cx + 82, 540);
    liq.addColorStop(0, card.accent2);
    liq.addColorStop(0.42, card.accent);
    liq.addColorStop(1, '#330d05');
    ctx.fillStyle = liq;
    ctx.beginPath();
    ctx.moveTo(cx - 82, 182);
    ctx.lineTo(cx - 68, 535);
    ctx.quadraticCurveTo(cx, 558, cx + 68, 535);
    ctx.lineTo(cx + 82, 182);
    ctx.closePath();
    ctx.fill();
    // Crystal facets & glowing ice blocks inside
    for (let i = 0; i < 6; i++) {
      const ix = cx - 46 + (i % 2) * 44;
      const iy = 215 + i * 48;
      ctx.save();
      ctx.translate(ix + 18, iy + 18);
      ctx.rotate((i - 2) * 0.22);
      ctx.fillStyle = 'rgba(255,245,220,0.28)';
      ctx.strokeStyle = 'rgba(255,255,255,0.52)';
      ctx.lineWidth = 2;
      ctx.fillRect(-20, -20, 40, 40);
      ctx.strokeRect(-20, -20, 40, 40);
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.52)';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(cx, 182, 82, 15, 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    // Sculpted hurricane tropical glass
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.ellipse(cx, 548, 62, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx - 6, 465, 12, 82);
    const liq = ctx.createLinearGradient(cx - 75, 160, cx + 75, 470);
    liq.addColorStop(0, card.accent2);
    liq.addColorStop(0.45, card.accent);
    liq.addColorStop(1, '#5a1608');
    ctx.fillStyle = liq;
    ctx.beginPath();
    ctx.moveTo(cx - 66, 175);
    ctx.bezierCurveTo(cx - 98, 290, cx - 84, 445, cx, 472);
    ctx.bezierCurveTo(cx + 84, 445, cx + 98, 290, cx + 66, 175);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Specular glass highlight streak & dynamic liquid splash droplets!
  const spec = ctx.createLinearGradient(cx - 60, 180, cx - 30, 500);
  spec.addColorStop(0, 'rgba(255,255,255,0.55)');
  spec.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  spec.addColorStop(1, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = spec;
  ctx.fillRect(cx - 56, 195, 16, 260);

  for (let i = 0; i < 28; i++) {
    const ang = (i * 1.9 + seed) % (Math.PI * 2);
    const dist = 60 + ((i * 37) % 150);
    const dx = cx + Math.cos(ang) * dist;
    const dy = 210 + Math.sin(ang) * dist * 0.7 - 25;
    const dr = 2 + (i % 5) * 1.8;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.72)' : card.accent + 'cc';
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional bottom-left style badge for selfMedia Chinese tutorial preset!
  if (card.title) {
    ctx.fillStyle = 'rgba(8, 12, 18, 0.72)';
    ctx.fillRect(22, H - 98, W - 44, 72);
    ctx.fillStyle = card.accent2;
    ctx.font = '700 18px "SF Mono", ui-monospace, monospace';
    ctx.fillText(card.title, 38, H - 64);
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 24px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(card.subtitle, 38, H - 36);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export class GalleryBarrelScene {
  constructor(canvas, config) {
    this.canvas = canvas;
    this.config = config;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setSize(canvas.width, canvas.height, false);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, canvas.width / canvas.height, 0.1, 60);
    this.camera.position.set(0, 0.05, 8.6);
    this.camera.lookAt(0, 0, 0);

    // True 3D Curved Cylinder Barrel Group (8 curved arc-patch cards forming a rotating drum!)
    this.barrel = new THREE.Group();
    this.scene.add(this.barrel);

    const n = config.cards.length;
    const radius = 3.15;
    const cardHeight = 2.65;
    const arcSpan = (Math.PI * 2 / n) * 0.78; // crisp gap between adjacent curved cards!

    config.cards.forEach((card, i) => {
      const startAng = (i / n) * Math.PI * 2 - arcSpan * 0.5;
      // Open-ended curved cylindrical patch!
      const geo = new THREE.CylinderGeometry(radius, radius, cardHeight, 24, 1, true, startAng, arcSpan);
      const tex = paintStudioBeverageTexture(card, i + 1);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      this.barrel.add(mesh);
    });
  }

  renderFrame(frame, totalFrames) {
    const pr = frame / Math.max(1, totalFrames - 1);
    // Smooth continuous majestic 360-degree barrel rotation with subtle sculptural pitch breathing
    this.barrel.rotation.y = pr * Math.PI * 2 + 0.32;
    this.barrel.rotation.x = Math.sin(pr * Math.PI * 2) * 0.045;
    this.renderer.render(this.scene, this.camera);
  }
}
