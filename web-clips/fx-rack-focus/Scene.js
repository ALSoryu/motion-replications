import * as THREE from 'three';

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Render crisp studio product stills onto data URLs using Three.js 3D models!
function renderStudioCardDataUrl(type) {
  const W = 380;
  const H = 490;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#c8cdd1');
  const cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 30);
  cam.position.set(0, 1.35, 6.0);
  cam.lookAt(0, 1.0, 0);

  scene.add(new THREE.HemisphereLight(0xf6f8fa, 0x8b939b, 0.72));
  const key = new THREE.DirectionalLight(0xfff9f0, 1.4);
  key.position.set(-3, 5, 4);
  scene.add(key);

  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 10),
    new THREE.MeshStandardMaterial({ color: 0xe6e9ec, roughness: 0.8 })
  );
  table.rotation.x = -Math.PI / 2;
  scene.add(table);

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 10),
    new THREE.MeshStandardMaterial({ color: 0xbac0c6, roughness: 0.96 })
  );
  wall.position.set(0, 4.5, -2.0);
  scene.add(wall);

  const g = new THREE.Group();
  if (type === 'scoop') {
    const mat = new THREE.MeshStandardMaterial({ color: 0xe8e0ce, roughness: 0.42, side: THREE.DoubleSide });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.37, 0.12, 36), mat);
    base.position.y = 0.06;
    g.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.45, 20), mat);
    stem.position.y = 0.8;
    g.add(stem);
    const head = new THREE.Group();
    head.position.set(-0.08, 1.62, 0);
    head.rotation.z = 0.72;
    head.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.45, 0.88, 36, 1, true), mat));
    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.42, 0.84, 32, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xc2b8a3, roughness: 0.8, side: THREE.BackSide })
    );
    head.add(inner);
    const trim = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.02, 10, 40),
      new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.35 })
    );
    trim.rotation.x = Math.PI / 2;
    trim.position.y = -0.44;
    head.add(trim);
    g.add(head);
  } else if (type === 'can') {
    const green = new THREE.MeshStandardMaterial({ color: 0x2f5a38, roughness: 0.45, metalness: 0.12 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.11, 36), green);
    base.position.y = 0.055;
    g.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.32, 20), green);
    stem.position.y = 0.72;
    g.add(stem);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 0.76, 36), green);
    body.position.y = 1.56;
    g.add(body);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.72, 20), green);
    spout.position.set(-0.52, 1.72, 0);
    spout.rotation.z = 0.92;
    g.add(spout);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.038, 14, 32, Math.PI * 1.25), green);
    handle.position.set(0.36, 1.68, 0);
    handle.rotation.z = -Math.PI * 0.55;
    g.add(handle);
  } else {
    const orange = new THREE.MeshStandardMaterial({ color: 0xea5313, roughness: 0.42 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.11, 36), orange);
    base.position.y = 0.055;
    g.add(base);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.05, 20), orange);
    stem.position.y = 0.6;
    g.add(stem);
    const texC = document.createElement('canvas');
    texC.width = 256;
    texC.height = 256;
    const tctx = texC.getContext('2d');
    tctx.fillStyle = '#ea5313';
    tctx.fillRect(0, 0, 256, 256);
    tctx.fillStyle = '#e2e6eb';
    tctx.fillRect(0, 56, 256, 40);
    tctx.fillRect(0, 124, 256, 46);
    const tex = new THREE.CanvasTexture(texC);
    tex.colorSpace = THREE.SRGBColorSpace;
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.56, 1.32, 44, 1, true),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, side: THREE.DoubleSide })
    );
    cone.position.y = 1.46;
    g.add(cone);
  }
  scene.add(g);
  renderer.render(scene, cam);
  const url = canvas.toDataURL('image/png');
  renderer.dispose();
  return url;
}

export class FxRackFocusScene {
  constructor(refs, config) {
    this.refs = refs;
    this.config = config;

    // Build 3 staggered depth-layered studio cards (Foreground, Midground, Background!)
    const layouts = [
      { left: 238, top: 158, w: 146, h: 240 },
      { left: 422, top: 184, w: 118, h: 194 },
      { left: 538, top: 220, w: 62, h: 118 },
    ];

    this.refs.cardsWrap.innerHTML = '';
    this.refs.buttonsWrap.innerHTML = '';

    this.cardEls = config.cards.map((card, i) => {
      const L = layouts[i];
      const el = document.createElement('div');
      el.className = 'depth-card';
      el.style.left = `${L.left}px`;
      el.style.top = `${L.top}px`;
      el.style.width = `${L.w}px`;
      el.style.height = `${L.h}px`;
      el.style.zIndex = String(10 - i);
      const imgUrl = renderStudioCardDataUrl(card.type);
      el.innerHTML = `
        <img class="card-img" src="${imgUrl}" alt="${card.label}" />
        <div class="card-caption" style="font-size:${i === 2 ? 6.5 : i === 1 ? 8 : 9.5}px">
          <span>${card.captionLeft}</span>
          <strong>${card.captionRight}</strong>
        </div>
      `;
      this.refs.cardsWrap.appendChild(el);
      return el;
    });

    this.btnEls = config.cards.map((card) => {
      const b = document.createElement('div');
      b.className = 'lens-btn';
      b.textContent = card.label;
      this.refs.buttonsWrap.appendChild(b);
      return b;
    });
  }

  renderFrame(frame, totalFrames) {
    const pr = frame / Math.max(1, totalFrames - 1);
    const cards = this.config.cards;

    // Smooth cinematic rack-focus progression:
    // 0.00..0.18: Focus on Card 0 (0) -> 0.18..0.38: Rack to Card 1 (-180) -> 0.38..0.52: Hold
    // -> 0.52..0.72: Rack deep to Card 2 (-363) -> 0.72..0.86: Hold -> 0.86..1.00: Rack back to Card 0!
    let focusZ;
    if (pr < 0.18) {
      focusZ = 0;
    } else if (pr < 0.38) {
      focusZ = -180 * easeInOutCubic((pr - 0.18) / 0.20);
    } else if (pr < 0.52) {
      focusZ = -180;
    } else if (pr < 0.72) {
      focusZ = -180 + (-363 - -180) * easeInOutCubic((pr - 0.52) / 0.20);
    } else if (pr < 0.86) {
      focusZ = -363;
    } else {
      focusZ = -363 * (1 - easeInOutCubic((pr - 0.86) / 0.14));
    }

    // Apply physical circle-of-confusion optical bokeh blur + micro depth breathing per card!
    let nearestIdx = 0;
    let nearestDist = Infinity;
    cards.forEach((card, i) => {
      const dist = Math.abs(card.zDepth - focusZ);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = i;
      }
      const blurPx = Math.min(8.5, (dist / 363) * 7.6);
      const scale = 1 + (1 - Math.min(1, dist / 220)) * 0.025;
      const opacity = 0.84 + (1 - Math.min(1, dist / 363)) * 0.16;
      const el = this.cardEls[i];
      el.style.filter = `blur(${blurPx.toFixed(2)}px)`;
      el.style.transform = `scale(${scale.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
    });

    this.refs.focusReadout.textContent = `${this.config.focusPrefix}  ${Math.round(focusZ)}`;
    this.btnEls.forEach((b, i) => b.classList.toggle('active', i === nearestIdx));
  }
}
