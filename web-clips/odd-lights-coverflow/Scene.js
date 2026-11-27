import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Procedurally renders a photo-real studio cyclorama 3D photograph of each designer lamp into a CanvasTexture
function renderStudioLampTexture(renderer, envMap, spec) {
  const W = 512;
  const H = 680;
  const rt = new THREE.WebGLRenderTarget(W, H, {
    samples: 4,
    type: THREE.UnsignedByteType,
  });

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#aeb4ba');
  scene.environment = envMap;
  scene.environmentIntensity = 0.22;

  const cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 40);
  cam.position.set(0, 1.35, 6.2);
  cam.lookAt(0, 1.05, 0);

  // Sculpted directional studio photography lighting (rich tonal contrast, crisp lamp shading!)
  const hemi = new THREE.HemisphereLight(0xf2f4f7, 0x7b838c, 0.48);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff8ee, 1.35);
  key.position.set(-3.2, 5.2, 3.8);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xdce6f2, 0.28);
  rim.position.set(3.8, 2.2, 2.6);
  scene.add(rim);

  // Crisp studio photography tabletop (#dce0e4) against deeper seamless grey backdrop wall (#9fa6ad)
  const tableMat = new THREE.MeshStandardMaterial({ color: 0xdce0e4, roughness: 0.82, metalness: 0.0 });
  const table = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), tableMat);
  table.rotation.x = -Math.PI / 2;
  table.position.y = 0;
  scene.add(table);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x9aa1a8, roughness: 0.96, metalness: 0.0 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), wallMat);
  wall.position.set(0, 4.5, -2.1);
  scene.add(wall);

  // Soft contact shadow decal directly beneath lamp base
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 128;
  shCanvas.height = 128;
  const sctx = shCanvas.getContext('2d');
  const sg = sctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  sg.addColorStop(0, 'rgba(20,24,30,0.28)');
  sg.addColorStop(0.55, 'rgba(20,24,30,0.09)');
  sg.addColorStop(1, 'rgba(20,24,30,0)');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 128, 128);
  const shadowDecal = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.85),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shCanvas), transparent: true, depthWrite: false })
  );
  shadowDecal.rotation.x = -Math.PI / 2;
  shadowDecal.position.set(0.08, 0.004, 0.02);
  scene.add(shadowDecal);

  // Build trailing power cord along studio table to the right!
  const cordPts = [
    new THREE.Vector3(0.32, 0.025, 0.0),
    new THREE.Vector3(0.85, 0.02, 0.14),
    new THREE.Vector3(1.55, 0.02, -0.04),
    new THREE.Vector3(2.4, 0.02, 0.05),
  ];
  const cordCurve = new THREE.CatmullRomCurve3(cordPts);
  const cordColor = spec.type === 'crease' ? 0xc2a83c : spec.type === 'shag' ? 0x921922 : spec.type === 'fold' ? 0x3b5372 : 0x6c727a;
  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(cordCurve, 28, 0.022, 8, false),
    new THREE.MeshStandardMaterial({ color: cordColor, roughness: 0.65 })
  );
  scene.add(cord);

  // Build bespoke 3D sculptural lamp per card type!
  const lamp = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: spec.accent, roughness: 0.35, metalness: 0.12 });

  const addBaseAndStem = (stemH = 1.15, mat = baseMat, curved = false) => {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.11, 40), mat);
    base.position.y = 0.055;
    lamp.add(base);
    if (curved) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.10, 0),
        new THREE.Vector3(0.30, 0.58, 0),
        new THREE.Vector3(0.36, 1.05, 0),
        new THREE.Vector3(0.08, 1.48, 0),
      ]);
      const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.032, 12, false), mat);
      lamp.add(stem);
    } else {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, stemH, 20), mat);
      stem.position.y = 0.08 + stemH * 0.5;
      lamp.add(stem);
    }
  };

  if (spec.type === 'cone') {
    // Iconic Traffic Cone Lamp (orange matte body + 2 reflective silver bands + warm glow underneath!)
    addBaseAndStem(1.05, baseMat, false);
    const coneTexCanvas = document.createElement('canvas');
    coneTexCanvas.width = 256;
    coneTexCanvas.height = 256;
    const ctx = coneTexCanvas.getContext('2d');
    ctx.fillStyle = '#ea5313';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#d3d7dc';
    ctx.fillRect(0, 56, 256, 40);
    ctx.fillRect(0, 124, 256, 46);
    const coneTex = new THREE.CanvasTexture(coneTexCanvas);
    coneTex.colorSpace = THREE.SRGBColorSpace;
    const coneMat = new THREE.MeshStandardMaterial({ map: coneTex, roughness: 0.42, metalness: 0.08, side: THREE.DoubleSide });
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.56, 1.32, 48, 1, true), coneMat);
    cone.position.y = 1.46;
    lamp.add(cone);
    // Warm tungsten inner glow disc
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(0.53, 32),
      new THREE.MeshBasicMaterial({ color: 0xffd7a8 })
    );
    glow.rotation.x = Math.PI / 2;
    glow.position.y = 0.82;
    lamp.add(glow);
  } else if (spec.type === 'crease') {
    // Iconic Butter-Yellow Pleated Accordion Lamp!
    addBaseAndStem(1.45, baseMat, false);
    const pleats = 36;
    const pos = [];
    const rTop = 0.16;
    const rBot = 0.78;
    const h = 0.78;
    const yBot = 1.18;
    for (let i = 0; i < pleats; i++) {
      const a0 = (i / pleats) * Math.PI * 2;
      const a1 = ((i + 0.5) / pleats) * Math.PI * 2;
      const a2 = ((i + 1) / pleats) * Math.PI * 2;
      const rIn = rBot * 0.89;
      const rOut = rBot * 1.03;
      const rtIn = rTop * 0.90;
      const rtOut = rTop * 1.05;
      // Left facet
      pos.push(
        Math.cos(a0) * rOut, yBot, Math.sin(a0) * rOut,
        Math.cos(a1) * rIn, yBot, Math.sin(a1) * rIn,
        Math.cos(a0) * rtOut, yBot + h, Math.sin(a0) * rtOut,
        Math.cos(a1) * rIn, yBot, Math.sin(a1) * rIn,
        Math.cos(a1) * rtIn, yBot + h, Math.sin(a1) * rtIn,
        Math.cos(a0) * rtOut, yBot + h, Math.sin(a0) * rtOut
      );
      // Right facet
      pos.push(
        Math.cos(a1) * rIn, yBot, Math.sin(a1) * rIn,
        Math.cos(a2) * rOut, yBot, Math.sin(a2) * rOut,
        Math.cos(a1) * rtIn, yBot + h, Math.sin(a1) * rtIn,
        Math.cos(a2) * rOut, yBot, Math.sin(a2) * rOut,
        Math.cos(a2) * rtOut, yBot + h, Math.sin(a2) * rtOut,
        Math.cos(a1) * rtIn, yBot + h, Math.sin(a1) * rtIn
      );
    }
    const pleatGeo = new THREE.BufferGeometry();
    pleatGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    pleatGeo.computeVertexNormals();
    const pleatMat = new THREE.MeshStandardMaterial({
      color: 0xeac530,
      roughness: 0.58,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    lamp.add(new THREE.Mesh(pleatGeo, pleatMat));
  } else if (spec.type === 'shag') {
    // Iconic Crimson Shaggy Fur Dome Lamp on Curved Red Stem!
    addBaseAndStem(1.4, baseMat, true);
    const coreDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.54),
      new THREE.MeshStandardMaterial({ color: 0x9b0a10, roughness: 0.92 })
    );
    coreDome.position.y = 1.24;
    lamp.add(coreDome);

    // 480 plush crimson fur strands radiating around dome using InstancedMesh!
    const strandGeo = new THREE.ConeGeometry(0.036, 0.36, 5);
    strandGeo.translate(0, 0.16, 0);
    const strandMat = new THREE.MeshStandardMaterial({ color: 0xcc121b, roughness: 0.85 });
    const count = 480;
    const strands = new THREE.InstancedMesh(strandGeo, strandMat, count);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (i / count) * 0.92) * 0.56;
      const theta = i * 2.39996;
      const r = 0.64;
      const x = Math.sin(phi) * Math.cos(theta) * r;
      const y = Math.cos(phi) * r + 1.24;
      const z = Math.sin(phi) * Math.sin(theta) * r;
      dummy.position.set(x, y, z);
      // Droop slightly outward & downward like real shag fur!
      dummy.lookAt(x * 1.9, y - 0.55, z * 1.9);
      dummy.rotateX(Math.PI / 2);
      dummy.scale.set(0.85 + (i % 5) * 0.1, 0.85 + (i % 7) * 0.08, 0.85);
      dummy.updateMatrix();
      strands.setMatrixAt(i, dummy.matrix);
    }
    lamp.add(strands);

    // Subtle frosted bulb peeking underneath
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xfff3e0, emissive: 0xffd2a0, emissiveIntensity: 0.45 })
    );
    bulb.position.set(0, 1.22, 0);
    lamp.add(bulb);
  } else if (spec.type === 'scoop') {
    // Iconic Bauhaus Warm-Ivory Angled Funnel Spotlight Lamp!
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xe6decb, roughness: 0.42, metalness: 0.06, side: THREE.DoubleSide });
    addBaseAndStem(1.42, creamMat, false);
    const head = new THREE.Group();
    head.position.set(-0.08, 1.62, 0);
    head.rotation.z = 0.68;
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.44, 0.88, 40, 1, true), creamMat);
    head.add(funnel);
    // Warm shaded interior cavity inside funnel so opening reads unmistakably 3D!
    const innerFunnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.41, 0.84, 36, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xc2b8a3, roughness: 0.8, side: THREE.BackSide })
    );
    head.add(innerFunnel);
    // Dark charcoal lip trim on funnel opening
    const trim = new THREE.Mesh(
      new THREE.TorusGeometry(0.44, 0.020, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.35 })
    );
    trim.rotation.x = Math.PI / 2;
    trim.position.y = -0.44;
    head.add(trim);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 32), creamMat);
    cap.position.y = 0.52;
    head.add(cap);
    lamp.add(head);
  } else if (spec.type === 'fold') {
    // Faceted Indigo Origami Lamp
    addBaseAndStem(1.3, baseMat, false);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.72, 0.82, 7),
      new THREE.MeshStandardMaterial({ color: 0x3f5e84, roughness: 0.52, flatShading: true })
    );
    shade.position.y = 1.56;
    lamp.add(shade);
  } else if (spec.type === 'sieve') {
    // Brushed Stainless Steel Colander Lamp with Chrome Handles!
    const steel = new THREE.MeshStandardMaterial({ color: 0xd0d6dd, metalness: 0.86, roughness: 0.22, side: THREE.DoubleSide });
    addBaseAndStem(1.25, steel, false);
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.66, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.52), steel);
    bowl.position.y = 1.24;
    lamp.add(bowl);
    const handleL = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 12, 24, Math.PI), steel);
    handleL.position.set(-0.66, 1.32, 0);
    handleL.rotation.z = Math.PI / 2;
    lamp.add(handleL);
    const handleR = handleL.clone();
    handleR.position.x = 0.66;
    handleR.rotation.z = -Math.PI / 2;
    lamp.add(handleR);
  } else if (spec.type === 'blush') {
    // Glossy Rose-Pink Disc Lamp
    addBaseAndStem(1.2, baseMat, false);
    const disc = new THREE.Mesh(
      new THREE.SphereGeometry(0.64, 36, 36),
      new THREE.MeshPhysicalMaterial({ color: 0xee96b2, roughness: 0.18, clearcoat: 1.0 })
    );
    disc.scale.set(1.0, 0.85, 0.42);
    disc.position.y = 1.56;
    lamp.add(disc);
  } else {
    // Forest-Olive Ceramic Handle Lamp
    addBaseAndStem(1.15, baseMat, false);
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.52, 0.72, 36),
      new THREE.MeshStandardMaterial({ color: 0x3b4a3e, roughness: 0.46 })
    );
    shade.position.y = 1.55;
    lamp.add(shade);
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.045, 16, 36, Math.PI * 1.2),
      new THREE.MeshStandardMaterial({ color: 0x2f3b31, roughness: 0.45 })
    );
    arch.position.set(0.32, 1.55, 0);
    arch.rotation.z = -Math.PI * 0.6;
    lamp.add(arch);
  }

  scene.add(lamp);

  renderer.setRenderTarget(rt);
  renderer.render(scene, cam);
  renderer.setRenderTarget(null);

  return rt.texture;
}

export class OddLightsCoverflowScene {
  constructor(canvas, uiRefs, config) {
    this.canvas = canvas;
    this.uiRefs = uiRefs;
    this.config = config;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(canvas.width, canvas.height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.scene = new THREE.Scene();
    // Crisp editorial camera matching Odd Lights reference framing!
    this.camera = new THREE.PerspectiveCamera(32, canvas.width / canvas.height, 0.1, 50);
    this.camera.position.set(0, -0.18, 9.6);
    this.camera.lookAt(0, -0.18, 0);

    // Pre-render all 8 3D PBR Studio Lamp Photographs into crisp WebGL textures!
    const cardGeo = new THREE.PlaneGeometry(2.22, 2.95);
    this.cardMeshes = config.cards.map((spec) => {
      const tex = renderStudioLampTexture(this.renderer, this.envMap, spec);
      const mat = new THREE.MeshBasicMaterial({ map: tex });
      const mesh = new THREE.Mesh(cardGeo, mat);
      this.scene.add(mesh);
      return mesh;
    });

    // Mount brand typography
    this.uiRefs.brandLeft.textContent = config.brandLeft;
    this.uiRefs.brandRight.textContent = config.brandRight;
  }

  renderFrame(frame, totalFrames, fps) {
    const pr = frame / Math.max(1, totalFrames - 1);

    // Choreographed editorial Coverflow scroll matching reference clip:
    // Sweeps smoothly from index 3.2 -> 0.5 -> 4.2 with crisp hold pauses on hero spreads!
    let scrollPos;
    if (pr < 0.15) {
      scrollPos = 2.6;
    } else if (pr < 0.52) {
      const k = easeInOutCubic((pr - 0.15) / 0.37);
      scrollPos = 2.6 - k * 2.1; // glides cleanly to OL-001 Shag + OL-002 Scoop spread!
    } else if (pr < 0.66) {
      scrollPos = 0.5;
    } else {
      const k = easeInOutCubic((pr - 0.66) / 0.34);
      scrollPos = 0.5 + k * 2.8; // sweeps smoothly right across Cone, Crease, Fold!
    }

    // Position cards in authentic V-split perspective Coverflow (matching coverflow_1.jpg & coverflow_2.jpg!)
    this.cardMeshes.forEach((mesh, i) => {
      const rel = i - scrollPos; // 0 = center V-axis
      const side = Math.sign(rel);
      const absRel = Math.abs(rel);

      // Center open spread gap between left & right hero cards + tight accordion stack on wings!
      const spreadX =
        absRel < 1.0
          ? side * (0.58 + absRel * 1.12)
          : side * (1.70 + (absRel - 1.0) * 0.72);

      // Authentic inward-angled perspective tilt (left cards angle +Y, right cards angle -Y!)
      const rotY = side === 0 ? 0 : -side * (0.36 + Math.min(absRel, 2.0) * 0.06);
      const posZ = -Math.min(absRel, 4.0) * 0.42;

      mesh.position.set(spreadX, 0.34, posZ);
      mesh.rotation.set(0, rotY, 0);
      mesh.renderOrder = 20 - Math.round(absRel * 4);
    });

    this.renderer.render(this.scene, this.camera);

    // Sync bottom-right catalog caption ("OL-005 / CREASE, £140") to nearest active hero card
    const activeIdx = Math.max(0, Math.min(this.config.cards.length - 1, Math.round(scrollPos)));
    const active = this.config.cards[activeIdx];
    this.uiRefs.metaCode.textContent = active.code;
    this.uiRefs.metaTitle.textContent = active.title;
  }
}
