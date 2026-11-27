// Deterministic PRNG so every video render is 100% reproducible
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SHELL_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aDir;
layout(location = 1) in vec3 aSeed; // x: radiusScale, y: size, z: phase

uniform mat4 uProj;
uniform float uTime;
uniform float uRadius;
uniform vec2 uResolution;

out float vAlpha;
out float vIsHalo;

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

void main() {
  vec3 n = normalize(aDir);
  // Slow majestic 3D rotation
  n.xz = rot2(uTime * 0.24) * n.xz;
  n.yz = rot2(sin(uTime * 0.18) * 0.14) * n.yz;

  float isHalo = step(1.06, aSeed.x);
  vIsHalo = isHalo;

  // Organic living surface waves on the sphere shell
  float wave =
    sin(n.x * 5.2 + uTime * 1.4 + aSeed.z * 0.4) * cos(n.y * 4.8 - uTime * 1.1) * 0.036 +
    sin(n.z * 7.5 + n.y * 5.5 + uTime * 1.8) * 0.018;

  float r = uRadius * aSeed.x + wave * (isHalo > 0.5 ? 2.4 : 1.0);
  vec3 pos = n * r;
  pos.z -= 5.05;

  // Directional studio rim illumination from top-left (matching reference orb lighting!)
  vec3 viewDir = normalize(-pos);
  vec3 lightDir = normalize(vec3(-0.72, 0.58, 0.38));
  float ndotl = clamp(dot(n, lightDir) * 0.5 + 0.5, 0.0, 1.0);
  float rim = pow(1.0 - abs(dot(n, viewDir)), 1.85);

  // Dark right/bottom-right shadow side, luminous bright top-left edge condensation!
  float lit = smoothstep(0.28, 0.96, ndotl);
  float frontBoost = smoothstep(-0.35, 0.65, n.z);

  if (isHalo > 0.5) {
    vAlpha = lit * rim * 0.22 * (0.5 + 0.5 * sin(uTime * 2.0 + aSeed.z));
  } else {
    float edgeGlow = rim * (0.18 + 0.95 * pow(lit, 1.25));
    float bodyMist = (0.04 + 0.22 * pow(lit, 1.8)) * frontBoost;
    vAlpha = clamp(edgeGlow + bodyMist, 0.015, 0.98);
  }

  gl_Position = uProj * vec4(pos, 1.0);
  float perspectiveScale = (uResolution.y / 600.0) * (5.05 / max(-pos.z, 0.5));
  gl_PointSize = clamp(aSeed.y * perspectiveScale, 1.0, 2.8);
}
`;

const SHELL_FRAG = `#version 300 es
precision highp float;

in float vAlpha;
in float vIsHalo;
out vec4 fragColor;

uniform vec3 uShellColor;
uniform vec3 uHaloColor;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.08, d);
  vec3 col = mix(uShellColor, uHaloColor, vIsHalo);
  fragColor = vec4(col, vAlpha * soft);
}
`;

const CORE_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosA;
layout(location = 1) in vec3 aPosB;
layout(location = 2) in vec3 aRand; // x: phase, y: size, z: jitterAmp

uniform mat4 uProj;
uniform float uTime;
uniform float uMorph;   // 0 = Atom/React emblem, 1 = Layered 3D Stack/Cube
uniform float uScatter; // mid-transition swirl dispersion
uniform vec2 uResolution;

out float vBrightness;

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

void main() {
  // Smooth morph with individual staggered timing per particle!
  float stagger = (aRand.x - 0.5) * 0.24;
  float m = smoothstep(0.0, 1.0, clamp((uMorph - stagger * 0.5) * 1.15 - 0.075, 0.0, 1.0));
  m = m * m * (3.0 - 2.0 * m);

  vec3 pos = mix(aPosA, aPosB, m);

  // Mid-transition organic particle swirl turbulence
  float swirl = sin(m * 3.14159265) * uScatter;
  float ang = swirl * (1.8 + aRand.x * 2.5);
  pos.xy = rot2(ang * 0.55) * pos.xy;
  pos.xz = rot2(ang * 0.75) * pos.xz;
  pos += vec3(
    sin(aRand.x * 31.0 + uTime * 3.0),
    cos(aRand.x * 23.0 - uTime * 2.6),
    sin(aRand.x * 19.0 + uTime * 2.2)
  ) * (0.012 + swirl * 0.16 * aRand.z);

  // Subtle breathing 3D tilt (stronger in State B, gentle front-facing poise in State A!)
  float rotY = mix(sin(uTime * 0.75) * 0.16, 0.28 + sin(uTime * 0.9) * 0.22, m);
  float rotX = mix(cos(uTime * 0.65) * 0.08, -0.14 + cos(uTime * 0.8) * 0.08, m);
  pos.xz = rot2(rotY) * pos.xz;
  pos.yz = rot2(rotX) * pos.yz;

  pos.z -= 5.05;

  float depthFade = smoothstep(-5.85, -4.4, pos.z);
  vBrightness = (0.48 + 0.52 * depthFade) * (0.78 + 0.22 * sin(uTime * 4.0 + aRand.x * 40.0));

  gl_Position = uProj * vec4(pos, 1.0);
  float perspectiveScale = (uResolution.y / 600.0) * (5.05 / max(-pos.z, 0.5));
  gl_PointSize = clamp(aRand.y * perspectiveScale, 1.15, 2.7);
}
`;

const CORE_FRAG = `#version 300 es
precision highp float;

in float vBrightness;
out vec4 fragColor;

uniform vec3 uCoreColor;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float core = smoothstep(0.5, 0.05, d);
  vec3 col = mix(uCoreColor * 0.85, vec3(0.82, 0.97, 1.0), smoothstep(0.32, 0.0, d) * 0.45);
  fragColor = vec4(col, vBrightness * core * 0.88);
}
`;

function makePerspective(fovDeg, aspect, near, far) {
  const f = 1.0 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, (2 * far * near) * nf, 0,
  ]);
}

export class ParticleOrb3DScene {
  constructor(canvas, config) {
    this.canvas = canvas;
    this.config = config;
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;

    this.shellProg = this._createProgram(SHELL_VERT, SHELL_FRAG);
    this.coreProg = this._createProgram(CORE_VERT, CORE_FRAG);

    this.shellU = {
      uProj: gl.getUniformLocation(this.shellProg, 'uProj'),
      uTime: gl.getUniformLocation(this.shellProg, 'uTime'),
      uRadius: gl.getUniformLocation(this.shellProg, 'uRadius'),
      uResolution: gl.getUniformLocation(this.shellProg, 'uResolution'),
      uShellColor: gl.getUniformLocation(this.shellProg, 'uShellColor'),
      uHaloColor: gl.getUniformLocation(this.shellProg, 'uHaloColor'),
    };
    this.coreU = {
      uProj: gl.getUniformLocation(this.coreProg, 'uProj'),
      uTime: gl.getUniformLocation(this.coreProg, 'uTime'),
      uMorph: gl.getUniformLocation(this.coreProg, 'uMorph'),
      uScatter: gl.getUniformLocation(this.coreProg, 'uScatter'),
      uResolution: gl.getUniformLocation(this.coreProg, 'uResolution'),
      uCoreColor: gl.getUniformLocation(this.coreProg, 'uCoreColor'),
    };

    this._buildShellBuffers();
    this._buildCoreBuffers();
  }

  _compile(type, src) {
    const gl = this.gl;
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) || 'Shader compile error');
    }
    return sh;
  }

  _createProgram(vs, fs) {
    const gl = this.gl;
    const prog = gl.createProgram();
    gl.attachShader(prog, this._compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, this._compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'Program link error');
    }
    return prog;
  }

  _buildShellBuffers() {
    const gl = this.gl;
    const rand = mulberry32(42019);
    const nShell = this.config.shellParticles;
    const nHalo = this.config.haloParticles;
    this.shellCount = nShell + nHalo;

    const dirs = new Float32Array(this.shellCount * 3);
    const seeds = new Float32Array(this.shellCount * 3);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    // Fibonacci lattice sphere with subtle micro-jitter (matches reference geometric dot grid!)
    for (let i = 0; i < nShell; i++) {
      const y = 1 - (i / (nShell - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const jitter = 0.008;
      dirs[i * 3] = Math.cos(theta) * r + (rand() - 0.5) * jitter;
      dirs[i * 3 + 1] = y + (rand() - 0.5) * jitter;
      dirs[i * 3 + 2] = Math.sin(theta) * r + (rand() - 0.5) * jitter;

      seeds[i * 3] = 0.985 + rand() * 0.03; // radius scale
      seeds[i * 3 + 1] = 1.2 + rand() * 0.75; // crisp 1.2-1.95px point size
      seeds[i * 3 + 2] = rand() * Math.PI * 2;
    }

    // Subtle outer cosmic mist halo around top-left atmosphere
    for (let i = 0; i < nHalo; i++) {
      const idx = nShell + i;
      const u = rand() * 2 - 1;
      const phi = rand() * Math.PI * 2;
      const sr = Math.sqrt(1 - u * u);
      dirs[idx * 3] = Math.cos(phi) * sr;
      dirs[idx * 3 + 1] = u;
      dirs[idx * 3 + 2] = Math.sin(phi) * sr;

      seeds[idx * 3] = 1.12 + rand() * 0.24;
      seeds[idx * 3 + 1] = 1.0 + rand() * 0.55;
      seeds[idx * 3 + 2] = rand() * Math.PI * 2;
    }

    this.shellVao = gl.createVertexArray();
    gl.bindVertexArray(this.shellVao);

    const b0 = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b0);
    gl.bufferData(gl.ARRAY_BUFFER, dirs, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    const b1 = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b1);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

    gl.bindVertexArray(null);
  }

  _buildCoreBuffers() {
    const gl = this.gl;
    const rand = mulberry32(99107);
    const n = this.config.coreParticles;
    this.coreCount = n;

    const posA = new Float32Array(n * 3); // State A: Crisp Atomic / React 3-Orbital Emblem + Sphere Nucleus
    const posB = new Float32Array(n * 3); // State B: 3D Tilted Layered Bars / Volumetric Stack (matching mid-frame!)
    const randAttr = new Float32Array(n * 3);

    const nucleusCount = Math.floor(n * 0.16);
    const ringTilts = [0, Math.PI / 3, -Math.PI / 3];

    for (let i = 0; i < n; i++) {
      // --- State A: Atomic Symbol ---
      if (i < nucleusCount) {
        // Dense solid granular sphere nucleus
        const u = rand() * 2 - 1;
        const phi = rand() * Math.PI * 2;
        const rad = Math.cbrt(rand()) * 0.115;
        const sr = Math.sqrt(1 - u * u);
        posA[i * 3] = Math.cos(phi) * sr * rad;
        posA[i * 3 + 1] = u * rad;
        posA[i * 3 + 2] = Math.sin(phi) * sr * rad;
      } else {
        // 3 crisp tilted elliptical orbital ribbons (tube cross-section for real 3D granular thickness)
        const ringIdx = (i - nucleusCount) % 3;
        const tilt = ringTilts[ringIdx];
        const t = rand() * Math.PI * 2;
        const a = 0.50;
        const b = 0.195;
        const ex = Math.cos(t) * a;
        const ey = Math.sin(t) * b;

        // Granular tube thickness around ellipse curve
        const tubeAng = rand() * Math.PI * 2;
        const tubeR = Math.sqrt(rand()) * 0.028;
        const nx = Math.cos(t) * Math.cos(tubeAng) * tubeR;
        const ny = Math.sin(t) * Math.cos(tubeAng) * tubeR;
        const nz = Math.sin(tubeAng) * tubeR * 1.4;

        const rx = ex + nx;
        const ry = ey + ny;
        const ct = Math.cos(tilt);
        const st = Math.sin(tilt);
        posA[i * 3] = rx * ct - ry * st;
        posA[i * 3 + 1] = rx * st + ry * ct;
        posA[i * 3 + 2] = nz;
      }

      // --- State B: Tilted 3D Layered Data Bars / Tech Stack (matches reference 2.6s!) ---
      const barIdx = i % 3;
      const barY = (barIdx - 1) * 0.27;
      const bx = (rand() * 2 - 1) * 0.52;
      const by = barY + (rand() * 2 - 1) * 0.095;
      const bz = (rand() * 2 - 1) * 0.18;
      // Slight 7-degree counter-clockwise architectural tilt
      const ctB = Math.cos(0.11);
      const stB = Math.sin(0.11);
      posB[i * 3] = bx * ctB - by * stB;
      posB[i * 3 + 1] = bx * stB + by * ctB;
      posB[i * 3 + 2] = bz;

      randAttr[i * 3] = rand();
      randAttr[i * 3 + 1] = 1.35 + rand() * 0.95; // fine crisp 1.35-2.3px core particles
      randAttr[i * 3 + 2] = 0.5 + rand() * 0.8;
    }

    this.coreVao = gl.createVertexArray();
    gl.bindVertexArray(this.coreVao);

    const upload = (loc, data) => {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    };
    upload(0, posA);
    upload(1, posB);
    upload(2, randAttr);

    gl.bindVertexArray(null);
  }

  renderFrame(frame, totalFrames, fps) {
    const gl = this.gl;
    const cfg = this.config;
    const t = (frame / fps) * cfg.speed;
    const pr = frame / Math.max(1, totalFrames - 1);

    // Choreographed morph matching reference clip:
    // 0.00..0.18: Hold Atom -> 0.18..0.34: Morph into 3D Layered Stack -> 0.34..0.52: Hold Stack
    // -> 0.52..0.68: Morph cleanly back into iconic Atom -> 0.68..1.00: Crisp Hero Atom Hold!
    const smooth = (a, b, x) => {
      const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };
    const morphIn = smooth(0.18, 0.35, pr);
    const morphOut = smooth(0.52, 0.69, pr);
    const morph = morphIn * (1 - morphOut);

    const proj = makePerspective(36, this.canvas.width / this.canvas.height, 0.1, 20.0);

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(cfg.bgColor[0], cfg.bgColor[1], cfg.bgColor[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);

    // 1. Draw Outer Wavy Fresnel Micro-Particle Sphere Shell
    gl.useProgram(this.shellProg);
    gl.bindVertexArray(this.shellVao);
    gl.uniformMatrix4fv(this.shellU.uProj, false, proj);
    gl.uniform1f(this.shellU.uTime, t);
    gl.uniform1f(this.shellU.uRadius, cfg.shellRadius);
    gl.uniform2f(this.shellU.uResolution, this.canvas.width, this.canvas.height);
    gl.uniform3fv(this.shellU.uShellColor, cfg.shellColor);
    gl.uniform3fv(this.shellU.uHaloColor, cfg.haloColor);
    gl.drawArrays(gl.POINTS, 0, this.shellCount);

    // 2. Draw Inner Morphing Cyan-Teal Core (additive-blended luminous point sprites!)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.useProgram(this.coreProg);
    gl.bindVertexArray(this.coreVao);
    gl.uniformMatrix4fv(this.coreU.uProj, false, proj);
    gl.uniform1f(this.coreU.uTime, t);
    gl.uniform1f(this.coreU.uMorph, morph);
    gl.uniform1f(this.coreU.uScatter, 0.85);
    gl.uniform2f(this.coreU.uResolution, this.canvas.width, this.canvas.height);
    gl.uniform3fv(this.coreU.uCoreColor, cfg.coreColor);
    gl.drawArrays(gl.POINTS, 0, this.coreCount);

    gl.finish();
  }
}
