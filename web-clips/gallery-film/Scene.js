import * as THREE from 'three';

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// High-craft moody Wong Kar-wai / Blade Runner procedural 35mm cinema still painter!
function createCinemaStillTexture(shot, seed) {
  const W = 768;
  const H = 384;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  const [sky, warm, dark] = shot.palette;

  // Base atmospheric teal/indigo cinema gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, sky);
  bg.addColorStop(0.55, dark);
  bg.addColorStop(1, '#040608');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (shot.mood === 'duo-rooftop') {
    // Blue-hour cyberpunk rooftop skyline + glowing skyscraper windows + misty atmospheric horizon + warm tungsten car beam!
    const skyG = ctx.createLinearGradient(0, 0, 0, H);
    skyG.addColorStop(0, '#122f3a');
    skyG.addColorStop(0.50, '#2c545e');
    skyG.addColorStop(0.74, '#1a272b');
    skyG.addColorStop(1, '#080c0f');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, W, H);

    // Layered cinematic cityscape silhouettes with glowing amber/teal windows
    for (let i = 0; i < 18; i++) {
      const bx = i * 46 - 10;
      const bw = 28 + (i % 4) * 14;
      const bh = 95 + ((i * 53 + seed * 17) % 155);
      const by = H - bh;
      ctx.fillStyle = i % 2 === 0 ? '#0b1418' : '#111e24';
      ctx.fillRect(bx, by, bw, bh);
      // Warm sodium & cyan office lights
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 168, 76, 0.65)' : 'rgba(130, 215, 225, 0.35)';
      for (let wy = by + 12; wy < H - 40; wy += 16) {
        for (let wx = bx + 5; wx < bx + bw - 6; wx += 9) {
          if (((wx * 7 + wy * 3 + i) % 5) === 0) ctx.fillRect(wx, wy, 4, 6);
        }
      }
    }

    // Dramatic warm sodium rooftop flare & horizon mist
    const mist = ctx.createRadialGradient(220, 230, 12, 260, 240, 340);
    mist.addColorStop(0, 'rgba(255, 142, 58, 0.65)');
    mist.addColorStop(0.45, 'rgba(220, 96, 36, 0.22)');
    mist.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 0, W, H);

    // Wet concrete rooftop parapet reflection
    ctx.fillStyle = '#070b0d';
    ctx.fillRect(0, H * 0.78, W, H * 0.22);
    const wetStreak = ctx.createLinearGradient(0, H * 0.78, W, H * 0.78);
    wetStreak.addColorStop(0, 'rgba(0,0,0,0)');
    wetStreak.addColorStop(0.32, 'rgba(255, 148, 72, 0.55)');
    wetStreak.addColorStop(0.68, 'rgba(72, 185, 200, 0.38)');
    wetStreak.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wetStreak;
    ctx.fillRect(0, H * 0.78, W, 6);
  } else if (shot.mood === 'silhouette-amber') {
    // Wong Kar-wai rain-soaked amber shop-window bokeh + diagonal neon glass reflections!
    const wGlow1 = ctx.createRadialGradient(170, 185, 20, 180, 190, 320);
    wGlow1.addColorStop(0, 'rgba(252, 168, 82, 0.92)');
    wGlow1.addColorStop(0.45, 'rgba(208, 102, 38, 0.52)');
    wGlow1.addColorStop(1, 'rgba(8, 14, 18, 0)');
    ctx.fillStyle = wGlow1;
    ctx.fillRect(0, 0, W, H);

    const wGlow2 = ctx.createRadialGradient(590, 195, 18, 580, 200, 270);
    wGlow2.addColorStop(0, 'rgba(242, 126, 44, 0.85)');
    wGlow2.addColorStop(0.5, 'rgba(130, 52, 20, 0.32)');
    wGlow2.addColorStop(1, 'rgba(6, 12, 16, 0)');
    ctx.fillStyle = wGlow2;
    ctx.fillRect(0, 0, W, H);

    // Architectural dark window mullions & soft motion-blurred foreground shadow
    ctx.fillStyle = 'rgba(6, 16, 20, 0.82)';
    ctx.fillRect(310, 0, 18, H);
    ctx.fillRect(0, 268, W, 14);
    const diag = ctx.createLinearGradient(220, 0, 500, H);
    diag.addColorStop(0, 'rgba(4, 14, 18, 0.0)');
    diag.addColorStop(0.5, 'rgba(4, 14, 18, 0.86)');
    diag.addColorStop(1, 'rgba(4, 14, 18, 0.96)');
    ctx.fillStyle = diag;
    ctx.beginPath();
    ctx.moveTo(260, H);
    ctx.lineTo(390, 88);
    ctx.lineTo(540, H);
    ctx.closePath();
    ctx.fill();

    // Soft out-of-focus rain-drop highlights
    for (let i = 0; i < 18; i++) {
      const rx = (i * 137 + 40) % W;
      const ry = (i * 89 + 30) % H;
      const rr = 8 + (i % 5) * 9;
      const rg = ctx.createRadialGradient(rx, ry, 1, rx, ry, rr);
      rg.addColorStop(0, 'rgba(255, 224, 175, 0.65)');
      rg.addColorStop(1, 'rgba(255, 160, 80, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (shot.mood === 'bokeh' || shot.mood === 'taillights') {
    // Rich anamorphic night bokeh orbs & horizontal lens streaks!
    for (let i = 0; i < 24; i++) {
      const bx = ((i * 173 + seed * 91) % (W + 80)) - 40;
      const by = ((i * 97 + seed * 53) % (H - 40)) + 20;
      const br = 22 + ((i * 31) % 72);
      const orb = ctx.createRadialGradient(bx, by, 2, bx, by, br);
      orb.addColorStop(0, i % 3 === 0 ? '#ffffffaa' : warm + 'bb');
      orb.addColorStop(0.45, warm + '44');
      orb.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    // Signature horizontal anamorphic cyan/amber streak
    const streak = ctx.createLinearGradient(0, H * 0.52, W, H * 0.52);
    streak.addColorStop(0, 'rgba(0,0,0,0)');
    streak.addColorStop(0.35, warm + '99');
    streak.addColorStop(0.5, '#ffffffcc');
    streak.addColorStop(0.65, warm + '99');
    streak.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = streak;
    ctx.fillRect(0, H * 0.50, W, 10);
  } else {
    // Architectural moody tunnel / sodium neon street with wet floor reflection
    const light = ctx.createRadialGradient(W * 0.58, H * 0.44, 15, W * 0.58, H * 0.44, 340);
    light.addColorStop(0, warm + 'dd');
    light.addColorStop(0.45, sky + '99');
    light.addColorStop(1, 'rgba(4,8,10,0)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, W, H);

    // Perspective architectural pillars
    ctx.fillStyle = 'rgba(4, 7, 10, 0.72)';
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * 140;
      ctx.fillRect(x, 0, 26, H);
    }
    // Wet tarmac light reflection pool
    const refl = ctx.createLinearGradient(0, H * 0.68, 0, H);
    refl.addColorStop(0, 'rgba(0,0,0,0.65)');
    refl.addColorStop(0.5, warm + '44');
    refl.addColorStop(1, 'rgba(0,0,0,0.85)');
    ctx.fillStyle = refl;
    ctx.fillRect(0, H * 0.68, W, H * 0.32);
  }

  // Subtle 35mm cinema vignette + fine organic film grain
  const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.46)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export class GalleryFilmScene {
  constructor(canvas, refs, config) {
    this.canvas = canvas;
    this.refs = refs;
    this.config = config;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setSize(canvas.width, canvas.height, false);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, canvas.width / canvas.height, 0.1, 60);
    this.camera.position.set(0, 0, 9.2);
    this.camera.lookAt(0, 0, 0);

    // Wide anamorphic cinema frame geometry (2.05 : 1)
    const geo = new THREE.PlaneGeometry(3.45, 1.68);
    this.meshes = config.shots.map((shot, i) => {
      const tex = createCinemaStillTexture(shot, i + 1);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
      const mesh = new THREE.Mesh(geo, mat);
      this.scene.add(mesh);
      return mesh;
    });

    this.refs.headerTitle.textContent = config.headerTitle;
    this._buildShotGrid();
  }

  _buildShotGrid() {
    this.refs.grid.innerHTML = '';
    this.cellEls = this.config.shots.map((s) => {
      const cell = document.createElement('div');
      cell.className = 'shot-cell';
      cell.innerHTML = `
        <div class="shot-top"><span class="shot-idx">${s.idx}</span><span class="shot-name">${s.name}</span></div>
        <div class="shot-time">${s.time}</div>
      `;
      this.refs.grid.appendChild(cell);
      return cell;
    });
  }

  renderFrame(frame, totalFrames) {
    const pr = frame / Math.max(1, totalFrames - 1);
    const shots = this.config.shots;

    // Choreographed editorial director scrub:
    // Holds on iconic Duo Rooftop + Amber Silhouette spread (index 4.5), glides forward to 7.5, then sweeps back to 3.5!
    let scroll;
    if (pr < 0.16) {
      scroll = 4.5;
    } else if (pr < 0.56) {
      const k = easeInOutCubic((pr - 0.16) / 0.40);
      scroll = 4.5 + k * 3.0;
    } else if (pr < 0.68) {
      scroll = 7.5;
    } else {
      const k = easeInOutCubic((pr - 0.68) / 0.32);
      scroll = 7.5 - k * 3.0;
    }

    // Authentic wide V-split perspective Coverflow (exact match to film_ref.jpg!)
    this.meshes.forEach((mesh, i) => {
      const rel = i - scroll;
      const side = Math.sign(rel);
      const absRel = Math.abs(rel);

      const x =
        absRel < 1.0
          ? side * (1.18 + absRel * 1.45)
          : side * (2.63 + (absRel - 1.0) * 0.92);
      const rotY = side === 0 ? 0 : -side * (0.34 + Math.min(absRel, 2.0) * 0.05);
      const z = -Math.min(absRel, 5.0) * 0.68;

      mesh.position.set(x, -0.04, z);
      mesh.rotation.set(0, rotY, 0);
      // Graceful cinema dimming on far wings
      const lum = Math.max(0.18, 1.0 - Math.max(0, absRel - 0.6) * 0.36);
      mesh.material.color.setRGB(lum, lum, lum);
      mesh.renderOrder = 30 - Math.round(absRel * 4);
    });

    this.renderer.render(this.scene, this.camera);

    // Sync top-right director slate + bottom 6x2 shot index grid
    const activeIdx = Math.max(0, Math.min(shots.length - 1, Math.floor(scroll)));
    const active = shots[activeIdx];
    this.refs.code.textContent = active.code;
    this.refs.counter.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${shots.length}`;
    this.refs.title.textContent = active.title;
    this.refs.meta.textContent = active.meta;

    this.cellEls.forEach((el, i) => {
      el.classList.toggle('active', i === activeIdx);
    });
  }
}
