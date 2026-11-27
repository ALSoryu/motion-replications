const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uBackdropColor;
uniform vec3 uPosterBg;
uniform vec3 uContourColor;
uniform vec3 uSunColor;
uniform vec3 uSunHighlight;
uniform vec3 uDotBase;
uniform vec3 uDotActive;
uniform float uStripeFreq;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k0 * (k0 - 1.0) / max(k1, 1e-4);
}

// Smooth S-curve spine center X as a function of Y & time
float spineX(float y, float t) {
  return sin(y * 2.35 + t * 0.72) * 0.14 + cos(y * 1.15 - t * 0.45) * 0.07;
}

// True 3D sculpted organic hourglass / metaball torso SDF
float mapSculpture(vec3 q, float t) {
  float sx = spineX(q.y, t);

  // Upper crown lobe (passes behind top halftone panels & sun)
  vec3 pTop = q - vec3(sx + 0.04 * cos(t * 0.6), 0.72 + 0.05 * sin(t * 0.5), 0.0);
  float dTop = sdEllipsoid(pTop, vec3(0.46, 0.54, 0.42));

  // Upper-left sculpted hip bulge (visible under left halftone panel)
  vec3 pLeft = q - vec3(-0.24 + 0.07 * sin(t * 0.65), 0.28 + 0.06 * cos(t * 0.52), 0.04);
  float dLeft = sdEllipsoid(pLeft, vec3(0.36, 0.34, 0.34));

  // Upper-right counter-bulge (visible under right halftone panel)
  vec3 pRight = q - vec3(0.28 + 0.06 * cos(t * 0.58), 0.46 + 0.06 * sin(t * 0.48), -0.02);
  float dRight = sdEllipsoid(pRight, vec3(0.32, 0.40, 0.32));

  // Narrower organic waist connector
  vec3 pWaist = q - vec3(sx * 0.8 + 0.02, -0.04, 0.02);
  float dWaist = sdEllipsoid(pWaist, vec3(0.34, 0.38, 0.34));

  // Prominent plump lower bulb (hero sculptural volume at lower half of poster)
  vec3 pBot = q - vec3(0.03 + 0.08 * sin(t * 0.55 + 1.1), -0.46 + 0.04 * cos(t * 0.45), 0.08);
  float dBot = sdEllipsoid(pBot, vec3(0.47, 0.50, 0.46));

  // Secondary lower-right organic shoulder on the bottom bulb
  vec3 pBotR = q - vec3(0.22 + 0.06 * cos(t * 0.62), -0.34 + 0.05 * sin(t * 0.58), -0.02);
  float dBotR = sdEllipsoid(pBotR, vec3(0.34, 0.32, 0.32));

  float d = smin(dTop, dLeft, 0.24);
  d = smin(d, dRight, 0.24);
  d = smin(d, dWaist, 0.26);
  d = smin(d, dBot, 0.26);
  d = smin(d, dBotR, 0.22);

  // Gentle organic 3D surface undulation (sculpted clay/silk folds)
  float wave =
    sin(q.y * 5.2 + q.x * 2.4 + t * 0.9) * 0.022 +
    cos(q.y * 3.1 - q.z * 3.8 - t * 0.65) * 0.018;
  return d + wave;
}

vec3 calcNormal(vec3 p, float t) {
  const float e = 0.004;
  vec2 h = vec2(e, -e);
  return normalize(
    h.xyy * mapSculpture(p + h.xyy, t) +
    h.yyx * mapSculpture(p + h.yyx, t) +
    h.yxy * mapSculpture(p + h.yxy, t) +
    h.xxx * mapSculpture(p + h.xxx, t)
  );
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float grain = (hash12(px + fract(uTime * 0.013) * 100.0) - 0.5);

  // Archival warm stone gallery backdrop with subtle fine paper grain
  vec3 col = uBackdropColor + grain * 0.020;

  // Centered vertical poster bounds (288 x 576 inside 960 x 600)
  float posterW = 288.0;
  float posterH = 576.0;
  vec2 center = uResolution * 0.5;
  vec2 rel = px - center;
  vec2 halfSize = vec2(posterW, posterH) * 0.5;

  if (abs(rel.x) <= halfSize.x && abs(rel.y) <= halfSize.y) {
    vec2 pUv = (rel + halfSize) / vec2(posterW, posterH);
    vec2 p = pUv * 2.0 - 1.0; // x in [-1,1], y in [-1,1]
    float t = uTime;

    // Raymarch the 3D organic sculpture inside poster space
    vec3 ro = vec3(p.x * 0.58, p.y * 1.12, 2.2);
    vec3 rd = normalize(vec3(p.x * 0.05, p.y * 0.05, -1.0));

    float dist = 0.0;
    bool hit = false;
    vec3 hitPos = vec3(0.0);
    for (int i = 0; i < 42; i++) {
      hitPos = ro + rd * dist;
      float d = mapSculpture(hitPos, t);
      if (d < 0.0025) {
        hit = true;
        break;
      }
      dist += d * 0.88;
      if (dist > 3.6) break;
    }

    vec3 posterCol = uPosterBg;

    if (hit) {
      vec3 N = calcNormal(hitPos, t);

      // Cylindrical longitude meridians wrapped onto the 3D surface!
      // Foreshortening near silhouette edges naturally packs lines tighter, matching reference!
      float cx = spineX(hitPos.y, t);
      float localX = hitPos.x - cx;
      float theta = atan(localX, max(hitPos.z + 0.16, 0.04));

      // Subtle organic meridian twist along Y so lines flow fluidly like silk topography
      float twist = sin(hitPos.y * 3.0 + t * 0.7) * 0.10 + cos(hitPos.y * 5.2 - t * 0.45) * 0.04;
      float phase = (theta + twist) * uStripeFreq;

      // Pixel-exact thin anti-aliased bright meridian lines on pure black
      float fw = max(fwidth(phase), 0.02);
      float lineDist = abs(fract(phase) - 0.5);
      // Thin crisp ~1.1px-1.5px stroke (~24% duty cycle, 76% deep black gaps)
      float lineHalfW = clamp(0.145, fw * 0.35, 0.24);
      float lineMask = 1.0 - smoothstep(lineHalfW, lineHalfW + fw * 0.95, lineDist);

      // Subtle fine vertical stipple modulation along each meridian (risograph / point-cloud texture)
      float dashPhase = hitPos.y * 135.0 + sin(theta * 14.0) * 1.4;
      float microBead = 0.86 + 0.14 * sin(dashPhase);

      // Studio directional lighting on the 3D sculpture (bright top-left, deep shadow at bottom-right)
      vec3 lightDir = normalize(vec3(-0.38, 0.48, 0.78));
      float ndl = clamp(dot(N, lightDir), 0.0, 1.0);
      float fresnelFade = smoothstep(0.03, 0.26, max(N.z, 0.0));

      // Lower hemisphere stipple disintegration into pure black (matching reference bottom bulb!)
      float bottomMask = smoothstep(-0.96, -0.34, hitPos.y);
      float shade = (0.14 + 0.86 * pow(ndl, 0.85)) * bottomMask * (0.35 + 0.65 * fresnelFade);

      // Break lines into crisp stippled dots in shadow / lower hemisphere
      float stippleRand = hash12(floor(px));
      float stippleGate = mix(
        step(0.55 - shade * 0.62, stippleRand),
        1.0,
        smoothstep(0.42, 0.74, shade)
      );

      vec3 lineCol = mix(uContourColor * 0.48, uContourColor * 1.15, clamp(shade * 1.15, 0.0, 1.0));
      float finalLine = lineMask * microBead * stippleGate * smoothstep(0.04, 0.28, shade);
      posterCol = mix(posterCol, lineCol, clamp(finalLine, 0.0, 1.0));
    }

    // Twin Upper Halftone Dot Panels (Left & Right) — crisp circular dots turning coral-red over 3D sculpture!
    bool inLeftPanel = (pUv.x >= 0.022 && pUv.x <= 0.212 && pUv.y >= 0.528 && pUv.y <= 0.994);
    bool inRightPanel = (pUv.x >= 0.680 && pUv.x <= 0.978 && pUv.y >= 0.528 && pUv.y <= 0.994);

    if (inLeftPanel || inRightPanel) {
      float pitch = 4.65;
      vec2 cell = fract(rel / pitch) - 0.5;
      float dDot = length(cell);
      float dotMask = 1.0 - smoothstep(0.30, 0.41, dDot);

      // Behind the halftone screen: pure black where empty, subtle deep coral-red tint where sculpture passes behind!
      float overBody = hit ? 1.0 : 0.0;
      vec3 panelBg = mix(uPosterBg, uDotActive * 0.34, overBody * 0.82);
      vec3 dotCol = mix(uDotBase, mix(uDotBase, uDotActive, 0.88), overBody);
      posterCol = mix(panelBg, dotCol, dotMask * 0.96);
    }

    // Risograph Stippled Vermilion Solar Disc (Upper-Right) with Powdery Ice-Blue Rim Dither
    vec2 sunCenterPx = vec2(posterW * 0.575, posterH * 0.752);
    vec2 pPx = pUv * vec2(posterW, posterH);
    float sunR = 83.0;
    float dSun = length(pPx - sunCenterPx);
    if (dSun <= sunR + 1.2) {
      float sunAA = 1.0 - smoothstep(sunR - 0.9, sunR + 0.9, dSun);
      vec2 sunRel = (pPx - sunCenterPx) / sunR;
      // Subtle powdery ice-blue highlight dithered from top-left crescent into vibrant vermilion
      float rimDist = length(sunRel - vec2(-0.74, 0.74));
      float blueProb = pow(smoothstep(1.16, 0.16, rimDist), 1.85);
      float dither = hash12(floor(px) + 17.0);
      float isBlue = step(dither, blueProb * 1.02);
      float riso = (hash12(floor(px) + 5.0) - 0.5) * 0.095;
      vec3 sunCol = mix(uSunColor + riso, uSunHighlight + riso * 0.45, isBlue * 0.90);
      posterCol = mix(posterCol, sunCol, sunAA);
    }

    // Bottom-Left Dissolving Vermilion Signal Bar with Fine Riso Grain Falloff
    if (pUv.x >= 0.215 && pUv.x <= 0.268 && pUv.y >= 0.032 && pUv.y <= 0.215) {
      float barY = (pUv.y - 0.032) / (0.215 - 0.032); // 0 bottom -> 1 top
      float barNoise = hash12(floor(px) + 91.0);
      float barGrain = step(barNoise, smoothstep(0.0, 0.62, barY));
      float solidTop = smoothstep(0.45, 0.78, barY);
      float barAlpha = max(solidTop, barGrain * smoothstep(0.02, 0.24, barY));
      vec3 barCol = mix(uSunColor * 0.88, vec3(1.0, 0.44, 0.36), barY * 0.52);
      posterCol = mix(posterCol, barCol, barAlpha);
    }

    col = posterCol;
  }

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export class TopographyPosterScene {
  constructor(canvas, config) {
    this.canvas = canvas;
    this.config = config;
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;
    this.program = this._createProgram(VERT_SRC, FRAG_SRC);
    this.vao = gl.createVertexArray();
    this.uniforms = {
      uResolution: gl.getUniformLocation(this.program, 'uResolution'),
      uTime: gl.getUniformLocation(this.program, 'uTime'),
      uBackdropColor: gl.getUniformLocation(this.program, 'uBackdropColor'),
      uPosterBg: gl.getUniformLocation(this.program, 'uPosterBg'),
      uContourColor: gl.getUniformLocation(this.program, 'uContourColor'),
      uSunColor: gl.getUniformLocation(this.program, 'uSunColor'),
      uSunHighlight: gl.getUniformLocation(this.program, 'uSunHighlight'),
      uDotBase: gl.getUniformLocation(this.program, 'uDotBase'),
      uDotActive: gl.getUniformLocation(this.program, 'uDotActive'),
      uStripeFreq: gl.getUniformLocation(this.program, 'uStripeFreq'),
    };
  }

  _compile(type, src) {
    const gl = this.gl;
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) || 'Shader compile failed');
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
      throw new Error(gl.getProgramInfoLog(prog) || 'Program link failed');
    }
    return prog;
  }

  renderFrame(frame, totalFrames, fps) {
    const gl = this.gl;
    const cfg = this.config;
    const t = (frame / fps) * cfg.speed;

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.uniform2f(this.uniforms.uResolution, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.uniforms.uTime, t);
    gl.uniform3fv(this.uniforms.uBackdropColor, cfg.backdropColor);
    gl.uniform3fv(this.uniforms.uPosterBg, cfg.posterBg);
    gl.uniform3fv(this.uniforms.uContourColor, cfg.contourColor);
    gl.uniform3fv(this.uniforms.uSunColor, cfg.sunColor);
    gl.uniform3fv(this.uniforms.uSunHighlight, cfg.sunHighlight);
    gl.uniform3fv(this.uniforms.uDotBase, cfg.dotBase);
    gl.uniform3fv(this.uniforms.uDotActive, cfg.dotActive);
    gl.uniform1f(this.uniforms.uStripeFreq, cfg.stripeFreq);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  }
}
