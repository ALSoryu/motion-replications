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

layout(location = 0) in vec4 aParam; // x: theta (0..2PI), y: phi (0..2PI), z: radialFrac, w: size
layout(location = 1) in vec3 aNoise; // x: phase, y: speedVar, z: scatter

uniform mat4 uProj;
uniform float uTime;
uniform float uFlowPhase;
uniform float uMajorR;
uniform float uMinorR;
uniform float uHueShift;
uniform vec2 uResolution;

out vec3 vColor;
out float vAlpha;

const float PI = 3.14159265359;

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

void main() {
  // Stream particles continuously along the 3D toroidal manifold
  float theta = aParam.x + uFlowPhase * (0.55 + aNoise.y * 0.35);
  float phi = aParam.y + uFlowPhase * 0.8 + sin(theta * 3.0 + uTime) * 0.45;

  // Organic radial puffiness + subtle drifting outer cosmic dust
  float tubeR = uMinorR * aParam.z * (0.85 + 0.28 * sin(theta * 2.0 - uTime * 1.3 + aNoise.x));
  float R = uMajorR + cos(phi) * tubeR + sin(theta * 4.0 + uTime * 1.4) * 0.045 * aNoise.z;

  vec3 pos = vec3(
    cos(theta) * R,
    sin(phi) * tubeR * 0.78,
    sin(theta) * R
  );

  // Subtle volumetric swirl scatter
  pos += vec3(
    sin(aNoise.x * 19.0 + uTime * 1.8),
    cos(aNoise.x * 27.0 - uTime * 1.5),
    sin(aNoise.x * 31.0 + uTime * 1.6)
  ) * 0.055 * aNoise.z;

  // Iconic cinematic 3D tilt matching vgpu-uniforms reference (bright warm arc at bottom-front, cool deep blue-teal at top-back!)
  pos.yz = rot2(-0.92 + sin(uTime * 0.35) * 0.05) * pos.yz;
  pos.xy = rot2(-0.14) * pos.xy;

  pos.z -= 5.15;

  // Exact rainbow spectrum azimuth mapping matching vgpu_ref.jpg:
  // Left=Lime-Green, Bottom-Left=Yellow, Bottom=Orange, Bottom-Right=Magenta, Right=Purple, Top=Deep Teal-Blue!
  float screenAng = atan(pos.y, pos.x); // -PI..PI
  float hue = fract(0.06 - (screenAng / (2.0 * PI)) + 0.72 + uHueShift);
  // Boost front-bottom hemisphere brightness and gracefully dim the receding far-back top rim!
  float depthFactor = smoothstep(-6.45, -3.95, pos.z);
  float val = mix(0.24, 1.0, pow(depthFactor, 1.25));
  float sat = mix(0.78, 0.96, depthFactor);
  vColor = hsv2rgb(vec3(hue, sat, val));

  float radialFade = smoothstep(1.35, 0.2, aParam.z);
  vAlpha = clamp((0.26 + 0.74 * depthFactor) * (0.45 + 0.55 * radialFade), 0.08, 0.98);

  gl_Position = uProj * vec4(pos, 1.0);
  float pScale = (uResolution.y / 600.0) * (5.15 / max(-pos.z, 0.5));
  gl_PointSize = clamp(aParam.w * pScale, 1.2, 3.3);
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
  float core = smoothstep(0.5, 0.06, d);
  fragColor = vec4(vColor, vAlpha * core);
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

export class VgpuUniformsScene {
  constructor(canvas, badgeEl, config) {
    this.canvas = canvas;
    this.badgeEl = badgeEl;
    this.config = config;
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;

    this.prog = this._createProgram(VERT_SRC, FRAG_SRC);
    this.u = {
      uProj: gl.getUniformLocation(this.prog, 'uProj'),
      uTime: gl.getUniformLocation(this.prog, 'uTime'),
      uFlowPhase: gl.getUniformLocation(this.prog, 'uFlowPhase'),
      uMajorR: gl.getUniformLocation(this.prog, 'uMajorR'),
      uMinorR: gl.getUniformLocation(this.prog, 'uMinorR'),
      uHueShift: gl.getUniformLocation(this.prog, 'uHueShift'),
      uResolution: gl.getUniformLocation(this.prog, 'uResolution'),
    };
    this._buildBuffers();
  }

  _compile(type, src) {
    const gl = this.gl;
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s) || 'Shader error');
    }
    return s;
  }

  _createProgram(vs, fs) {
    const gl = this.gl;
    const p = gl.createProgram();
    gl.attachShader(p, this._compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, this._compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p) || 'Link error');
    }
    return p;
  }

  _buildBuffers() {
    const gl = this.gl;
    const rand = mulberry32(77319);
    const n = this.config.particleCount;
    this.count = n;

    const params = new Float32Array(n * 4);
    const noise = new Float32Array(n * 3);

    for (let i = 0; i < n; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = rand() * Math.PI * 2;
      // Gaussian-like radial concentration with feathery outer nebula halo
      const rFrac = Math.pow(rand(), 0.58) * (rand() < 0.14 ? 1.45 : 1.0);
      const size = 1.45 + Math.pow(rand(), 1.8) * 1.95;

      params[i * 4] = theta;
      params[i * 4 + 1] = phi;
      params[i * 4 + 2] = rFrac;
      params[i * 4 + 3] = size;

      noise[i * 3] = rand() * Math.PI * 2;
      noise[i * 3 + 1] = rand();
      noise[i * 3 + 2] = 0.35 + rand() * 0.95;
    }

    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);

    const b0 = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b0);
    gl.bufferData(gl.ARRAY_BUFFER, params, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

    const b1 = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b1);
    gl.bufferData(gl.ARRAY_BUFFER, noise, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

    gl.bindVertexArray(null);
  }

  renderFrame(frame, totalFrames, fps) {
    const gl = this.gl;
    const cfg = this.config;
    const t = frame / fps;
    const pr = frame / Math.max(1, totalFrames - 1);

    // Smooth variable-speed uniform pulse (1.00x -> 2.40x -> 1.00x) showcasing live GPU uniform control!
    const pulse = Math.sin(pr * Math.PI * 2 - Math.PI * 0.5) * 0.5 + 0.5;
    const speed = cfg.baseSpeed + pulse * 1.40;
    // Closed-form integral of speed over t so phase is 100% deterministic at any frame!
    const T = totalFrames / fps;
    const flowPhase = cfg.baseSpeed * t + 1.40 * (0.5 * t - (T / (4 * Math.PI)) * Math.sin((2 * Math.PI * t) / T));

    const proj = makePerspective(38, this.canvas.width / this.canvas.height, 0.1, 20.0);

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.disable(gl.DEPTH_TEST);

    gl.useProgram(this.prog);
    gl.bindVertexArray(this.vao);
    gl.uniformMatrix4fv(this.u.uProj, false, proj);
    gl.uniform1f(this.u.uTime, t);
    gl.uniform1f(this.u.uFlowPhase, flowPhase);
    gl.uniform1f(this.u.uMajorR, cfg.majorRadius);
    gl.uniform1f(this.u.uMinorR, cfg.minorRadius);
    gl.uniform1f(this.u.uHueShift, cfg.hueShift);
    gl.uniform2f(this.u.uResolution, this.canvas.width, this.canvas.height);

    gl.drawArrays(gl.POINTS, 0, this.count);
    gl.finish();

    this.badgeEl.textContent = `${cfg.badgePrefix}${speed.toFixed(2)}${cfg.badgeSuffix}`;
  }
}
