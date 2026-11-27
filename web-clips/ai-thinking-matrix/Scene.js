const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
void main() {
  gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uTileColor;
uniform vec3 uDimColor;

const float PI = 3.14159265359;

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

// Evaluate one 3D spherical checkerboard orb at local disk coords p in [-1, 1]
vec3 renderOrb(vec2 p, int mode, float t) {
  float r2 = dot(p, p);
  if (r2 > 1.04) return vec3(0.0);

  // Anti-aliased crisp circular sphere silhouette
  float edgeAA = 1.0 - smoothstep(0.965, 1.005, sqrt(r2));
  float z = sqrt(max(1.0 - min(r2, 1.0), 0.0));
  vec3 n = vec3(p.x, p.y, z);

  // Per-state 3D spherical rotation & wave choreography matching reference 8 states!
  vec3 q = n;
  float shade = 1.0;
  float lonFreq = 8.0;
  float latFreq = 6.0;
  float cellShrink = 0.0;

  if (mode == 0) {
    // Thinking: calm horizontal rotation + traveling horizontal brightness wave
    q.xz = rot2(t * 1.15) * q.xz;
    q.yz = rot2(0.18) * q.yz;
    float wave = 0.5 + 0.5 * cos(p.x * 3.1 - t * 2.8);
    shade = mix(0.18, 1.0, pow(wave, 1.35));
  } else if (mode == 1) {
    // Searching: scanning spotlight beam rotating across subtle dimmed checkerboard
    q.xz = rot2(t * 0.85) * q.xz;
    vec3 beam = normalize(vec3(cos(t * 2.4), sin(t * 1.6) * 0.45, 0.72));
    float spot = pow(max(dot(n, beam), 0.0), 3.2);
    shade = mix(0.24, 1.0, spot);
  } else if (mode == 2) {
    // Exploring: crisp full-contrast dual-axis 3D orbital tumble
    q.xz = rot2(t * 1.35) * q.xz;
    q.yz = rot2(sin(t * 1.1) * 0.55) * q.yz;
    shade = 0.96;
  } else if (mode == 3) {
    // Deciding: snappy mechanical stepped-detent 90-degree snaps!
    float stepPhase = floor(t * 1.25) + smoothstep(0.0, 0.32, fract(t * 1.25));
    q.xz = rot2(stepPhase * PI * 0.5) * q.xz;
    q.yz = rot2(0.22 * sin(stepPhase * PI)) * q.yz;
    shade = 0.98;
  } else if (mode == 4) {
    // Generating: upward equatorial rolling scroll + slight tilt
    q.yz = rot2(-t * 1.65) * q.yz;
    q.xz = rot2(0.35 + sin(t * 0.9) * 0.25) * q.xz;
    float sweep = smoothstep(-0.8, 0.75, p.x + sin(t * 2.1) * 0.35);
    shade = mix(0.35, 1.0, sweep);
  } else if (mode == 5) {
    // Extracting: crisp radial pulse & counter-spin
    q.xz = rot2(-t * 1.45) * q.xz;
    q.xy = rot2(sin(t * 1.5) * 0.25) * q.xy;
    cellShrink = 0.05 + 0.05 * sin(t * 3.2);
    shade = 0.95;
  } else if (mode == 6) {
    // Accelerating: fast variable-velocity rotation with directional comet glow!
    float accel = t * 1.8 + 0.65 * sin(t * 1.6);
    q.xz = rot2(accel) * q.xz;
    float comet = pow(0.5 + 0.5 * cos(atan(p.y, p.x) - t * 3.8 + p.x * 2.0), 2.0);
    shade = mix(0.16, 1.0, comet);
  } else {
    // Defining: crisp high-contrast architectural spin settling cleanly
    q.xz = rot2(t * 1.05 + PI * 0.25) * q.xz;
    q.yz = rot2(-0.18) * q.yz;
    shade = 0.98;
  }

  // Convert 3D unit sphere normal q -> spherical (longitude u, latitude v)
  float u = (atan(q.x, q.z) / PI) * 0.5 + 0.5; // 0..1
  float v = asin(clamp(q.y, -1.0, 1.0)) / PI + 0.5; // 0..1

  float gx = u * lonFreq;
  float gy = v * latFreq;
  float ix = floor(gx);
  float iy = floor(gy);
  float checker = mod(ix + iy, 2.0);

  // Anti-aliased curved spherical quad edges (pixel-sharp, zero jaggedness!)
  vec2 f = fract(vec2(gx, gy));
  vec2 fw = max(fwidth(vec2(gx, gy)), vec2(0.015));
  float margin = 0.045 + cellShrink;
  float maskX = smoothstep(margin, margin + fw.x * 1.1, f.x) * (1.0 - smoothstep(1.0 - margin - fw.x * 1.1, 1.0 - margin, f.x));
  float maskY = smoothstep(margin, margin + fw.y * 1.1, f.y) * (1.0 - smoothstep(1.0 - margin - fw.y * 1.1, 1.0 - margin, f.y));
  float cellMask = maskX * maskY;

  // Subtle limb darkening near extreme sphere rim so the 3D curvature reads unmistakably
  float limb = smoothstep(0.05, 0.38, z);
  vec3 tileCol = mix(uDimColor, uTileColor, shade) * (0.72 + 0.28 * limb);

  return tileCol * checker * cellMask * edgeAA;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  // Flip Y so y=0 is top (matching HTML CSS coordinate space cleanly!)
  vec2 topPx = vec2(px.x, uResolution.y - px.y);

  // Exact 4x2 grid layout matching reference 1152x720 composition!
  float colXs[4] = float[4](272.0, 474.0, 678.0, 880.0);
  float rowYs[2] = float[2](224.0, 464.0);
  float orbRadius = 39.0;

  vec3 col = vec3(0.0);
  for (int row = 0; row < 2; row++) {
    for (int c = 0; c < 4; c++) {
      int idx = row * 4 + c;
      vec2 center = vec2(colXs[c], rowYs[row]);
      vec2 d = (topPx - center) / orbRadius;
      if (dot(d, d) <= 1.05) {
        col += renderOrb(d, idx, uTime);
      }
    }
  }

  fragColor = vec4(col, 1.0);
}
`;

export class AIThinkingMatrixScene {
  constructor(canvas, labelsContainer, config) {
    this.canvas = canvas;
    this.labelsContainer = labelsContainer;
    this.config = config;

    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;

    this.program = this._createProgram(VERT_SRC, FRAG_SRC);
    this.vao = gl.createVertexArray();
    this.u = {
      uResolution: gl.getUniformLocation(this.program, 'uResolution'),
      uTime: gl.getUniformLocation(this.program, 'uTime'),
      uTileColor: gl.getUniformLocation(this.program, 'uTileColor'),
      uDimColor: gl.getUniformLocation(this.program, 'uDimColor'),
    };

    this._mountLabels();
  }

  _compile(type, src) {
    const gl = this.gl;
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(s) || 'Shader compile failed');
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
      throw new Error(gl.getProgramInfoLog(p) || 'Link failed');
    }
    return p;
  }

  _mountLabels() {
    const colXs = [272, 474, 678, 880];
    const labelYs = [306, 546];
    this.labelEls = [];
    this.labelsContainer.innerHTML = '';

    this.config.states.forEach((st, idx) => {
      const row = Math.floor(idx / 4);
      const col = idx % 4;
      const el = document.createElement('div');
      el.className = 'state-label';
      el.textContent = st.label;
      el.style.left = `${colXs[col]}px`;
      el.style.top = `${labelYs[row]}px`;
      this.labelsContainer.appendChild(el);
      this.labelEls.push(el);
    });
  }

  renderFrame(frame, totalFrames, fps) {
    const gl = this.gl;
    const cfg = this.config;
    const t = frame / fps;

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.uniform2f(this.u.uResolution, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.u.uTime, t);
    gl.uniform3fv(this.u.uTileColor, cfg.tileColor);
    gl.uniform3fv(this.u.uDimColor, cfg.dimColor);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();

    // Update subtle horizontal typography shimmer across each state label (matching reference!)
    this.labelEls.forEach((el, idx) => {
      const phase = ((t * 0.55 + idx * 0.21) % 1.6) - 0.3; // sweeps -0.3 -> 1.3
      const pct = (phase * 100).toFixed(1);
      el.style.backgroundImage = `linear-gradient(90deg, #52525b 0%, ${cfg.labelColor} ${Math.max(0, Number(pct) - 22)}%, ${cfg.labelShimmerColor} ${pct}%, ${cfg.labelColor} ${Math.min(100, Number(pct) + 22)}%, #52525b 100%)`;
    });
  }
}
