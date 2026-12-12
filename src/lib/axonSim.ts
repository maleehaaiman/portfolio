import * as THREE from 'three';

// Precomputed 64x64 soft grey sphere matcap PNG data URI
export const MATCAP_DATA_URI =
  'data:image/png;base64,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';

const FULLSCREEN_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// Fluid Simulation Shaders
// ─────────────────────────────────────────────────────────────────────────────
const BASE_NEIGHBOR_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 texelSize;
  void main() {
    vUv = uv;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const SPLAT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 pointA;
  uniform vec2 pointB;
  uniform float radius;

  float distToSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = dot(ba, ba);
    float h = denom > 1e-8 ? clamp(dot(pa, ba) / denom, 0.0, 1.0) : 0.0;
    return length(pa - ba * h);
  }

  void main() {
    vec2 p = vUv;
    p.x *= aspectRatio;
    vec2 a = vec2(pointA.x * aspectRatio, pointA.y);
    vec2 b = vec2(pointB.x * aspectRatio, pointB.y);
    float d = distToSegment(p, a, b);
    float splat = exp(-(d * d) / max(radius * radius, 1e-6));
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat * color, 1.0);
  }
`;

const CURL_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`;

const VORTICITY_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;
  void main() {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C;
    force.y *= -1.0;
    vec2 vel = texture2D(uVelocity, vUv).xy;
    vel += force * dt;
    vel = min(max(vel, -1000.0), 1000.0);
    gl_FragColor = vec4(vel, 0.0, 1.0);
  }
`;

const DIVERGENCE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) L = -C.x;
    if (vR.x > 1.0) R = -C.x;
    if (vT.y > 1.0) T = -C.y;
    if (vB.y < 0.0) B = -C.y;
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const CLEAR_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;
  void main() {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`;

const PRESSURE_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

const GRADIENT_SUBTRACT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity.xy -= vec2(R - L, T - B) * 0.5;
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const ADVECT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform float dt;
  uniform float dissipation;
  void main() {
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
    vec4 result = dissipation * texture2D(uSource, coord);
    gl_FragColor = result;
  }
`;

const DISPLAY_DENSITY_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uDensity;
  void main() {
    vec3 d = texture2D(uDensity, vUv).rgb;
    float a = max(d.r, max(d.g, d.b));
    gl_FragColor = vec4(d, a);
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// GPGPU Particle Simulation Shader
// ─────────────────────────────────────────────────────────────────────────────
const PARTICLE_SIM_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uPosition;
  uniform sampler2D uOrigin;
  uniform float uTime;
  uniform float uHZ;
  uniform sampler2D uFluidVelocity;
  uniform sampler2D uFluidDensity;
  uniform mat4 uProjMatrix;
  uniform mat4 uModelMatrix;
  uniform mat4 uNormalMatrix;

  vec3 rotateQuat(vec3 p, vec4 q) {
    return p + 2.0 * cross(q.xyz, cross(q.xyz, p) + q.w * p);
  }

  float sdTorus(vec3 p, vec2 t) {
    vec2 q = vec2(length(p.xz) - t.x, p.y);
    return length(q) - t.y;
  }

  // Sculpted hollow twisted ring / torus SDF (~0.7 across, organic lobes)
  float sdfShape(vec3 p) {
    if (length(p) > 0.8) return length(p) - 0.7;

    // Mirror depth axis with soft seam
    p.z = sqrt(p.z * p.z + 0.0215) - sqrt(0.012);
    // Rotate by quaternion (0.5, 0.5, 0.5, 0.5)
    p = rotateQuat(p, vec4(0.5, 0.5, 0.5, 0.5));

    // Gentle twist & sine-network organic sculpting
    float twist = p.y * 2.2 + p.x * 1.1;
    float c = cos(twist);
    float s = sin(twist);
    vec3 q = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);

    float ring = sdTorus(q.xzy, vec2(0.32, 0.135));
    float lobes = (sin(q.x * 6.5) * cos(q.y * 5.2) + sin(q.z * 6.0) * 0.6) * 0.035;
    float secondary = sdTorus(vec3(p.x * 0.9, p.y + 0.06, p.z), vec2(0.27, 0.095));

    // Smooth union between sculpted lobes and bent ring
    float h = clamp(0.5 + 0.5 * (secondary - (ring + lobes)) / 0.14, 0.0, 1.0);
    return mix(secondary, ring + lobes, h) - 0.14 * h * (1.0 - h);
  }

  vec3 sdfNormal(vec3 p) {
    const float e = 0.001;
    return normalize(vec3(
      sdfShape(p + vec3(e, 0.0, 0.0)) - sdfShape(p - vec3(e, 0.0, 0.0)),
      sdfShape(p + vec3(0.0, e, 0.0)) - sdfShape(p - vec3(0.0, e, 0.0)),
      sdfShape(p + vec3(0.0, 0.0, e)) - sdfShape(p - vec3(0.0, 0.0, e))
    ) + vec3(1e-6));
  }

  // Analytic Bridson-style sine-sum curl noise
  vec3 sPotential(vec3 p) {
    float p1 = sin(p.y * 3.1 + p.z * 2.7) + 0.5 * sin(p.y * 6.3 - p.z * 4.9 + 1.1);
    float p2 = sin(p.z * 3.3 + p.x * 2.9) + 0.5 * sin(p.z * 5.9 - p.x * 5.1 + 2.3);
    float p3 = sin(p.x * 2.8 + p.y * 3.4) + 0.5 * sin(p.x * 6.1 - p.y * 4.7 + 3.7);
    return vec3(p1, p2, p3);
  }

  vec3 curlNoise(vec3 p) {
    const float e = 0.01;
    vec3 px0 = sPotential(p - vec3(e, 0.0, 0.0));
    vec3 px1 = sPotential(p + vec3(e, 0.0, 0.0));
    vec3 py0 = sPotential(p - vec3(0.0, e, 0.0));
    vec3 py1 = sPotential(p + vec3(0.0, e, 0.0));
    vec3 pz0 = sPotential(p - vec3(0.0, 0.0, e));
    vec3 pz1 = sPotential(p + vec3(0.0, 0.0, e));

    float x = (py1.z - py0.z) - (pz1.y - pz0.y);
    float y = (pz1.x - pz0.x) - (px1.z - px0.z);
    float z = (px1.y - px0.y) - (py1.x - py0.x);
    return normalize(vec3(x, y, z) + vec3(1e-6));
  }

  void main() {
    vec3 pos = texture2D(uPosition, vUv).xyz;
    vec3 origin = texture2D(uOrigin, vUv).xyz;

    if (length(pos) > 0.7) pos /= 2.0;

    pos += curlNoise(pos * 0.1 + uTime * 0.05) * 1.0 * 0.0002 * uHZ;
    vec3 gradient = sdfNormal(pos);
    float sdf = sdfShape(pos);
    pos += cross(normalize(pos + vec3(1e-6)), normalize(gradient + vec3(1e-6))) * 0.0005;
    pos += -gradient * sdf * 0.5;
    pos += (origin - pos) * 0.0002 * uHZ;

    // Mouse fluid push projected from screen space
    vec4 clipPos = uProjMatrix * (uModelMatrix * vec4(pos, 1.0));
    vec2 screenUV = (clipPos.xy / max(clipPos.w, 0.0001)) * 0.5 + 0.5;
    if (screenUV.x >= 0.0 && screenUV.x <= 1.0 && screenUV.y >= 0.0 && screenUV.y <= 1.0) {
      vec2 vel = texture2D(uFluidVelocity, screenUV).xy;
      float dens = texture2D(uFluidDensity, screenUV).a;
      vec3 flow = (uNormalMatrix * vec4(vel.x, vel.y, 0.0, 0.0)).xyz;
      pos += flow * 0.0001 * uHZ * 0.4 * dens;
    }

    gl_FragColor = vec4(pos, 1.0);
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// Particle Cloud Render Shaders
// ─────────────────────────────────────────────────────────────────────────────
const PARTICLE_RENDER_VERT = /* glsl */ `
  attribute vec4 aRandom;

  uniform sampler2D uPosition;
  uniform float uDPR;

  varying vec4 vRandom;
  varying float vScale;

  void main() {
    vRandom = aRandom;
    vec3 pos = texture2D(uPosition, position.xy).xyz;
    pos *= mix(1.0, 1.5, pow(max(aRandom.y, 0.0001), 150.0));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float distToCamera = length(mvPosition.xyz);
    float viewDistance = max(-mvPosition.z, 0.1);

    vScale = smoothstep(3.0, 15.0, distToCamera) * mix(0.5, 1.0, aRandom.z);
    gl_PointSize = 0.04 * uDPR * 2.0 * vScale * (1000.0 / viewDistance);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PARTICLE_RENDER_FRAG = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform sampler2D uMatcap;

  varying vec4 vRandom;
  varying float vScale;

  vec3 blendSoftLight(vec3 base, vec3 blend) {
    return mix(
      sqrt(max(base, vec3(0.0))) * (2.0 * blend - 1.0) + 2.0 * base * (1.0 - blend),
      2.0 * base * blend + base * base * (1.0 - 2.0 * blend),
      step(blend, vec3(0.5))
    );
  }

  vec3 blendOverlay(vec3 base, vec3 blend) {
    return mix(
      2.0 * base * blend,
      1.0 - 2.0 * (1.0 - base) * (1.0 - blend),
      step(vec3(0.5), base)
    );
  }

  void main() {
    vec2 centered = gl_PointCoord * 2.0 - 1.0;
    if (dot(centered, centered) > 1.0) discard;
    if (vScale < 0.1) discard;

    vec3 baseCol = vec3(mix(0.0, 0.2, vRandom.x));
    vec3 lavender = vec3(0.6, 0.45, 1.0);
    vec3 col = mix(baseCol, lavender, pow(max(vRandom.z, 0.0001), 100.0));

    float sparkle = 0.5 + (0.4 + sin(uTime * 4.0 + vRandom.y * 20.0)) * pow(max(vRandom.z, 0.0001), 10.0) * 2.5;

    float ang = sin(uTime + vRandom.z * 20.0) * 0.5 + 1.0;
    float c = cos(ang);
    float s = sin(ang);
    vec2 rUv = mat2(c, -s, s, c) * (gl_PointCoord - 0.5) + 0.5;
    vec3 matcapCol = texture2D(uMatcap, clamp(rUv, 0.0, 1.0)).rgb;

    vec3 blended = mix(col, blendSoftLight(col, matcapCol), 0.8);
    blended = mix(blended, blendOverlay(blended, matcapCol), 0.2);

    gl_FragColor = vec4(blended * sparkle, 1.0);
  }
`;

interface DoubleFBO {
  read: THREE.WebGLRenderTarget;
  write: THREE.WebGLRenderTarget;
  swap: () => void;
  dispose: () => void;
}

function createFBO(
  w: number,
  h: number,
  type: THREE.TextureDataType,
  filter: THREE.MagnificationTextureFilter
): THREE.WebGLRenderTarget {
  return new THREE.WebGLRenderTarget(w, h, {
    minFilter: filter,
    magFilter: filter,
    format: THREE.RGBAFormat,
    type,
    depthBuffer: false,
    stencilBuffer: false,
  });
}

function createDoubleFBO(
  w: number,
  h: number,
  type: THREE.TextureDataType,
  filter: THREE.MagnificationTextureFilter
): DoubleFBO {
  let fbo1 = createFBO(w, h, type, filter);
  let fbo2 = createFBO(w, h, type, filter);
  return {
    get read() {
      return fbo1;
    },
    get write() {
      return fbo2;
    },
    swap() {
      const tmp = fbo1;
      fbo1 = fbo2;
      fbo2 = tmp;
    },
    dispose() {
      fbo1.dispose();
      fbo2.dispose();
    },
  };
}

function clampMap(val: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const t = Math.max(0, Math.min(1, (val - inMin) / (inMax - inMin)));
  return outMin + t * (outMax - outMin);
}

export function initAxonSimulation(canvas: HTMLCanvasElement): () => void {
  const isMobile = window.innerWidth <= 760;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 1);

  const gl = renderer.getContext();
  const hasFloatFBO = Boolean(gl.getExtension('EXT_color_buffer_float'));
  gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  gl.getExtension('OES_texture_half_float_linear');

  const particleTexType = hasFloatFBO ? THREE.FloatType : THREE.HalfFloatType;
  const fluidTexType = THREE.HalfFloatType;

  const scene = new THREE.Scene();
  const baseCamPos = new THREE.Vector3(-1.17, 0, 6);
  const camera = new THREE.PerspectiveCamera(
    30,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    1000
  );
  camera.position.copy(baseCamPos);
  camera.lookAt(0, 0, 0);

  // Points group exact transform
  const pointsGroup = new THREE.Group();
  pointsGroup.position.set(0.343, 0.16, -1);
  pointsGroup.rotation.set(
    THREE.MathUtils.degToRad(-28.4),
    THREE.MathUtils.degToRad(390),
    THREE.MathUtils.degToRad(4.92)
  );
  pointsGroup.scale.set(5, 5, 6);
  scene.add(pointsGroup);

  // Fullscreen GPGPU helper scene
  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const quadMesh = new THREE.Mesh(quadGeo);
  quadScene.add(quadMesh);

  const blit = (target: THREE.WebGLRenderTarget | null, mat: THREE.Material) => {
    quadMesh.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCam);
  };

  // ── 1. Fluid Simulation setup ─────────────────────────────────────────────
  const SIM_RES = 256;
  const DYE_RES = 512;
  const SIM_TEXEL = new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES);
  const DYE_TEXEL = new THREE.Vector2(1 / DYE_RES, 1 / DYE_RES);

  const velocity = createDoubleFBO(SIM_RES, SIM_RES, fluidTexType, THREE.LinearFilter);
  const density = createDoubleFBO(DYE_RES, DYE_RES, fluidTexType, THREE.LinearFilter);
  const divergence = createFBO(SIM_RES, SIM_RES, fluidTexType, THREE.NearestFilter);
  const curl = createFBO(SIM_RES, SIM_RES, fluidTexType, THREE.NearestFilter);
  const pressure = createDoubleFBO(SIM_RES, SIM_RES, fluidTexType, THREE.NearestFilter);
  let fluidMaskTarget = createFBO(
    Math.max(1, window.innerWidth),
    Math.max(1, window.innerHeight),
    fluidTexType,
    THREE.LinearFilter
  );

  const splatMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: SPLAT_FRAG,
    uniforms: {
      uTarget: { value: null },
      aspectRatio: { value: window.innerWidth / Math.max(1, window.innerHeight) },
      color: { value: new THREE.Vector3() },
      pointA: { value: new THREE.Vector2() },
      pointB: { value: new THREE.Vector2() },
      radius: { value: 0.05 },
    },
    depthTest: false,
    depthWrite: false,
  });

  const curlMat = new THREE.ShaderMaterial({
    vertexShader: BASE_NEIGHBOR_VERT,
    fragmentShader: CURL_FRAG,
    uniforms: { texelSize: { value: SIM_TEXEL }, uVelocity: { value: null } },
    depthTest: false,
    depthWrite: false,
  });

  const vorticityMat = new THREE.ShaderMaterial({
    vertexShader: BASE_NEIGHBOR_VERT,
    fragmentShader: VORTICITY_FRAG,
    uniforms: {
      texelSize: { value: SIM_TEXEL },
      uVelocity: { value: null },
      uCurl: { value: null },
      curl: { value: 30 },
      dt: { value: 1 / 60 },
    },
    depthTest: false,
    depthWrite: false,
  });

  const divergenceMat = new THREE.ShaderMaterial({
    vertexShader: BASE_NEIGHBOR_VERT,
    fragmentShader: DIVERGENCE_FRAG,
    uniforms: { texelSize: { value: SIM_TEXEL }, uVelocity: { value: null } },
    depthTest: false,
    depthWrite: false,
  });

  const clearMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: CLEAR_FRAG,
    uniforms: { uTexture: { value: null }, value: { value: 0.95 } },
    depthTest: false,
    depthWrite: false,
  });

  const pressureMat = new THREE.ShaderMaterial({
    vertexShader: BASE_NEIGHBOR_VERT,
    fragmentShader: PRESSURE_FRAG,
    uniforms: {
      texelSize: { value: SIM_TEXEL },
      uPressure: { value: null },
      uDivergence: { value: null },
    },
    depthTest: false,
    depthWrite: false,
  });

  const gradSubtractMat = new THREE.ShaderMaterial({
    vertexShader: BASE_NEIGHBOR_VERT,
    fragmentShader: GRADIENT_SUBTRACT_FRAG,
    uniforms: {
      texelSize: { value: SIM_TEXEL },
      uPressure: { value: null },
      uVelocity: { value: null },
    },
    depthTest: false,
    depthWrite: false,
  });

  const advectMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: ADVECT_FRAG,
    uniforms: {
      uVelocity: { value: null },
      uSource: { value: null },
      texelSize: { value: SIM_TEXEL },
      dt: { value: 1 / 60 },
      dissipation: { value: 0.98 },
    },
    depthTest: false,
    depthWrite: false,
  });

  const displayDensityMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: DISPLAY_DENSITY_FRAG,
    uniforms: { uDensity: { value: null } },
    depthTest: false,
    depthWrite: false,
  });

  // ── 2. Particle Simulation Setup ──────────────────────────────────────────
  const TEX_SIZE = isMobile ? 128 : 512; // 16,384 mobile | 262,144 desktop
  const totalPoints = TEX_SIZE * TEX_SIZE;

  const originData = new Float32Array(totalPoints * 4);
  const particleUVs = new Float32Array(totalPoints * 3);
  const randomData = new Float32Array(totalPoints * 4);

  for (let i = 0; i < totalPoints; i++) {
    const x = i % TEX_SIZE;
    const y = Math.floor(i / TEX_SIZE);

    originData[i * 4 + 0] = Math.random() * 2 - 1;
    originData[i * 4 + 1] = Math.random() * 2 - 1;
    originData[i * 4 + 2] = Math.random() * 2 - 1;
    originData[i * 4 + 3] = 1;

    particleUVs[i * 3 + 0] = (x + 0.5) / TEX_SIZE;
    particleUVs[i * 3 + 1] = (y + 0.5) / TEX_SIZE;
    particleUVs[i * 3 + 2] = 0;

    randomData[i * 4 + 0] = Math.random();
    randomData[i * 4 + 1] = Math.random();
    randomData[i * 4 + 2] = Math.random();
    randomData[i * 4 + 3] = Math.random();
  }

  const originTexture = new THREE.DataTexture(
    originData,
    TEX_SIZE,
    TEX_SIZE,
    THREE.RGBAFormat,
    THREE.FloatType
  );
  originTexture.minFilter = THREE.NearestFilter;
  originTexture.magFilter = THREE.NearestFilter;
  originTexture.needsUpdate = true;

  const particlePositions = createDoubleFBO(
    TEX_SIZE,
    TEX_SIZE,
    particleTexType,
    THREE.NearestFilter
  );

  // Seed initial positions from originTexture
  const initPosMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: CLEAR_FRAG,
    uniforms: { uTexture: { value: originTexture }, value: { value: 1.0 } },
    depthTest: false,
    depthWrite: false,
  });
  blit(particlePositions.read, initPosMat);
  blit(particlePositions.write, initPosMat);
  initPosMat.dispose();

  const simMat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: PARTICLE_SIM_FRAG,
    uniforms: {
      uPosition: { value: particlePositions.read.texture },
      uOrigin: { value: originTexture },
      uTime: { value: 0 },
      uHZ: { value: 1 },
      uFluidVelocity: { value: velocity.read.texture },
      uFluidDensity: { value: fluidMaskTarget.texture },
      uProjMatrix: { value: new THREE.Matrix4() },
      uModelMatrix: { value: new THREE.Matrix4() },
      uNormalMatrix: { value: new THREE.Matrix4() },
    },
    depthTest: false,
    depthWrite: false,
  });

  // Matcap sprite texture from embedded 64x64 PNG data URI
  const matcapTex = new THREE.TextureLoader().load(MATCAP_DATA_URI);
  matcapTex.minFilter = THREE.LinearFilter;
  matcapTex.magFilter = THREE.LinearFilter;

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particleUVs, 3));
  particleGeo.setAttribute('aRandom', new THREE.BufferAttribute(randomData, 4));
  particleGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 10);

  const particleMat = new THREE.ShaderMaterial({
    vertexShader: PARTICLE_RENDER_VERT,
    fragmentShader: PARTICLE_RENDER_FRAG,
    uniforms: {
      uPosition: { value: particlePositions.read.texture },
      uDPR: { value: dpr },
      uTime: { value: 0 },
      uMatcap: { value: matcapTex },
    },
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });

  const points = new THREE.Points(particleGeo, particleMat);
  points.frustumCulled = false;
  pointsGroup.add(points);

  // ── 3. Pointer / Touch / Gaze state (active ONLY while inside Head/Hero) ──
  let mouseX = window.innerWidth * 0.5;
  let mouseY = window.innerHeight * 0.5;
  let prevMouseX = mouseX;
  let prevMouseY = mouseY;
  let hasMoved = false;
  let lastSplatTime = 0;

  const isInHeadSection = (clientY: number) => {
    const hero = document.getElementById('home');
    if (!hero) return false;
    const rect = hero.getBoundingClientRect();
    return rect.bottom > 80 && clientY >= rect.top && clientY <= rect.bottom;
  };

  const updatePointer = (clientX: number, clientY: number) => {
    if (!isInHeadSection(clientY)) return;
    mouseX = clientX;
    mouseY = clientY;
    if (!hasMoved) {
      prevMouseX = clientX;
      prevMouseY = clientY;
      hasMoved = true;
    }
  };

  const onMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY);
  const onTouchStart = (e: TouchEvent) => {
    if (e.touches.length > 0 && isInHeadSection(e.touches[0].clientY)) {
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;
      updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  };
  const onTouchMove = (e: TouchEvent) => {
    if (e.touches.length > 0) {
      updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });

  const onResize = () => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(nextDpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    particleMat.uniforms.uDPR.value = nextDpr;
    fluidMaskTarget.dispose();
    fluidMaskTarget = createFBO(w, h, fluidTexType, THREE.LinearFilter);
    simMat.uniforms.uFluidDensity.value = fluidMaskTarget.texture;
  };
  window.addEventListener('resize', onResize, { passive: true });

  // ── 4. Animation Loop ─────────────────────────────────────────────────────
  const targetCamPos = new THREE.Vector3();
  const projMatrix = new THREE.Matrix4();
  const camRotMatrix = new THREE.Matrix4();
  let lastTime = performance.now();
  let elapsed = 0;
  let rafId = 0;

  const splat = (ax: number, ay: number, bx: number, by: number, dx: number, dy: number, radiusPx: number, mult: number) => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    splatMat.uniforms.aspectRatio.value = w / h;
    splatMat.uniforms.pointA.value.set(ax / w, 1 - ay / h);
    splatMat.uniforms.pointB.value.set(bx / w, 1 - by / h);
    splatMat.uniforms.radius.value = radiusPx / 200;

    splatMat.uniforms.uTarget.value = velocity.read.texture;
    splatMat.uniforms.color.value.set(dx * mult, -dy * mult, 1.0);
    blit(velocity.write, splatMat);
    velocity.swap();

    splatMat.uniforms.uTarget.value = density.read.texture;
    splatMat.uniforms.color.value.set(1.0, 1.0, 1.0);
    blit(density.write, splatMat);
    density.swap();
  };

  const stepFluid = () => {
    const dx = mouseX - prevMouseX;
    const dy = mouseY - prevMouseY;
    const len = Math.hypot(dx, dy);
    const now = performance.now();

    if (hasMoved && len > 0.01) {
      const radiusPx = clampMap(len, 0, 5, 0, 60) * 0.6 * (isMobile ? 0.8 : 1.0);
      const mult = clampMap(len, 0, 15, 0, 10);
      const startX = now - lastSplatTime > 50 ? mouseX : prevMouseX;
      const startY = now - lastSplatTime > 50 ? mouseY : prevMouseY;
      splat(startX, startY, mouseX, mouseY, dx, dy, Math.max(radiusPx, 1.5), mult);
      lastSplatTime = now;
    }
    prevMouseX = mouseX;
    prevMouseY = mouseY;

    const dt = 1 / 60;
    curlMat.uniforms.uVelocity.value = velocity.read.texture;
    blit(curl, curlMat);

    vorticityMat.uniforms.uVelocity.value = velocity.read.texture;
    vorticityMat.uniforms.uCurl.value = curl.texture;
    vorticityMat.uniforms.dt.value = dt;
    blit(velocity.write, vorticityMat);
    velocity.swap();

    divergenceMat.uniforms.uVelocity.value = velocity.read.texture;
    blit(divergence, divergenceMat);

    clearMat.uniforms.uTexture.value = pressure.read.texture;
    clearMat.uniforms.value.value = 0.95;
    blit(pressure.write, clearMat);
    pressure.swap();

    pressureMat.uniforms.uDivergence.value = divergence.texture;
    for (let i = 0; i < 5; i++) {
      pressureMat.uniforms.uPressure.value = pressure.read.texture;
      blit(pressure.write, pressureMat);
      pressure.swap();
    }

    gradSubtractMat.uniforms.uPressure.value = pressure.read.texture;
    gradSubtractMat.uniforms.uVelocity.value = velocity.read.texture;
    blit(velocity.write, gradSubtractMat);
    velocity.swap();

    advectMat.uniforms.texelSize.value = SIM_TEXEL;
    advectMat.uniforms.uVelocity.value = velocity.read.texture;
    advectMat.uniforms.uSource.value = velocity.read.texture;
    advectMat.uniforms.dt.value = dt;
    advectMat.uniforms.dissipation.value = 0.98;
    blit(velocity.write, advectMat);
    velocity.swap();

    advectMat.uniforms.texelSize.value = DYE_TEXEL;
    advectMat.uniforms.uVelocity.value = velocity.read.texture;
    advectMat.uniforms.uSource.value = density.read.texture;
    advectMat.uniforms.dissipation.value = 0.97;
    blit(density.write, advectMat);
    density.swap();

    displayDensityMat.uniforms.uDensity.value = density.read.texture;
    blit(fluidMaskTarget, displayDensityMat);
  };

  const animate = (now: number) => {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;
    const hz = dt * 60;

    // Gaze camera
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const ndcX = (mouseX / w) * 2 - 1;
    const ndcY = (mouseY / h) * 2 - 1;
    targetCamPos.set(baseCamPos.x + ndcX * -1, baseCamPos.y + ndcY * 2, baseCamPos.z);
    camera.position.lerp(targetCamPos, 0.05);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    pointsGroup.updateMatrixWorld();

    stepFluid();

    projMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    camRotMatrix.extractRotation(camera.matrixWorld);

    simMat.uniforms.uPosition.value = particlePositions.read.texture;
    simMat.uniforms.uTime.value = elapsed;
    simMat.uniforms.uHZ.value = hz;
    simMat.uniforms.uFluidVelocity.value = velocity.read.texture;
    simMat.uniforms.uFluidDensity.value = fluidMaskTarget.texture;
    simMat.uniforms.uProjMatrix.value.copy(projMatrix);
    simMat.uniforms.uModelMatrix.value.copy(pointsGroup.matrixWorld);
    simMat.uniforms.uNormalMatrix.value.copy(camRotMatrix);
    blit(particlePositions.write, simMat);
    particlePositions.swap();

    particleMat.uniforms.uPosition.value = particlePositions.read.texture;
    particleMat.uniforms.uTime.value = elapsed;

    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('resize', onResize);

    velocity.dispose();
    density.dispose();
    divergence.dispose();
    curl.dispose();
    pressure.dispose();
    fluidMaskTarget.dispose();
    particlePositions.dispose();
    originTexture.dispose();
    matcapTex.dispose();
    quadGeo.dispose();
    particleGeo.dispose();

    splatMat.dispose();
    curlMat.dispose();
    vorticityMat.dispose();
    divergenceMat.dispose();
    clearMat.dispose();
    pressureMat.dispose();
    gradSubtractMat.dispose();
    advectMat.dispose();
    displayDensityMat.dispose();
    simMat.dispose();
    particleMat.dispose();

    renderer.dispose();
  };
}
