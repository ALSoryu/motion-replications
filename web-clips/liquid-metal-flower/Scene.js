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
uniform float uProgress;
uniform float uPetalCount;
uniform vec3 uMetalTint;
uniform vec3 uBgTop;
uniform vec3 uBgBot;

const float PI = 3.14159265359;
const float FLOOR_Y = -1.08;

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float smax(float a, float b, float k) {
  return -smin(-a, -b, k);
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

// Smooth tapered 3D capsule / round-cone along +Y from (0,0,0) radius r1 to (0,h,0) radius r2
float sdRoundCone(vec3 p, float r1, float r2, float h) {
  vec2 q = vec2(length(p.xz), p.y);
  float b = (r1 - r2) / h;
  float a = sqrt(max(1.0 - b * b, 1e-4));
  float k = dot(q, vec2(-b, a));
  if (k < 0.0) return length(q) - r1;
  if (k > a * h) return length(q - vec2(0.0, h)) - r2;
  return dot(q, vec2(a, b)) - r1;
}

// True C-infinity smooth 5-petal bulbous teardrop chrome flower (explicit loop = zero fold seams!)
float sdMetalFlower(vec3 p, float holeAmount, float bloomSpread) {
  // Gently pillowed front-back Z scaling so every point on the petals has rich curved normals!
  vec3 ps = vec3(p.xy, p.z * 1.48);

  float n = clamp(floor(uPetalCount + 0.5), 3.0, 8.0);
  float sector = 2.0 * PI / n;

  // Start with sculpted center hub
  float d = length(ps) - (0.31 * bloomSpread);

  // Smoothly union each plump teardrop petal (narrow root -> wide bulbous tip)
  for (int i = 0; i < 8; i++) {
    if (float(i) >= n) break;
    float ang = float(i) * sector;
    vec3 qp = ps;
    qp.xy = rot2(ang) * qp.xy;
    // Petal starts near center and blooms outward along +Y
    qp.y -= 0.14 * bloomSpread;
    float dPetal = sdRoundCone(qp, 0.125 * bloomSpread, 0.335 * bloomSpread, 0.58 * bloomSpread);
    d = smin(d, dPetal, 0.12);
  }

  // Subtle sculpted valley pinch in mid-phase before hole opens (matches mid reference!)
  float rad = length(p.xy);
  float ang = atan(p.x, p.y);
  float crease = cos(ang * n) * 0.016 * smoothstep(0.10, 0.45, rad) * smoothstep(0.88, 0.42, rad);
  d -= crease * (1.0 - holeAmount * 0.55);

  // Front/back subtle sculptural dimple before hole punches through
  float dimpleStrength = (1.0 - holeAmount) * 0.85;
  if (dimpleStrength > 0.01) {
    vec3 dp = vec3(p.xy, abs(p.z) - (0.34 - 0.10 * dimpleStrength));
    float dDimple = length(dp) - 0.18;
    d = smax(d, -dDimple, 0.075);
  }

  // Clean beveled center hole punch in finale (matches final reference!)
  if (holeAmount > 0.01) {
    float holeR = 0.145 * holeAmount;
    float dHole = length(p.xy) - holeR;
    d = smax(d, -dHole, 0.068);
  }

  return d * 0.68;
}

float mapScene(vec3 p) {
  float pr = uProgress;

  float dropT = smoothstep(0.08, 0.24, pr);
  float splashW = smoothstep(0.18, 0.28, pr) * (1.0 - smoothstep(0.34, 0.48, pr));
  float swirlW = smoothstep(0.30, 0.46, pr) * (1.0 - smoothstep(0.56, 0.68, pr));
  float flowerW = smoothstep(0.42, 0.62, pr);
  float holeAmount = smoothstep(0.70, 0.85, pr);

  // 1. Floating chrome sphere dropping to floor
  float sphereY = mix(0.10, FLOOR_Y + 0.18, dropT);
  vec3 sp = p - vec3(0.0, sphereY, 0.0);
  sp.y *= mix(1.0, 2.35, splashW);
  sp.xz /= mix(1.0, 1.50, splashW);
  float dSphere = (length(sp) - 0.54) * 0.72;

  // 2. Molten crown splash torus on glossy floor
  vec3 tp = p - vec3(0.0, FLOOR_Y + 0.14, 0.0);
  float crownRipples = sin(atan(tp.z, tp.x) * 14.0 + pr * 22.0) * 0.04 * splashW;
  float dCrown = sdTorus(tp - vec3(0.0, crownRipples, 0.0), vec2(0.68, 0.13));
  float dSplash = smin(dSphere, dCrown, 0.22);

  // 3. Swirling rising liquid sculpture -> 5-petal rose-gold flower
  float hoverY = sin(pr * PI * 3.0) * 0.025 * flowerW;
  vec3 fp = p - vec3(0.0, mix(FLOOR_Y + 0.45, 0.08 + hoverY, smoothstep(0.32, 0.56, pr)), 0.0);
  float twist = (1.0 - flowerW) * 2.0 * swirlW;
  fp.xy = rot2(twist * (0.4 + length(fp.xy)) - (1.0 - flowerW) * 1.15) * fp.xy;
  fp.xz = rot2(sin(pr * PI * 2.0) * 0.10 * flowerW + swirlW * 0.55) * fp.xz;

  float dFlower = sdMetalFlower(fp, holeAmount, mix(0.68, 1.0, flowerW));
  dFlower += sin(fp.x * 7.0 + pr * 18.0) * cos(fp.y * 7.0 - pr * 15.0) * 0.045 * swirlW;

  return mix(dSplash, dFlower, smoothstep(0.32, 0.52, pr));
}

vec3 calcNormal(vec3 p) {
  const float e = 0.0018;
  vec2 h = vec2(e, -e);
  return normalize(
    h.xyy * mapScene(p + h.xyy) +
    h.yyx * mapScene(p + h.yyx) +
    h.yxy * mapScene(p + h.yxy) +
    h.xxx * mapScene(p + h.xxx)
  );
}

// Product-Photography Studio Cyclorama HDRI Environment for Hyper-Real Rose-Gold Liquid Chrome
vec3 sampleStudioEnv(vec3 dir) {
  vec3 d = normalize(dir);

  // Base dark warm-espresso studio void (linear space)
  vec3 env = vec3(0.015, 0.008, 0.006);

  // Broad warm overhead & upper-front cyclorama softbox (creates luminous champagne petal domes!)
  float mainDome = smoothstep(-0.08, 0.72, d.y) * smoothstep(-0.35, 0.65, d.z);
  env += vec3(1.55, 1.18, 0.98) * pow(mainDome, 1.35);

  // Secondary bright overhead key strip
  float keyLight = pow(max(0.0, dot(d, normalize(vec3(-0.18, 0.68, 0.71)))), 7.0);
  env += vec3(2.2, 1.85, 1.62) * keyLight;

  // Lower warm rose-copper bounce card (illuminates bottom curves of lower petals)
  float lowerBounce = pow(max(0.0, dot(d, normalize(vec3(0.12, -0.58, 0.80)))), 5.0);
  env += vec3(0.85, 0.56, 0.44) * lowerBounce;

  // Crisp left & right vertical rim softboxes (produces razor-sharp specular white rim edges!)
  float rimL = pow(max(0.0, dot(d, normalize(vec3(-0.92, 0.25, 0.28)))), 12.0);
  float rimR = pow(max(0.0, dot(d, normalize(vec3(0.92, 0.22, 0.28)))), 12.0);
  env += vec3(2.4, 2.05, 1.85) * (rimL + rimR);

  // Iconic dark studio negative-fill horizon flags (creates dramatic espresso chrome contrast bands!)
  float flag1 = exp(-pow((d.y + 0.14) * 5.8, 2.0));
  float flag2 = exp(-pow((d.y - 0.36) * 8.5, 2.0)) * 0.48;
  env *= (1.0 - flag1 * 0.86) * (1.0 - flag2);

  // Subtle cool-navy studio wall reflection at far back angles
  float backTint = smoothstep(0.1, -0.8, d.z);
  env += vec3(0.03, 0.06, 0.09) * backTint;

  return env;
}

vec3 shadeMetal(vec3 pos, vec3 nor, vec3 rd) {
  vec3 ref = reflect(rd, nor);
  // 2-tap slight roughness sampling for silky liquid metal richness
  vec3 env = sampleStudioEnv(ref) * 0.78 + sampleStudioEnv(normalize(ref + nor * 0.15)) * 0.22;

  float ndotv = clamp(dot(nor, -rd), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 3.2);

  // Micro self-occlusion inside petal crevices
  float ao = clamp((mapScene(pos + nor * 0.10) / 0.10) * 0.65 + 0.35, 0.18, 1.0);

  // Linear rose-gold metallic F0
  vec3 tintLin = pow(uMetalTint, vec3(2.2));
  vec3 col = env * mix(tintLin, vec3(1.0), fresnel * 0.55) * ao;

  // Crisp incandescent champagne-white edge rim (exact match to reference silhouette!)
  col += vec3(1.85, 1.62, 1.48) * pow(1.0 - ndotv, 4.6) * 1.15;

  return col;
}

vec3 renderStudioBg(vec2 uv) {
  // Convert sRGB config colors to linear space so studio stays genuinely deep & moody!
  vec3 topLin = pow(uBgTop, vec3(2.2)) * 0.42;
  vec3 botLin = pow(uBgBot, vec3(2.2)) * 0.25;

  vec3 bg = mix(botLin, topLin, smoothstep(0.15, 0.95, uv.y));

  // Soft overhead moody teal-navy studio vignette spotlight directly behind the flower
  vec2 dSpot = (uv - vec2(0.5, 0.56)) * vec2(1.45, 1.25);
  float spot = exp(-dot(dSpot, dSpot) * 3.1);
  bg += vec3(0.012, 0.034, 0.056) * spot;

  // Edge cinematic vignette
  vec2 vig = (uv - 0.5) * 1.75;
  bg *= clamp(1.0 - dot(vig, vig) * 0.55, 0.12, 1.0);
  return bg;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;

  // Stately studio product-shot camera matching reference proportions (~68% frame height + visible floor reflection!)
  vec3 ro = vec3(0.0, 0.02, 5.45);
  vec3 rd = normalize(vec3(p, -2.02));

  vec3 bgCol = renderStudioBg(uv);
  vec3 col = bgCol;

  // 1. Primary Raymarch against sculpture
  float t = 0.0;
  bool hit = false;
  for (int i = 0; i < 96; i++) {
    vec3 pos = ro + rd * t;
    float d = mapScene(pos);
    if (d < 0.001) {
      hit = true;
      break;
    }
    if (t > 9.0) break;
    t += d;
  }

  if (hit) {
    vec3 pos = ro + rd * t;
    vec3 nor = calcNormal(pos);
    col = shadeMetal(pos, nor, rd);
  } else if (rd.y < -0.002) {
    // 2. Raytrace seamless glossy dark studio floor plane at y = FLOOR_Y
    float tf = (FLOOR_Y - ro.y) / rd.y;
    if (tf > 0.0 && tf < 28.0) {
      vec3 fpos = ro + rd * tf;
      float radial = length(fpos.xz);
      // Soft illuminated floor pool directly below the sculpture
      float pool = exp(-radial * radial * 0.32);
      vec3 floorCol = vec3(0.003, 0.006, 0.011) + vec3(0.036, 0.068, 0.092) * pool;

      // Ground contact shadow directly beneath the lower petals
      float sD = mapScene(vec3(fpos.x, FLOOR_Y + 0.52, fpos.z));
      float shadow = smoothstep(-0.22, 0.58, sD);
      floorCol *= (0.32 + 0.68 * shadow);

      // Soft glossy mirrored reflection of the rose-gold sculpture (5-tap glossy blur!)
      vec3 refAccum = vec3(0.0);
      float refHitW = 0.0;
      for (int s = 0; s < 5; s++) {
        float ox = (float(s) - 2.0) * 0.022;
        vec3 rrd = normalize(reflect(rd, normalize(vec3(ox, 1.0, ox * 0.4))));
        float rt = 0.04;
        for (int j = 0; j < 44; j++) {
          vec3 rp = fpos + rrd * rt;
          float rd2 = mapScene(rp);
          if (rd2 < 0.008) {
            vec3 rnor = calcNormal(rp);
            refAccum += shadeMetal(rp, rnor, rrd) * exp(-rt * 0.34);
            refHitW += 1.0;
            break;
          }
          if (rt > 5.2) break;
          rt += rd2;
        }
      }
      if (refHitW > 0.0) {
        vec3 avgRef = refAccum / 5.0;
        floorCol = mix(floorCol, avgRef, 0.72 * clamp(pool * 1.4, 0.0, 1.0));
      }

      // Seamless horizon fog blend so floor melts invisibly into the moody dark studio wall!
      float horizonBlend = smoothstep(0.02, 0.30, exp(-tf * 0.16));
      col = mix(bgCol, floorCol, horizonBlend);
    }
  }

  // 3. Anamorphic Specular Optical Lens Flare at pr = 0.75 (center hole reveal)
  float flareW = smoothstep(0.66, 0.75, uProgress) * (1.0 - smoothstep(0.77, 0.87, uProgress));
  if (flareW > 0.001) {
    float hStreak = exp(-abs(p.y - 0.02) * 48.0) * exp(-abs(p.x) * 3.0);
    float coreStar = exp(-length(p - vec2(0.0, 0.02)) * 7.5);
    col += vec3(1.2, 1.05, 0.94) * (hStreak * 0.75 + coreStar * 1.0) * flareW;
  }

  // ACES Filmic Tone Mapping + Gamma
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`;

export class LiquidMetalFlowerScene {
  constructor(canvas, config) {
    this.canvas = canvas;
    this.config = config;
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;
    this.program = this._createProgram(VERT_SRC, FRAG_SRC);
    this.vao = gl.createVertexArray();
    this.u = {
      uResolution: gl.getUniformLocation(this.program, 'uResolution'),
      uProgress: gl.getUniformLocation(this.program, 'uProgress'),
      uPetalCount: gl.getUniformLocation(this.program, 'uPetalCount'),
      uMetalTint: gl.getUniformLocation(this.program, 'uMetalTint'),
      uBgTop: gl.getUniformLocation(this.program, 'uBgTop'),
      uBgBot: gl.getUniformLocation(this.program, 'uBgBot'),
    };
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

  renderFrame(frame, totalFrames) {
    const gl = this.gl;
    const cfg = this.config;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.uniform2f(this.u.uResolution, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.u.uProgress, frame / Math.max(1, totalFrames - 1));
    gl.uniform1f(this.u.uPetalCount, cfg.petalCount);
    gl.uniform3fv(this.u.uMetalTint, cfg.metalTint);
    gl.uniform3fv(this.u.uBgTop, cfg.bgTop);
    gl.uniform3fv(this.u.uBgBot, cfg.bgBot);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  }
}
