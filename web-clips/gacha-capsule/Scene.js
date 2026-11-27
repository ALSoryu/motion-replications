import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}
function easeOutCubic(t) {
  const k = clamp01(t);
  return 1 - Math.pow(1 - k, 3);
}
function easeInOutCubic(t) {
  const k = clamp01(t);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}
function easeOutBounce(t) {
  const x = clamp01(t);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) { const u = x - 1.5 / d1; return n1 * u * u + 0.75; }
  if (x < 2.5 / d1) { const u = x - 2.25 / d1; return n1 * u * u + 0.9375; }
  const u = x - 2.625 / d1;
  return n1 * u * u + 0.984375;
}

// Procedural high-res Canvas2D coin face texture with metallic bevel rim + crisp vector emblem
function makeCoinFaceTexture(coin, isBack = false) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  // Outer machined gunmetal chrome ring
  const rimGrad = ctx.createLinearGradient(0, 0, size, size);
  rimGrad.addColorStop(0, '#5a6370');
  rimGrad.addColorStop(0.35, '#1d222a');
  rimGrad.addColorStop(0.65, '#8c96a4');
  rimGrad.addColorStop(1, '#262c36');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, size, size);

  // Inner metallic groove ring
  ctx.beginPath();
  ctx.arc(cx, cy, 232, 0, Math.PI * 2);
  ctx.fillStyle = '#1b1f26';
  ctx.fill();

  // Enamel colored coin face
  ctx.beginPath();
  ctx.arc(cx, cy, 214, 0, Math.PI * 2);
  ctx.fillStyle = coin.color;
  ctx.fill();

  // Subtle top glossy sheen on enamel
  const sheen = ctx.createRadialGradient(cx - 60, cy - 80, 10, cx, cy, 220);
  sheen.addColorStop(0, 'rgba(255,255,255,0.24)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = sheen;
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = coin.textColor;
  ctx.strokeStyle = coin.textColor;

  if (coin.icon === 'spotify' && !isBack) {
    // Crisp 3 curved Spotify waves
    ctx.lineCap = 'round';
    ctx.lineWidth = 22;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const r = 135 - i * 32;
      const yOff = 58 + i * 16;
      ctx.arc(0, yOff, r, -Math.PI * 0.72, -Math.PI * 0.28);
      ctx.stroke();
    }
  } else if (coin.icon === 'spotify' && isBack) {
    ctx.font = '800 94px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPOT', 0, 4);
  } else if (coin.icon === 'swoosh') {
    ctx.beginPath();
    ctx.moveTo(-110, 18);
    ctx.bezierCurveTo(-90, 90, -15, 75, 132, -52);
    ctx.bezierCurveTo(-18, 22, -62, 34, -74, -22);
    ctx.bezierCurveTo(-95, -4, -114, 4, -110, 18);
    ctx.closePath();
    ctx.fill();
  } else if (coin.icon === 'apple') {
    // Crisp minimalist apple glyph
    ctx.beginPath();
    ctx.ellipse(-34, 18, 48, 66, -0.18, 0, Math.PI * 2);
    ctx.ellipse(34, 18, 48, 66, 0.18, 0, Math.PI * 2);
    ctx.fill();
    // Leaf
    ctx.beginPath();
    ctx.ellipse(18, -78, 16, 30, 0.55, 0, Math.PI * 2);
    ctx.fill();
    // Bite cutout
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = coin.color;
    ctx.beginPath();
    ctx.arc(82, 4, 34, 0, Math.PI * 2);
    ctx.fill();
  } else if (coin.icon === 'disney') {
    ctx.font = 'italic 700 84px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Disney', 0, 6);
  } else {
    const txt = coin.label || coin.name.slice(0, 4).toUpperCase();
    const fs = txt.length <= 2 ? 128 : txt.length <= 4 ? 92 : 68;
    ctx.font = `800 ${fs}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, 0, 4);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.center.set(0.5, 0.5);
  tex.rotation = isBack ? Math.PI / 2 : -Math.PI / 2;
  tex.anisotropy = 8;
  return tex;
}

// Knurled/ridged metallic silver coin edge texture
function makeKnurledEdgeTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#525b68';
  ctx.fillRect(0, 0, 512, 64);
  for (let x = 0; x < 512; x += 6) {
    ctx.fillStyle = '#c8d2de';
    ctx.fillRect(x, 4, 2, 56);
    ctx.fillStyle = '#1f252e';
    ctx.fillRect(x + 2, 4, 2, 56);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

// Build smooth glass half-capsule LatheGeometry
function buildCapsuleHalfGeometry(radius, cylHeight, isTop) {
  const pts = [];
  const segs = 28;
  if (isTop) {
    // Dome cap from bottom lip (y=0) up cylinder then hemisphere to apex
    pts.push(new THREE.Vector2(radius, 0));
    pts.push(new THREE.Vector2(radius, cylHeight));
    for (let i = 1; i <= segs; i++) {
      const a = (i / segs) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.cos(a) * radius, cylHeight + Math.sin(a) * radius));
    }
  } else {
    // Bottom cup from bottom apex up hemisphere then cylinder to lip (y=cylHeight)
    for (let i = 0; i <= segs; i++) {
      const a = -Math.PI / 2 + (i / segs) * (Math.PI / 2);
      pts.push(new THREE.Vector2(Math.cos(a) * radius, Math.sin(a) * radius));
    }
    pts.push(new THREE.Vector2(radius, cylHeight));
  }
  return new THREE.LatheGeometry(pts, 64);
}

export class GachaCapsuleScene {
  constructor(canvas, toastRefs, config) {
    this.canvas = canvas;
    this.toastRefs = toastRefs;
    this.config = config;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(canvas.width, canvas.height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    this.scene = new THREE.Scene();

    // Bright soft studio HDRI reflections using Three.js RoomEnvironment!
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(34, canvas.width / canvas.height, 0.1, 50);
    this.camera.position.set(0, 0.72, 12.6);
    this.camera.lookAt(0, 0.25, 0);

    // Studio softbox lighting
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 8, 6);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbe8ff, 1.1);
    fillLight.position.set(-5, 3, 5);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.6);
    rimLight.position.set(0, 4, -6);
    this.scene.add(rimLight);

    // Root container for real 3D objects + mirrored reflection clone!
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    // Soft studio contact shadow disc on the floor (y = -1.78)
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d');
    const sg = sctx.createRadialGradient(128, 128, 6, 128, 128, 122);
    sg.addColorStop(0, 'rgba(18, 22, 32, 0.34)');
    sg.addColorStop(0.45, 'rgba(18, 22, 32, 0.14)');
    sg.addColorStop(1, 'rgba(18, 22, 32, 0.0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 256, 256);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas),
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.1), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.78, 0);
    this.scene.add(shadowPlane);

    this._buildRig();
  }

  _createGlassMaterials() {
    const outerGlass = new THREE.MeshPhysicalMaterial({
      color: 0xe8edf5,
      metalness: 0.12,
      roughness: 0.06,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 2.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    // Subtle dark Fresnel glass silhouette rim ShaderMaterial so clear glass dome pops crisply on white!
    const fresnelRim = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color(0x2d3542) },
        uAlpha: { value: 0.52 },
      },
      vertexShader: `
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormalV = normalize(normalMatrix * normal);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uAlpha;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        void main() {
          float fres = pow(1.0 - abs(dot(normalize(vNormalV), normalize(vViewDir))), 2.8);
          gl_FragColor = vec4(uColor, fres * uAlpha);
        }
      `,
    });
    const rimOutline = new THREE.MeshStandardMaterial({
      color: 0x3b4252,
      metalness: 0.65,
      roughness: 0.25,
      transparent: true,
      opacity: 0.42,
    });
    const blueCollar = new THREE.MeshPhysicalMaterial({
      color: this.config.collarColor,
      metalness: 0.72,
      roughness: 0.16,
      clearcoat: 1.0,
      envMapIntensity: 1.8,
    });
    return { outerGlass, fresnelRim, rimOutline, blueCollar };
  }

  _buildCapsuleAndCoins(targetGroup, isMirror = false) {
    const mats = this._createGlassMaterials();
    if (isMirror) {
      mats.outerGlass.opacity = 0.14;
      mats.blueCollar.transparent = true;
      mats.blueCollar.opacity = 0.42;
    }

    const R = 1.24;
    const cupGeo = buildCapsuleHalfGeometry(R, 0.92, false);
    const capGeo = buildCapsuleHalfGeometry(R * 1.01, 0.88, true);

    // Bottom glass cup group
    const cupGroup = new THREE.Group();
    cupGroup.position.set(0, -0.52, 0);
    const cupMesh = new THREE.Mesh(cupGeo, mats.outerGlass);
    cupMesh.renderOrder = 3;
    cupGroup.add(cupMesh);
    const cupFresnel = new THREE.Mesh(cupGeo, mats.fresnelRim);
    cupFresnel.renderOrder = 4;
    cupGroup.add(cupFresnel);

    // Subtle specular outer silhouette rim around bottom cup
    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(R, 0.068, 24, 72), mats.blueCollar);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.y = 0.88;
    rimRing.renderOrder = 4;
    cupGroup.add(rimRing);

    const lipHighlight = new THREE.Mesh(new THREE.TorusGeometry(R * 0.985, 0.018, 12, 64), mats.rimOutline);
    lipHighlight.rotation.x = Math.PI / 2;
    lipHighlight.position.y = 0.95;
    cupGroup.add(lipHighlight);

    targetGroup.add(cupGroup);

    // Top glass dome cap group
    const capGroup = new THREE.Group();
    const capMesh = new THREE.Mesh(capGeo, mats.outerGlass);
    capMesh.renderOrder = 5;
    capGroup.add(capMesh);
    const capFresnel = new THREE.Mesh(capGeo, mats.fresnelRim);
    capFresnel.renderOrder = 6;
    capGroup.add(capFresnel);
    targetGroup.add(capGroup);

    // 5 Chunky 3D Metallic Brand Coins
    const edgeTex = makeKnurledEdgeTexture();
    const coinGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.18, 48);
    // Rotate coin geometry so faces point along +Z/-Z when rotation is 0!
    coinGeo.rotateX(Math.PI / 2);

    const coinMeshes = this.config.coins.map((coin) => {
      const edgeMat = new THREE.MeshStandardMaterial({
        map: edgeTex,
        bumpMap: edgeTex,
        bumpScale: 0.03,
        metalness: 0.88,
        roughness: 0.24,
        transparent: isMirror,
        opacity: isMirror ? 0.36 : 1.0,
      });
      const frontMat = new THREE.MeshPhysicalMaterial({
        map: makeCoinFaceTexture(coin, false),
        metalness: 0.18,
        roughness: 0.20,
        clearcoat: 0.9,
        transparent: isMirror,
        opacity: isMirror ? 0.36 : 1.0,
      });
      const backMat = new THREE.MeshPhysicalMaterial({
        map: makeCoinFaceTexture(coin, true),
        metalness: 0.18,
        roughness: 0.20,
        clearcoat: 0.9,
        transparent: isMirror,
        opacity: isMirror ? 0.36 : 1.0,
      });
      const mesh = new THREE.Mesh(coinGeo, [edgeMat, frontMat, backMat]);
      mesh.renderOrder = 2;
      targetGroup.add(mesh);
      return mesh;
    });

    return { cupGroup, capGroup, coinMeshes };
  }

  _buildRig() {
    this.mainRig = this._buildCapsuleAndCoins(this.worldGroup, false);

    // Mirrored reflection group flipped vertically across floor plane y = -1.78!
    this.mirrorGroup = new THREE.Group();
    this.mirrorGroup.position.set(0, -3.56, 0);
    this.mirrorGroup.scale.set(1, -1, 1);
    this.scene.add(this.mirrorGroup);
    this.mirrorRig = this._buildCapsuleAndCoins(this.mirrorGroup, true);
  }

  _applyTransforms(rig, t) {
    // Cap animation: opens smoothly up & tilts right (-0.09 rad) at t=0.4s..5.0s, closes cleanly at end!
    const openIn = easeOutCubic((t - 0.15) / 0.75);
    const closeOut = easeInOutCubic((t - 5.15) / 0.72);
    const openAmt = openIn * (1 - closeOut);

    rig.capGroup.position.set(
      0.24 * openAmt,
      0.38 + 1.56 * openAmt + Math.sin(t * 2.2) * 0.04 * openAmt,
      -0.06 * openAmt
    );
    rig.capGroup.rotation.set(0.06 * openAmt, 0, -0.095 * openAmt);

    // Clean non-intersecting layered coin stack inside the lower glass cup (matching gacha_2.jpg!)
    const restPos = [
      [0.00, -1.44, 0.00],   // Coin 0: Disney (bottom flat)
      [0.14, -1.24, -0.06],  // Coin 1: Nike (layered cleanly above)
      [-0.12, -1.04, 0.04],  // Coin 2: KO (layered cleanly above)
      [-0.04, -0.82, 0.12],  // Coin 3: Spotify (hero front-tilted!)
      [0.06, -0.58, -0.06],  // Coin 4: Apple (top resting coin)
    ];
    const restRot = [
      [1.46, 0.06, 0.04],
      [1.36, -0.18, -0.14],
      [1.28, 0.22, 0.18],
      [1.12, 0.10, -0.08],
      [1.22, -0.14, 0.12],
    ];

    // Orbital showcase positions cleanly inside the iPhone screen (matching gacha_1.jpg!)
    const orbitPos = [
      [0.0, -1.32, 0.0],     // Disney already settled at base
      [0.04, -0.56, 0.22],   // Nike diving into cup
      [-0.06, 0.96, 0.12],   // KO diving down center
      [-1.54, 0.08, 0.36],   // Spotify orbiting left
      [1.52, 0.44, 0.14],    // Apple orbiting right
    ];
    const orbitRot = [
      [1.1, 0.2, 0.1],
      [0.22, -0.52, -0.25],
      [0.14, 0.62, -0.12],
      [0.08, 0.36, 0.05],
      [0.10, -0.32, -0.08],
    ];

    // Staggered drop schedule (1 coin lands cleanly every ~0.82s!)
    const dropStarts = [0.55, 1.35, 2.15, 3.05, 3.85];

    rig.coinMeshes.forEach((mesh, i) => {
      const startT = dropStarts[i];
      const appear = easeOutCubic((t - 0.18 - i * 0.07) / 0.55);
      const dropP = clamp01((t - startT) / 0.88);
      const landEase = easeOutBounce(dropP);
      const arcLift = Math.sin(dropP * Math.PI) * (i >= 3 ? 1.55 : 0.72);

      // Start inside closed capsule -> burst out to orbit -> drop smoothly into cup!
      const ox = orbitPos[i][0] * appear + Math.sin(t * 2.4 + i) * 0.06 * (1 - dropP);
      const oy = -0.85 + (orbitPos[i][1] + 0.85) * appear + Math.cos(t * 2.1 + i) * 0.06 * (1 - dropP);
      const oz = orbitPos[i][2] * appear;

      const px = ox + (restPos[i][0] - ox) * easeInOutCubic(dropP);
      const py = oy + (restPos[i][1] - oy) * landEase + arcLift;
      const pz = oz + (restPos[i][2] - oz) * easeInOutCubic(dropP);

      mesh.position.set(px, py, pz);

      const spin = (1 - easeOutCubic(dropP)) * (i === 3 ? Math.PI : 0.5) + dropP * Math.PI * 2;
      mesh.rotation.set(
        orbitRot[i][0] + (restRot[i][0] - orbitRot[i][0]) * easeInOutCubic(dropP),
        orbitRot[i][1] + (restRot[i][1] - orbitRot[i][1]) * easeInOutCubic(dropP) + (dropP > 0 && dropP < 1 ? spin * 0.45 : 0),
        orbitRot[i][2] + (restRot[i][2] - orbitRot[i][2]) * easeInOutCubic(dropP)
      );
      const sc = 0.72 + 0.28 * appear;
      mesh.scale.setScalar(sc);
    });
  }

  renderFrame(frame, totalFrames, fps) {
    const t = frame / fps;
    this._applyTransforms(this.mainRig, t);
    this._applyTransforms(this.mirrorRig, t);
    this.renderer.render(this.scene, this.camera);

    // Update bottom floating toast HUD as each coin lands!
    const landTimes = [1.05, 1.85, 2.65, 3.55, 4.35];
    let activeIdx = 0;
    for (let i = 0; i < landTimes.length; i++) {
      if (t >= landTimes[i]) activeIdx = i;
    }
    const coin = this.config.coins[activeIdx];
    const dt = Math.max(0, t - landTimes[activeIdx]);
    const pop = dt < 0.24 ? 1 + 0.06 * Math.sin((dt / 0.24) * Math.PI) : 1;

    this.toastRefs.pill.style.transform = `translateX(-50%) scale(${pop.toFixed(4)})`;
    this.toastRefs.dot.style.background = coin.color;
    this.toastRefs.dot.style.color = coin.textColor;
    this.toastRefs.dot.textContent = coin.label ? coin.label.slice(0, 2) : coin.name[0];
    this.toastRefs.name.textContent = coin.name;
    this.toastRefs.shares.textContent = coin.shares;
    this.toastRefs.counter.textContent = `${activeIdx + 1}/${this.config.coins.length}`;
  }
}
