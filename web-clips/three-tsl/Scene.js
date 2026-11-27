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

const VERT_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aSpherePos;
layout(location = 1) in vec3 aCanvasPos;
layout(location = 2) in vec3 aColor;
layout(location = 3) in vec3 aMeta; // x: size, y: phase, z: stippleWeight

uniform mat4 uProj;
uniform float uTime;
uniform float uMorph; // 0 = Charcoal Stippled 3D Sphere, 1 = Diagonal Crosshatch Painting Canvas!
uniform vec2 uResolution;

out vec3 vColor;
out float vAlpha;

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

void main() {
  // Staggered organic particle morph with subtle diffusion-noise swirl mid-flight!
  float stagger = (aMeta.y - 0.5) * 0.22;
  float m = smoothstep(0.0, 1.0, clamp((uMorph - stagger * 0.45) * 1.15 - 0.07, 0.0, 1.0));
  m = m * m * (3.0 - 2.0 * m);

  // Subtle 3D rotation on sphere state
  vec3 sp = aSpherePos;
  sp.xz = rot2(uTime * 0.55) * sp.xz;
  sp.yz = rot2(sin(uTime * 0.4) * 0.16) * sp.yz;

  // Gentle organic breathing on the crosshatch canvas state
  vec3 cp = aCanvasPos;
  cp.z += sin(cp.x * 2.5 + uTime * 2.2) * 0.06;

  vec3 pos = mix(sp, cp, m);

  // Mid-transition diffusion scatter burst!
  float burst = sin(m * 3.14159265);
  pos += vec3(
    sin(aMeta.y * 41.0 + uTime * 4.0),
    cos(aMeta.y * 29.0 - uTime * 3.5),
    sin(aMeta.y * 19.0 + uTime * 3.0)
  ) * burst * 0.32;

  pos.z -= 4.45;

  vColor = aColor;
  // On white background, darker ink particles stay ultra crisp while upper-sphere highlight specks thin naturally!
  vAlpha = clamp(aMeta.z, 0.25, 1.0);

  gl_Position = uProj * vec4(pos, 1.0);
  float pScale = (uResolution.y / 600.0) * (4.45 / max(-pos.z, 0.5));
  gl_PointSize = clamp(aMeta.x * pScale, 1.8, 4.6);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec3 vColor;
in float vAlpha;
out vec4 fragColor;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  // Crisp organic charcoal grain dot (slightly irregular stipple feel!)
  float mask = 1.0 - smoothstep(0.32, 0.5, d);
  fragColor = vec4(vColor, vAlpha * mask);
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

export class ThreeTslStippleScene {
  constructor(canvas, labelEl, config) {
    this.canvas = canvas;
    this.labelEl = labelEl;
    this.config = config;
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;

    this.prog = this._createProgram(VERT_SRC, FRAG_SRC);
    this.u = {
      uProj: gl.getUniformLocation(this.prog, 'uProj'),
      uTime: gl.getUniformLocation(this.prog, 'uTime'),
      uMorph: gl.getUniformLocation(this.prog, 'uMorph'),
      uResolution: gl.getUniformLocation(this.prog, 'uResolution'),
    };
    this._buildBuffers();
    if (this.labelEl) this.labelEl.textContent = config.labelText || '';
  }

  _compile(type, src) {
    const gl = this.gl;
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  _createProgram(vs, fs) {
    const gl = this.gl;
    const p = gl.createProgram();
    gl.attachShader(p, this._compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, this._compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  _buildBuffers() {
    const gl = this.gl;
    const rand = mulberry32(55123);
    const n = this.config.particleCount;
    this.count = n;

    const spherePos = new Float32Array(n * 3);
    const canvasPos = new Float32Array(n * 3);
    const colors = new Float32Array(n * 3);
    const meta = new Float32Array(n * 3);

    const [dr, dg, db] = this.config.inkDark;
    const [hr, hg, hb] = this.config.accentHot;
    const [wr, wg, wb] = this.config.accentWarm;

    // Generate 22,000 stipple dots mapping a 3D charcoal-vermilion sphere <-> diagonal-hatched halftone artwork!
    for (let i = 0; i < n; i++) {
      // State A: Shaded 3D sphere (denser ink in lower hemisphere, lighter airy specular dome at upper-center!)
      let sx, sy, sz;
      while (true) {
        const u = rand() * 2 - 1;
        const phi = rand() * Math.PI * 2;
        const sr = Math.sqrt(1 - u * u);
        sx = Math.cos(phi) * sr;
        sy = u;
        sz = Math.sin(phi) * sr;
        // Bias density strongly toward bottom shadow hemisphere just like tsl_1.jpg!
        const keepProb = 0.24 + 0.76 * Math.pow(Math.max(0, Math.min(1, 0.56 - sy * 0.58)), 1.2);
        if (rand() < keepProb) break;
      }
      const rSp = 0.96 + (rand() - 0.5) * 0.04;
      spherePos[i * 3] = sx * rSp;
      spherePos[i * 3 + 1] = sy * rSp;
      spherePos[i * 3 + 2] = sz * rSp;

      // State B: Diagonal woodcut/engraving crosshatch canvas (/ direction, exact match to tsl_2.jpg!)
      const gx = (rand() * 2 - 1) * 1.38;
      const gy = (rand() * 2 - 1) * 1.06;
      const diag = (gx - gy) * 28.0;
      const snappedDiag = Math.round(diag) + (rand() - 0.5) * 0.20;
      const diff = (snappedDiag - diag) / 56.0;
      const cx = gx + diff;
      const cy = gy - diff;
      canvasPos[i * 3] = cx;
      canvasPos[i * 3 + 1] = cy;
      canvasPos[i * 3 + 2] = (rand() - 0.5) * 0.08;

      // Rich fiery-red / warm-amber / charcoal artwork luminance field on canvas (matching tsl_2.jpg!)
      const hotZone1 = Math.exp(-((cx - 0.35) ** 2 / 0.28 + (cy - 0.28) ** 2 / 0.22));
      const hotZone2 = Math.exp(-((cx + 0.92) ** 2 / 0.16 + (cy - 0.36) ** 2 / 0.18));
      const hotZone3 = Math.exp(-((cx - 0.48) ** 2 / 0.14 + (cy + 0.06) ** 2 / 0.14));
      const warmth = Math.min(1, hotZone1 * 0.95 + hotZone2 * 0.72 + hotZone3 * 0.85);

      let cr, cg, cb, szDot;
      if (warmth > 0.55 && rand() < 0.78) {
        // Luminous white-peach highlight & fiery vermilion core!
        const hi = Math.max(0, (warmth - 0.55) * 2.1);
        cr = hr + (wr - hr) * hi + rand() * 0.08;
        cg = hg + (wg - hg) * hi + rand() * 0.08;
        cb = hb + (wb - hb) * hi + rand() * 0.08;
        szDot = 2.0 + rand() * 1.6;
      } else if (warmth > 0.22 && rand() < 0.52) {
        cr = hr * 0.88;
        cg = hg * 0.82;
        cb = hb * 0.82;
        szDot = 2.2 + rand() * 1.6;
      } else {
        // Crisp dense India-ink charcoal stipple!
        cr = dr;
        cg = dg;
        cb = db;
        szDot = 2.4 + rand() * 1.8;
      }
      colors[i * 3] = Math.min(1, cr);
      colors[i * 3 + 1] = Math.min(1, cg);
      colors[i * 3 + 2] = Math.min(1, cb);

      meta[i * 3] = szDot;
      meta[i * 3 + 1] = rand();
      meta[i * 3 + 2] = warmth > 0.72 ? 0.55 : 0.96;
    }

    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    const bindAttr = (loc, data) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    };
    bindAttr(0, spherePos);
    bindAttr(1, canvasPos);
    bindAttr(2, colors);
    bindAttr(3, meta);
    gl.bindVertexArray(null);
  }

  renderFrame(frame, totalFrames, fps) {
    const gl = this.gl;
    const cfg = this.config;
    const t = frame / fps;
    const pr = frame / Math.max(1, totalFrames - 1);

    const smooth = (a, b, x) => {
      const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return k * k * (3 - 2 * k);
    };
    // 0.00..0.22: Hold 3D Charcoal Sphere -> 0.22..0.46: Morph to Hatched Painting -> 0.46..0.72: Hold Painting -> 0.72..0.95: Morph back!
    const morph = smooth(0.20, 0.45, pr) * (1 - smooth(0.72, 0.96, pr));

    const proj = makePerspective(36, this.canvas.width / this.canvas.height, 0.1, 20.0);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(cfg.bgColor[0], cfg.bgColor[1], cfg.bgColor[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);

    gl.useProgram(this.prog);
    gl.bindVertexArray(this.vao);
    gl.uniformMatrix4fv(this.u.uProj, false, proj);
    gl.uniform1f(this.u.uTime, t);
    gl.uniform1f(this.u.uMorph, morph);
    gl.uniform2f(this.u.uResolution, this.canvas.width, this.canvas.height);

    gl.drawArrays(gl.POINTS, 0, this.count);
    gl.finish();
  }
}
