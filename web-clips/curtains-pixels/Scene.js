const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
void main() {
  gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
}
`;

// Crisp staggered pixel-block mosaic curtain transition (fills screen with bold graphic tiles then clears!)
const FRAG_SRC = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 uResolution;
uniform vec2 uGrid;
uniform float uWipe;     // 0 = hidden, 0..0.5 = cover in, 0.5..1.0 = reveal out
uniform vec3 uWipeColor;
uniform float uSeed;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  if (uWipe <= 0.001 || uWipe >= 0.999) {
    fragColor = vec4(0.0);
    return;
  }

  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 cell = floor(uv * uGrid);
  vec2 cellUv = (cell + 0.5) / uGrid;

  // Deterministic organic diagonal + pseudo-random tile arrival delay!
  float rnd = hash12(cell + uSeed * 17.3);
  float delay = clamp(rnd * 0.62 + (1.0 - cellUv.y) * 0.22 + cellUv.x * 0.16, 0.0, 0.99);

  float alpha = 0.0;
  if (uWipe < 0.5) {
    // Covering IN (0..0.5)
    float p = uWipe * 2.0;
    alpha = step(delay * 0.72, p);
  } else {
    // Clearing OUT (0.5..1.0)
    float p = (uWipe - 0.5) * 2.0;
    float clearDelay = clamp(hash12(cell + uSeed * 31.7 + 9.0) * 0.65 + cellUv.y * 0.20 + cellUv.x * 0.15, 0.0, 0.99);
    alpha = 1.0 - step(clearDelay * 0.72, p);
  }

  // Subtle tonal depth micro-variation across pixel blocks (exact match to reference yellow curtain!)
  float shade = 0.95 + 0.08 * (hash12(cell + 3.1) - 0.5);
  fragColor = vec4(uWipeColor * shade, alpha);
}
`;

export class CurtainsPixelsScene {
  constructor(canvas, refs, config) {
    this.canvas = canvas;
    this.refs = refs;
    this.config = config;

    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;

    this.prog = this._createProgram(VERT_SRC, FRAG_SRC);
    this.vao = gl.createVertexArray();
    this.u = {
      uResolution: gl.getUniformLocation(this.prog, 'uResolution'),
      uGrid: gl.getUniformLocation(this.prog, 'uGrid'),
      uWipe: gl.getUniformLocation(this.prog, 'uWipe'),
      uWipeColor: gl.getUniformLocation(this.prog, 'uWipeColor'),
      uSeed: gl.getUniformLocation(this.prog, 'uSeed'),
    };

    this._buildNav();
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

  _buildNav() {
    this.refs.nav.innerHTML = '';
    this.navEls = this.config.chapters.map((ch) => {
      const btn = document.createElement('div');
      btn.className = 'nav-pill';
      btn.textContent = ch.nav;
      btn.style.background = ch.navBg;
      btn.style.color = ch.navFg;
      this.refs.nav.appendChild(btn);
      return btn;
    });
  }

  renderFrame(frame, totalFrames, fps) {
    const t = frame / fps; // 0..5.0s
    const chs = this.config.chapters;

    // Choreographed 2 full pixel-curtain transitions matching reference clip:
    // 0.00..1.10s: Chapter 1 (Studio) -> 1.10..2.05s: Yellow Pixel Curtain Wipe -> Chapter 0 (Pixels)
    // 2.05..3.30s: Hold Chapter 0 -> 3.30..4.25s: Indigo Pixel Curtain Wipe -> Chapter 1 (Studio) -> Hold!
    let activeIdx = 1; // Start on iconic yellow "Studio" (matching reference!)
    let wipe = 0;
    let wipeColor = chs[1].wipeColor;
    let seed = 1.0;

    // Cursor glides cleanly to bottom nav buttons and clicks right before each wipe!
    const navCenters = [416, 478, 542];
    let curX = 478;
    let curY = 576;

    if (t < 1.10) {
      activeIdx = 1;
      const move = Math.max(0, Math.min(1, (t - 0.45) / 0.50));
      const e = move * move * (3 - 2 * move);
      curX = 520 + (navCenters[0] - 520) * e;
      curY = 550 + (578 - 550) * e;
    } else if (t < 2.10) {
      wipe = (t - 1.10) / 1.00;
      wipeColor = chs[1].wipeColor; // Vivid yellow pixel mosaic curtain!
      seed = 1.0;
      activeIdx = wipe < 0.5 ? 1 : 0;
      curX = navCenters[0];
      curY = 578;
    } else if (t < 3.25) {
      activeIdx = 0;
      const move = Math.max(0, Math.min(1, (t - 2.60) / 0.50));
      const e = move * move * (3 - 2 * move);
      curX = navCenters[0] + (navCenters[2] - navCenters[0]) * e;
      curY = 578;
    } else if (t < 4.25) {
      wipe = (t - 3.25) / 1.00;
      wipeColor = chs[0].wipeColor; // Slate-indigo pixel curtain -> Archive!
      seed = 2.0;
      activeIdx = wipe < 0.5 ? 0 : 2;
      curX = navCenters[2];
      curY = 578;
    } else {
      activeIdx = 2;
      curX = navCenters[2];
      curY = 578;
    }

    const ch = chs[activeIdx];
    this.refs.tag.textContent = ch.tag;
    this.refs.tag.style.color = ch.color;
    this.refs.title.textContent = ch.title;
    this.refs.title.style.color = ch.color;
    this.refs.counter.textContent = ch.counter;
    this.refs.counter.style.color = ch.color;

    this.navEls.forEach((el, idx) => {
      el.style.opacity = idx === activeIdx ? '1' : '0.68';
      el.style.transform = idx === activeIdx ? 'translateY(-1px)' : 'none';
    });

    this.refs.cursor.style.transform = `translate(${curX.toFixed(1)}px, ${curY.toFixed(1)}px)`;

    // Render WebGL2 Staggered Pixel Curtain Overlay
    const gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    if (wipe > 0.001 && wipe < 0.999) {
      gl.useProgram(this.prog);
      gl.bindVertexArray(this.vao);
      gl.uniform2f(this.u.uResolution, this.canvas.width, this.canvas.height);
      gl.uniform2f(this.u.uGrid, this.config.gridCols, this.config.gridRows);
      gl.uniform1f(this.u.uWipe, wipe);
      gl.uniform3fv(this.u.uWipeColor, wipeColor);
      gl.uniform1f(this.u.uSeed, seed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.finish();
  }
}
