const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
void main() {
  gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
}
`;

// True Optical SDF Plasma Bloom Shader synchronized 1:1 with the HTML5 Macro Camera!
const FRAG_SRC = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform float uCamScale;
uniform vec2 uCamOffset; // world-space pan offset matching CSS transform
uniform vec3 uDeepGlow;
uniform vec3 uMidGlow;
uniform vec3 uCoreGlow;
uniform vec3 uCardFill;

const float PI = 3.14159265359;

// Exact rounded rectangle SDF
float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void main() {
  // Convert screen pixel to top-left origin coordinate space (1920 x 1076)
  vec2 screenPx = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 center = uResolution * 0.5;

  // Invert exact CSS camera transform: screen = center + (world - center + camOffset) * camScale
  vec2 worldPx = (screenPx - center) / uCamScale + center - uCamOffset;

  // Prompt Card geometry in world pixels (exact match to HTML card!)
  vec2 cardCenter = vec2(960.0, 626.0);
  vec2 cardHalf = vec2(440.0, 223.0);
  float cardRadius = 40.0;

  vec2 rel = worldPx - cardCenter;
  float d = sdRoundBox(rel, cardHalf, cardRadius);
  float absD = abs(d);

  // Subtle midnight obsidian ambient vignette behind the whole UI
  vec3 col = vec3(0.0);
  float bgHalo = exp(-dot(rel / vec2(620.0, 420.0), rel / vec2(620.0, 420.0)) * 1.45);
  col += uDeepGlow * 0.16 * bgHalo;

  // Perimeter angle around card for directional traveling electric plasma energy!
  // Brightest along top-left corner, top edge, left edge, bottom-left (exact match to Framer ad!)
  float ang = atan(rel.y / cardHalf.y, rel.x / cardHalf.x); // -PI..PI (top-left ~ -2.35 rad)
  float sweep = -2.38 + sin(uTime * 1.15) * 0.45 - uTime * 0.22;
  float da = atan(sin(ang - sweep), cos(ang - sweep));
  // Broad intense plasma arc along top + left + bottom-left, gently fading on far right
  float energy = 0.26 + 0.74 * exp(-da * da * 0.48);
  // Extra incandescent hot-spot racing along the top rail (blazes in macro close-up!)
  float topStreak = exp(-pow((rel.x + 180.0 - uTime * 95.0) / 340.0, 2.0)) * smoothstep(40.0, -180.0, rel.y);
  float hot = clamp(energy + topStreak * 0.58, 0.15, 1.45);

  // Interior glass card fill with rich electric blue internal edge scatter
  if (d < 0.0) {
    float innerFade = smoothstep(0.0, -140.0, d);
    float topWash = smoothstep(220.0, -220.0, rel.y);
    float leftWash = smoothstep(440.0, -440.0, rel.x);
    vec3 glass = mix(uCardFill * 0.78, uCardFill * 1.32, (topWash * 0.55 + leftWash * 0.45) * 0.85);
    // Bright blue light bleeding inward from the luminous glass rim!
    float innerBleed = exp(d * 0.016) * (0.36 + 0.45 * hot);
    col = glass * (0.85 + 0.15 * innerFade) + uDeepGlow * innerBleed * 0.65 + uMidGlow * exp(d * 0.055) * 0.42 * hot;
  }

  // Multi-Layer Physical Optical Bloom around the Rounded Rectangle Perimeter!
  // Layer 1: Wide atmospheric royal cobalt aura
  float bloomWide = exp(-absD * 0.0115) * (0.48 + 0.42 * hot);
  // Layer 2: Rich mid electric sapphire glow
  float bloomMid = exp(-absD * 0.044) * (0.55 + 0.65 * hot);
  // Layer 3: Intense cyan-blue electric plasma rim
  float bloomTight = exp(-absD * 0.165) * (0.42 + 0.92 * hot);
  // Layer 4: Razor-sharp incandescent cyan-white core filament!
  float coreW = mix(1.35, 0.68, clamp((uCamScale - 1.0) / 2.2, 0.0, 1.0));
  float coreLine = exp(-absD * absD / (coreW * coreW * 2.2)) * smoothstep(0.32, 1.05, hot);

  // Subtle plasma micro-filament shimmer along the blazing top bar during macro close-up
  float shimmer = 1.0 + 0.14 * sin(rel.x * 0.032 - uTime * 5.0) * smoothstep(20.0, -160.0, rel.y);

  col += uDeepGlow * bloomWide * 0.78;
  col += uMidGlow * bloomMid * 0.72 * shimmer;
  col += mix(uMidGlow, uCoreGlow, 0.55) * bloomTight * 0.75 * shimmer;
  col += uCoreGlow * coreLine * 1.65 * shimmer;

  // Faint glass bevel rim even on the dimmer right edge
  float faintRim = exp(-absD * 0.55) * 0.24;
  col += vec3(0.45, 0.60, 0.95) * faintRim;

  // Soft Filmic highlight roll-off so core stays silky luminous white-blue without ugly clipping
  col = col / (1.0 + col * 0.34);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.95));

  fragColor = vec4(col, 1.0);
}
`;

function easeOutExpo(x) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.pow(2, -10 * x);
}

function easeInOutCubic(x) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class FramerAIPromptScene {
  constructor(canvas, uiCameraEl, refs, config) {
    this.canvas = canvas;
    this.uiCameraEl = uiCameraEl;
    this.refs = refs;
    this.config = config;

    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;

    this.program = this._createProgram(VERT_SRC, FRAG_SRC);
    this.vao = gl.createVertexArray();
    this.u = {
      uResolution: gl.getUniformLocation(this.program, 'uResolution'),
      uTime: gl.getUniformLocation(this.program, 'uTime'),
      uCamScale: gl.getUniformLocation(this.program, 'uCamScale'),
      uCamOffset: gl.getUniformLocation(this.program, 'uCamOffset'),
      uDeepGlow: gl.getUniformLocation(this.program, 'uDeepGlow'),
      uMidGlow: gl.getUniformLocation(this.program, 'uMidGlow'),
      uCoreGlow: gl.getUniformLocation(this.program, 'uCoreGlow'),
      uCardFill: gl.getUniformLocation(this.program, 'uCardFill'),
    };

    // Mount OO configurable labels
    this.refs.chatTitle.textContent = config.chatTitle;
    this.refs.modelName.textContent = config.modelName;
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

  renderFrame(frame, totalFrames, fps) {
    const gl = this.gl;
    const cfg = this.config;
    const t = frame / fps; // 0 .. 3.2s
    const pr = frame / Math.max(1, totalFrames - 1);

    // Camera Choreography matching Framer AI reference:
    // 0.00s..1.35s: Ultra-macro tight follow on typing cursor + blazing top electric border (scale ~3.15!)
    // 1.35s..2.45s: Silky exponential cinematic pull-out to full hero frame (scale 1.00, centered!)
    // 2.45s..3.20s: Crisp hero hold as final letters finish typing!
    const zoomOutP = Math.max(0, Math.min(1, (t - 1.28) / 1.15));
    const zoomEase = easeOutExpo(zoomOutP);
    const camScale = 3.15 + (1.0 - 3.15) * zoomEase;

    // During macro phase, subtly pan left-to-right tracking the typing cursor near ("sleek black ho|")
    const panProgress = easeInOutCubic(Math.min(1, t / 1.35));
    const macroOffsetX = 240 - panProgress * 105;
    const macroOffsetY = 66;
    const camOffsetX = macroOffsetX * (1 - zoomEase);
    const camOffsetY = macroOffsetY * (1 - zoomEase);

    // 1. Render synchronized WebGL2 Optical SDF Plasma Shader
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.uniform2f(this.u.uResolution, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.u.uTime, t);
    gl.uniform1f(this.u.uCamScale, camScale);
    gl.uniform2f(this.u.uCamOffset, camOffsetX, camOffsetY);
    gl.uniform3fv(this.u.uDeepGlow, cfg.deepGlowColor);
    gl.uniform3fv(this.u.uMidGlow, cfg.midGlowColor);
    gl.uniform3fv(this.u.uCoreGlow, cfg.coreGlowColor);
    gl.uniform3fv(this.u.uCardFill, cfg.cardFillColor);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();

    // 2. Apply EXACT same camera transform to precision HTML5 UI layer
    // screen = center + (world - center + camOffset) * camScale
    this.uiCameraEl.style.transform = `scale(${camScale.toFixed(5)}) translate(${camOffsetX.toFixed(2)}px, ${camOffsetY.toFixed(2)}px)`;

    // 3. Natural typing cadence across line 1 & line 2
    const fullText = `${cfg.promptLine1}\n${cfg.promptLine2}`;
    const totalChars = fullText.length;
    const typedCount = Math.min(
      totalChars,
      Math.floor(cfg.startChars + (totalChars - cfg.startChars) * Math.min(1, pr / 0.92))
    );
    const visible = fullText.slice(0, typedCount);
    const [l1, l2] = visible.split('\n');

    this.refs.line1.textContent = l1 || '';
    if (l2 !== undefined) {
      this.refs.line2Wrap.style.display = 'block';
      this.refs.line2.textContent = l2;
      this.refs.caret1.style.display = 'none';
      this.refs.caret2.style.display = 'inline-block';
    } else {
      this.refs.line2Wrap.style.display = 'none';
      this.refs.caret1.style.display = 'inline-block';
      this.refs.caret2.style.display = 'none';
    }
  }
}
