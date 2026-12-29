import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface FacetBlockMetrics {
  blockW: number;
  blockH: number;
  navH: number;
  gapH: number;
  panelW: number;
  panelH: number;
  scale: number;
  navCenterY: number;
  panelCenterY: number;
}

export interface FacetCallbacks {
  onPhaseChange?: (phase: 'landing' | 'shattered') => void;
  onHoveredActionChange?: (action: string | null) => void;
  onHomographyUpdate?: (
    navMatrix: string,
    panelMatrix: string,
    metrics: FacetBlockMetrics,
    sliverVisible: boolean,
    sliverHover: boolean
  ) => void;
  onActionTriggered?: (actionId: string) => void;
}

interface SpringState {
  val: number;
  vel: number;
}

interface ShardFlight {
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  axis: THREE.Vector3;
  rotSpeed: number;
  delay: number;
}

interface CellPiece {
  id: string;
  mesh: THREE.Mesh;
  faceMesh: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
  faceMaterial: THREE.MeshBasicMaterial;
  hoverSpring: SpringState;
  tipX: SpringState;
  tipY: SpringState;
  flight: ShardFlight;
  baseCenter: THREE.Vector2;
}

const CELL_INDICES = {
  // Edge parameters along top/bottom (normalized x,y with x right, y down)
  tAB: 0.22,
  tBC: 0.515,
  tCE: 0.84,
  bAD: 0.34,
  bDE: 0.865,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function easeInCubic(t: number): number {
  return t * t * t;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/**
 * Computes a 3D projective matrix3d CSS transform mapping
 * rectangle (0,0)-(w,h) onto 4 viewport points (tl, tr, br, bl).
 */
function computeHomographyCSS(
  w: number,
  h: number,
  dst: [THREE.Vector2, THREE.Vector2, THREE.Vector2, THREE.Vector2]
): string {
  const [p0, p1, p2, p3] = dst;
  // Solve 8x8 linear system mapping (0,0)->p0, (w,0)->p1, (w,h)->p2, (0,h)->p3
  const A: number[][] = [
    [0, 0, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 0, 0],
    [w, 0, 1, 0, 0, 0, -w * p1.x, 0],
    [0, 0, 0, w, 0, 1, -w * p1.y, 0],
    [w, h, 1, 0, 0, 0, -w * p2.x, -h * p2.x],
    [0, 0, 0, w, h, 1, -w * p2.y, -h * p2.y],
    [0, h, 1, 0, 0, 0, 0, -h * p3.x],
    [0, 0, 0, 0, h, 1, 0, -h * p3.y],
  ];
  const b = [p0.x, p0.y, p1.x, p1.y, p2.x, p2.y, p3.x, p3.y];

  // Gaussian elimination with partial pivoting
  const n = 8;
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(A[r][i]) > Math.abs(A[maxRow][i])) maxRow = r;
    }
    [A[i], A[maxRow]] = [A[maxRow], A[i]];
    [b[i], b[maxRow]] = [b[maxRow], b[i]];

    const pivot = A[i][i];
    if (Math.abs(pivot) < 1e-10) return 'matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)';
    for (let c = i; c < n; c++) A[i][c] /= pivot;
    b[i] /= pivot;

    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const factor = A[r][i];
      for (let c = i; c < n; c++) A[r][c] -= factor * A[i][c];
      b[r] -= factor * b[i];
    }
  }

  const [a0, a1, a2, b0, b1, b2, c0, c1] = b;
  // CSS matrix3d is column-major 4x4
  return `matrix3d(${a0.toFixed(6)},${b0.toFixed(6)},0,${c0.toFixed(8)},${a1.toFixed(6)},${b1.toFixed(6)},0,${c1.toFixed(8)},0,0,1,0,${a2.toFixed(3)},${b2.toFixed(3)},0,1)`;
}

/** Insets a CCW 2D polygon inward by `insetDist` using miter intersections. */
function insetPolygon(pts: THREE.Vector2[], insetDist: number): THREE.Vector2[] {
  const n = pts.length;
  const result: THREE.Vector2[] = [];
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const e1 = new THREE.Vector2().subVectors(curr, prev).normalize();
    const e2 = new THREE.Vector2().subVectors(next, curr).normalize();
    // Inward normals for CCW polygon in XY plane (-y, x)
    const n1 = new THREE.Vector2(-e1.y, e1.x);
    const n2 = new THREE.Vector2(-e2.y, e2.x);

    const p1 = curr.clone().addScaledVector(n1, insetDist);
    const p2 = curr.clone().addScaledVector(n2, insetDist);

    const det = e1.x * e2.y - e1.y * e2.x;
    if (Math.abs(det) < 1e-4) {
      result.push(p1);
    } else {
      const diff = p2.clone().sub(p1);
      const t = (diff.x * e2.y - diff.y * e2.x) / det;
      result.push(p1.clone().addScaledVector(e1, t));
    }
  }
  return result;
}

/** Builds a rounded THREE.Shape from CCW vertices. */
function buildRoundedShape(pts: THREE.Vector2[], radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const toPrev = prev.clone().sub(curr);
    const toNext = next.clone().sub(curr);
    const len1 = toPrev.length();
    const len2 = toNext.length();
    const safeR = Math.min(radius, len1 * 0.42, len2 * 0.42);

    const startPt = curr.clone().addScaledVector(toPrev.normalize(), safeR);
    const endPt = curr.clone().addScaledVector(toNext.normalize(), safeR);

    if (i === 0) {
      shape.moveTo(startPt.x, startPt.y);
    } else {
      shape.lineTo(startPt.x, startPt.y);
    }
    shape.quadraticCurveTo(curr.x, curr.y, endPt.x, endPt.y);
  }
  shape.closePath();
  return shape;
}

/** Creates printed Nav Slab canvas texture at >=1.5 DPR */
function createNavCanvasTexture(
  navW: number,
  navH: number,
  S: number,
  dprScale: number
): THREE.CanvasTexture {
  const cw = Math.max(256, Math.round(navW * dprScale));
  const ch = Math.max(64, Math.round(navH * dprScale));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dprScale, dprScale);

  // Heart emblem left
  const padX = Math.max(18, 36 * S);
  const cy = navH * 0.5;
  ctx.save();
  ctx.translate(padX, cy - 11 * Math.max(0.65, S));
  const iconScale = (24 * Math.max(0.65, S)) / 410;
  ctx.scale(iconScale, iconScale);
  ctx.translate(-50, -110);
  ctx.fillStyle = '#ffffff';
  const p1 = new Path2D(
    'M188 137 C215 134 248 136 270 158 C290 180 298 212 316 258 C333 302 353 334 385 356 C402 366 420 369 437 370 L437 372 C410 373 385 371 360 351 C336 332 322 300 307 262 C290 220 274 188 252 167 C234 151 210 142 188 137 Z'
  );
  const p2 = new Path2D(
    'M437 371 C400 361 370 347 330 345 C290 343 250 354 205 363 C150 372 90 352 72 305 C62 268 90 232 140 222 C175 216 200 228 208 247 C196 234 170 229 142 234 C102 244 79 272 82 303 C90 338 140 357 200 353 C250 346 290 336 335 338 C375 341 405 358 437 371 Z'
  );
  ctx.fill(p1);
  ctx.fill(p2);
  ctx.restore();

  // Name
  const nameSize = Math.max(12, 18 * S);
  ctx.font = `600 ${nameSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(244, 244, 248, 0.94)';
  ctx.textBaseline = 'middle';
  ctx.fillText('Shaik Maleeha Aiman', padX + 34 * Math.max(0.65, S), cy);

  // Center nav links (desktop/tablet)
  if (navW > 560) {
    const linkSize = Math.max(11, 14 * S);
    ctx.font = `500 ${linkSize}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.textAlign = 'center';
    ctx.fillText('About   ·   Skills   ·   Hackathons   ·   Projects', navW * 0.56, cy);
  }

  // Right link
  const rightSize = Math.max(11, 14 * S);
  ctx.font = `500 ${rightSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.textAlign = 'right';
  ctx.fillText('Contact', navW - padX, cy);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Creates printed Main Panel canvas texture at >=1.5 DPR */
function createPanelCanvasTexture(
  panelW: number,
  panelH: number,
  S: number,
  dprScale: number,
  hoveredBtn: string | null
): THREE.CanvasTexture {
  const cw = Math.max(512, Math.round(panelW * dprScale));
  const ch = Math.max(320, Math.round(panelH * dprScale));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dprScale, dprScale);

  const isPortrait = panelH > panelW;
  const padX = Math.max(24, 96 * S);
  const effectiveScale = isPortrait ? Math.max(0.55, S * 1.35) : Math.max(0.48, S);

  // Eyebrow at 13.5% of panel height
  const eyebrowY = panelH * 0.135;
  const eyebrowSize = Math.max(9.5, 11 * effectiveScale);
  ctx.font = `500 ${eyebrowSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.textBaseline = 'top';
  ctx.fillText('A I  /  M L   E N G I N E E R   &   R O B O T I C S', padX, eyebrowY);

  // Large Headline: min(7.8% of panelW, 20% of panelH)
  const headSize = Math.max(28, Math.min(panelW * 0.078, panelH * 0.175));
  const lineH = headSize * 0.97;
  const headY = eyebrowY + eyebrowSize + Math.max(18, 34 * effectiveScale);

  ctx.font = `500 ${headSize}px Inter, system-ui, sans-serif`;
  const grad = ctx.createLinearGradient(0, headY, 0, headY + lineH * 2);
  grad.addColorStop(0, '#dcdce0');
  grad.addColorStop(1, '#bdbdc3');
  ctx.fillStyle = grad;

  ctx.fillText('Shaik Maleeha', padX, headY);
  ctx.fillText('Aiman.', padX, headY + lineH);

  // Two-line subtitle (auto-wrapped cleanly on narrow portrait screens)
  const subSize = panelW < 500 ? 11.5 : Math.max(12, 19 * effectiveScale);
  const subY = headY + lineH * 2 + Math.max(16, 28 * effectiveScale);
  ctx.font = `400 ${subSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  const maxSubW = Math.max(180, panelW - padX * 2);
  const rawSubLines = [
    "I'm an AI/ML Engineer who turns data into working,",
    'intelligent software across Machine Learning & Deep Learning.',
  ];
  const subLines: string[] = [];
  for (const line of rawSubLines) {
    if (ctx.measureText(line).width <= maxSubW) {
      subLines.push(line);
    } else {
      const words = line.split(' ');
      let cur = '';
      for (const w of words) {
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width <= maxSubW) {
          cur = test;
        } else {
          if (cur) subLines.push(cur);
          cur = w;
        }
      }
      if (cur) subLines.push(cur);
    }
  }
  subLines.forEach((line, idx) => {
    ctx.fillText(line, padX, subY + idx * subSize * 1.45);
  });

  // Primary CTA Pill: turns green #36d67e on hover
  const btnW = Math.max(114, 134 * effectiveScale);
  const btnH = Math.max(34, 40 * effectiveScale);
  const btnR = Math.max(5, 6 * effectiveScale);
  const btnY = subY + subLines.length * subSize * 1.45 + Math.max(14, 24 * effectiveScale);
  const isBtnHover = hoveredBtn === 'view-projects';

  ctx.fillStyle = isBtnHover ? '#36d67e' : '#ececf0';
  ctx.beginPath();
  ctx.roundRect(padX, btnY, btnW, btnH, btnR);
  ctx.fill();

  const btnFontSize = Math.max(11, 13.5 * effectiveScale);
  ctx.font = `500 ${btnFontSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = '#0a0a0d';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText('View Projects', padX + btnW * 0.5, btnY + btnH * 0.52);

  // Secondary link: "Read overview →" (underlines on hover)
  const linkX = padX + btnW + Math.max(18, 28 * effectiveScale);
  const linkY = btnY + btnH * 0.52;
  const isReadHover = hoveredBtn === 'read-overview';
  ctx.textAlign = 'left';
  ctx.font = `500 ${btnFontSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = isReadHover ? '#ffffff' : 'rgba(255, 255, 255, 0.84)';
  const linkText = 'Read overview →';
  ctx.fillText(linkText, linkX, linkY);
  if (isReadHover) {
    const m = ctx.measureText(linkText);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(linkX, linkY + btnFontSize * 0.6);
    ctx.lineTo(linkX + m.width, linkY + btnFontSize * 0.6);
    ctx.stroke();
  }

  // Bottom-left and bottom-right captions at 34% white
  const footY = panelH - Math.max(22, 34 * effectiveScale);
  const footSize = Math.max(9.5, 11 * effectiveScale);
  ctx.font = `400 ${footSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'left';
  ctx.fillText('© Shaik Maleeha Aiman', padX, footY);

  ctx.textAlign = 'right';
  ctx.fillText('AI · Machine Learning · Robotics', panelW - padX, footY);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Creates the back sliver "← Back" canvas texture */
function createSliverCanvasTexture(
  w: number,
  h: number,
  hovered: boolean,
  dprScale: number
): THREE.CanvasTexture {
  const cw = Math.max(180, Math.round(w * dprScale));
  const ch = Math.max(90, Math.round(h * dprScale));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dprScale, dprScale);

  const fontSize = clamp(window.innerWidth * 0.0085, 12, 18);
  ctx.font = `500 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.fillStyle = hovered ? '#b9abff' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('← Back', w * 0.5, h * 0.55);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export interface FacetHeroController {
  shatter: () => void;
  reassemble: () => void;
  setHoveredAction: (action: string | null) => void;
  setSliverHover: (hover: boolean) => void;
  setPaused: (paused: boolean) => void;
  destroy: () => void;
}

export function initFacetGlassHero(
  canvas: HTMLCanvasElement,
  callbacks: FacetCallbacks
): FacetHeroController {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x050507, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050507);

  // Environment: PMREM RoomEnvironment
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  roomEnv.dispose();
  pmrem.dispose();

  // Soft white-blue key light from top-left + subtle fill
  const keyLight = new THREE.DirectionalLight(0xe4f0ff, 1.35);
  keyLight.position.set(-700, 900, 1100);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xb9abff, 0.55);
  rimLight.position.set(800, -500, 600);
  scene.add(rimLight);

  const FOV = 30;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 10000);

  // Shared pointer state
  let pointerXNorm = 0; // -1..1 across window
  let pointerYNorm = 0; // -1..1 across window
  let pointerInWindow = false;
  let pointerGlowAlpha = 0;
  const pointerWorld = new THREE.Vector3(0, 0, 0);
  let lastPanelNormX = 0.5;
  let lastPanelNormY = 0.5;
  let pointerInsidePanel = false;
  let hoveredAction: string | null = null;
  let sliverHover = false;
  let isPaused = false;

  // Global block tilt (smoothed 0.3s exponential)
  let blockRotY = -0.02;
  let blockRotX = 0.014;

  // Animation phase: 'entering' -> 'idle' -> 'shattering' -> 'shattered' -> 'reassembling'
  type AnimPhase = 'entering' | 'idle' | 'shattering' | 'shattered' | 'reassembling';
  let phase: AnimPhase = 'entering';
  let phaseTime = 0;
  const SHATTER_DUR = 0.72;

  const blockGroup = new THREE.Group();
  scene.add(blockGroup);

  const navGroup = new THREE.Group();
  const panelGroup = new THREE.Group();
  blockGroup.add(navGroup);
  blockGroup.add(panelGroup);

  // Shared custom shader glow uniforms updated every frame
  const glowUniforms = {
    uPointerWorld: { value: new THREE.Vector3(0, 0, 0) },
    uGlowAlpha: { value: 0 },
    uGlowRadius: { value: 300 },
  };

  function createSmokedGlassMaterial(enableCursorGlow: boolean, baseIridescence = 0.55) {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x17171b),
      roughness: 0.36,
      metalness: 0.05,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12,
      specularIntensity: 0.7,
      iridescence: baseIridescence,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [250, 650],
      envMapIntensity: 0.42,
    });

    if (enableCursorGlow) {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uPointerWorld = glowUniforms.uPointerWorld;
        shader.uniforms.uGlowAlpha = glowUniforms.uGlowAlpha;
        shader.uniforms.uGlowRadius = glowUniforms.uGlowRadius;

        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
             varying vec3 vFacetWorldPos;`
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             vFacetWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
          );

        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
             varying vec3 vFacetWorldPos;
             uniform vec3 uPointerWorld;
             uniform float uGlowAlpha;
             uniform float uGlowRadius;`
          )
          .replace(
            '#include <dithering_fragment>',
            `float dCursor = length(vFacetWorldPos.xy - uPointerWorld.xy);
             float glowTerm = exp(-1.6 * pow(dCursor / max(uGlowRadius, 1.0), 2.0));
             gl_FragColor.rgb += vec3(0.42, 0.37, 0.62) * 0.16 * glowTerm * uGlowAlpha;
             #include <dithering_fragment>`
          );
      };
    }

    return mat;
  }

  let metrics: FacetBlockMetrics = {
    blockW: 1200,
    blockH: 740,
    navH: 80,
    gapH: 14,
    panelW: 1200,
    panelH: 646,
    scale: 1200 / 1730,
    navCenterY: 330,
    panelCenterY: -47,
  };

  let navTexture: THREE.CanvasTexture | null = null;
  let panelTexture: THREE.CanvasTexture | null = null;
  let sliverTexture: THREE.CanvasTexture | null = null;

  let navPiece: CellPiece | null = null;
  const panelPieces: CellPiece[] = [];
  let sliverPiece: {
    group: THREE.Group;
    mesh: THREE.Mesh;
    faceMesh: THREE.Mesh;
    mat: THREE.MeshPhysicalMaterial;
    faceMat: THREE.MeshBasicMaterial;
    growProgress: number;
    tipX: SpringState;
    tipY: SpringState;
  } | null = null;

  function makeFlight(idx: number, S: number, isNav: boolean): ShardFlight {
    const dirAngles = [2.4, 1.1, 0.5, -1.9, -0.7];
    const angle = isNav ? 1.57 : dirAngles[idx % dirAngles.length];
    const speed = (isNav ? 340 : 280 + (idx % 3) * 75) * Math.max(0.65, S);
    const axis = new THREE.Vector3(
      (idx % 2 === 0 ? 1 : -1) * (0.5 + idx * 0.13),
      (idx % 3 === 0 ? -1 : 1) * 0.6,
      0.45
    ).normalize();
    return {
      vx: Math.cos(angle) * speed * (isNav ? 0.25 : 1),
      vy: isNav ? 340 * Math.max(0.65, S) : Math.sin(angle) * speed,
      vz: (420 + ((idx * 97) % 380)) * Math.max(0.65, S),
      gravity: 980 * Math.max(0.65, S),
      axis,
      rotSpeed: 2.0 + ((idx * 0.41) % 1.6),
      delay: isNav ? 0 : (idx + 1) * 0.03,
    };
  }

  function computeMetrics(): FacetBlockMetrics {
    const W = Math.max(320, window.innerWidth);
    const H = Math.max(480, window.innerHeight);
    const isPhone = W < 640;
    const sideMargin = isPhone ? 16 : W * 0.055;
    const topMargin = isPhone ? 16 : H * 0.085;
    const blockW = W - sideMargin * 2;
    const blockH = H - topMargin * 2;
    const navH = blockH * 0.108;
    const gapH = 14;
    const panelW = blockW;
    const panelH = blockH - navH - gapH;
    const scale = blockW / 1730;
    const navCenterY = blockH / 2 - navH / 2;
    const panelCenterY = -blockH / 2 + panelH / 2;

    return {
      blockW,
      blockH,
      navH,
      gapH,
      panelW,
      panelH,
      scale,
      navCenterY,
      panelCenterY,
    };
  }

  /** Evaluates the 5 cut cells in normalized coords with sine drift & cursor push */
  function evaluateCells(tSec: number): THREE.Vector2[][] {
    const isPortrait = metrics.panelH > metrics.panelW;

    const drift = (amp: number, period: number, phaseOffset: number) =>
      Math.sin((tSec * Math.PI * 2) / period + phaseOffset) * amp;

    // 3 top edges + 2 bottom edges (x drifts +/- 0.03)
    const pts: Record<string, THREE.Vector2> = {
      TL: new THREE.Vector2(0, 0),
      TR: new THREE.Vector2(1, 0),
      BL: new THREE.Vector2(0, 1),
      BR: new THREE.Vector2(1, 1),
      tAB: new THREE.Vector2(CELL_INDICES.tAB + drift(0.03, 13.5, 0.3), 0),
      tBC: new THREE.Vector2(CELL_INDICES.tBC + drift(0.03, 16.2, 1.9), 0),
      tCE: new THREE.Vector2(CELL_INDICES.tCE + drift(0.03, 11.8, 3.1), 0),
      bAD: new THREE.Vector2(CELL_INDICES.bAD + drift(0.03, 14.7, 2.4), 1),
      bDE: new THREE.Vector2(CELL_INDICES.bDE + drift(0.03, 18.1, 0.8), 1),
      J0: new THREE.Vector2(0.385 + drift(0.03, 12.4, 0.7), 0.72 + drift(0.05, 15.6, 1.2)),
      J1: new THREE.Vector2(0.48 + drift(0.03, 17.3, 2.1), 0.62 + drift(0.05, 12.9, 3.9)),
      J2: new THREE.Vector2(0.716 + drift(0.03, 15.1, 4.2), 0.49 + drift(0.05, 19.0, 0.5)),
    };

    // Transpose pattern on portrait screens so hero cell A sits cleanly on top
    if (isPortrait) {
      Object.values(pts).forEach((v) => {
        const ox = v.x;
        v.x = v.y;
        v.y = ox;
      });
    }

    // Cursor push: push interior/movable vertices away from pointer within 0.6
    if (pointerInsidePanel) {
      const movable = isPortrait
        ? ['tAB', 'tBC', 'tCE', 'bAD', 'bDE', 'J0', 'J1', 'J2']
        : ['tAB', 'tBC', 'tCE', 'bAD', 'bDE', 'J0', 'J1', 'J2'];
      for (const k of movable) {
        const p = pts[k];
        const dx = p.x - lastPanelNormX;
        const dy = p.y - lastPanelNormY;
        const dist = Math.hypot(dx, dy);
        if (dist > 1e-4 && dist < 0.6) {
          const factor = Math.pow(1 - dist / 0.6, 2) * 0.05;
          const isTopBottom = k.startsWith('t') || k.startsWith('b');
          if (isPortrait) {
            if (isTopBottom) {
              p.y = clamp(p.y + (dy / dist) * factor, 0.08, 0.92);
            } else {
              p.x = clamp(p.x + (dx / dist) * factor, 0.08, 0.92);
              p.y = clamp(p.y + (dy / dist) * factor, 0.08, 0.92);
            }
          } else {
            if (isTopBottom) {
              p.x = clamp(p.x + (dx / dist) * factor, 0.08, 0.92);
            } else {
              p.x = clamp(p.x + (dx / dist) * factor, 0.08, 0.92);
              p.y = clamp(p.y + (dy / dist) * factor, 0.08, 0.92);
            }
          }
        }
      }
    }

    // Polygons ordered CCW in world XY (note y flips in world space)
    const A = [pts.TL, pts.BL, pts.bAD, pts.J0, pts.tAB];
    const B = [pts.tAB, pts.J0, pts.J1, pts.tBC];
    const C = [pts.tBC, pts.J1, pts.J2, pts.tCE];
    const D = [pts.J0, pts.bAD, pts.bDE, pts.J2, pts.J1];
    const E = [pts.tCE, pts.J2, pts.bDE, pts.BR, pts.TR];

    const cells = [A, B, C, D, E];
    return cells.map((poly) =>
      poly.map((nPt) =>
        new THREE.Vector2(
          (nPt.x - 0.5) * metrics.panelW,
          (0.5 - nPt.y) * metrics.panelH
        )
      )
    );
  }

  /** Ensures polygon points are CCW in XY plane */
  function ensureCCW(pts: THREE.Vector2[]): THREE.Vector2[] {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      area += a.x * b.y - b.x * a.y;
    }
    return area < 0 ? [...pts].reverse() : pts;
  }

  function buildShardGeometries(
    polyWorld: THREE.Vector2[],
    totalW: number,
    totalH: number,
    S: number
  ): { extrudeGeo: THREE.ExtrudeGeometry; faceGeo: THREE.ShapeGeometry; center: THREE.Vector2 } {
    const ccw = ensureCCW(polyWorld);
    const halfGap = 7 * S;
    const inset = insetPolygon(ccw, halfGap);
    const cornerRadius = 20 * S;
    const shape = buildRoundedShape(inset, cornerRadius);

    const depth = 13 * S;
    const bevel = 2.6 * S;

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
    });
    extrudeGeo.translate(0, 0, -depth * 0.5);

    const faceGeo = new THREE.ShapeGeometry(shape, 10);
    // Map face UVs directly to un-shifted full panel space
    const pos = faceGeo.attributes.position as THREE.BufferAttribute;
    const uv = faceGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      uv.setXY(i, x / totalW + 0.5, y / totalH + 0.5);
    }
    uv.needsUpdate = true;
    faceGeo.translate(0, 0, depth * 0.5 + bevel + 0.25 * S);

    const center = new THREE.Vector2();
    for (const v of inset) center.add(v);
    center.divideScalar(inset.length);

    return { extrudeGeo, faceGeo, center };
  }

  function createOrRebuildSceneGeometry(rebuildTextures: boolean) {
    metrics = computeMetrics();
    const S = metrics.scale;
    glowUniforms.uGlowRadius.value = 300 * S;

    const texDpr = Math.max(1.5, dpr);

    if (rebuildTextures || !navTexture) {
      navTexture?.dispose();
      navTexture = createNavCanvasTexture(metrics.navH > 0 ? metrics.blockW : 800, metrics.navH, S, texDpr);
    }
    if (rebuildTextures || !panelTexture) {
      panelTexture?.dispose();
      panelTexture = createPanelCanvasTexture(
        metrics.panelW,
        metrics.panelH,
        S,
        texDpr,
        hoveredAction
      );
    }

    // Build / rebuild Nav Slab
    const hw = metrics.blockW * 0.5;
    const hhNav = metrics.navH * 0.5;
    const navPoly = [
      new THREE.Vector2(-hw, hhNav),
      new THREE.Vector2(-hw, -hhNav),
      new THREE.Vector2(hw, -hhNav),
      new THREE.Vector2(hw, hhNav),
    ];
    const navGeos = buildShardGeometries(navPoly, metrics.blockW, metrics.navH, S);

    if (!navPiece) {
      const navMat = createSmokedGlassMaterial(true, 0.55);
      const faceMat = new THREE.MeshBasicMaterial({
        map: navTexture,
        transparent: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(navGeos.extrudeGeo, navMat);
      const faceMesh = new THREE.Mesh(navGeos.faceGeo, faceMat);
      mesh.add(faceMesh);
      mesh.position.set(0, metrics.navCenterY, 0);
      navGroup.add(mesh);

      navPiece = {
        id: 'nav',
        mesh,
        faceMesh,
        material: navMat,
        faceMaterial: faceMat,
        hoverSpring: { val: 0, vel: 0 },
        tipX: { val: 0, vel: 0 },
        tipY: { val: 0, vel: 0 },
        flight: makeFlight(0, S, true),
        baseCenter: new THREE.Vector2(0, metrics.navCenterY),
      };
    } else {
      navPiece.mesh.geometry.dispose();
      navPiece.faceMesh.geometry.dispose();
      navPiece.mesh.geometry = navGeos.extrudeGeo;
      navPiece.faceMesh.geometry = navGeos.faceGeo;
      navPiece.faceMaterial.map = navTexture;
      navPiece.faceMaterial.needsUpdate = true;
      navPiece.baseCenter.set(0, metrics.navCenterY);
      if (phase === 'idle') {
        navPiece.mesh.position.set(0, metrics.navCenterY, 0);
      }
    }

    // Build / rebuild 5 Panel Shards
    const cellPolys = evaluateCells(performance.now() * 0.001);
    const ids = ['cell-A', 'cell-B', 'cell-C', 'cell-D', 'cell-E'];

    for (let i = 0; i < 5; i++) {
      const geos = buildShardGeometries(cellPolys[i], metrics.panelW, metrics.panelH, S);
      const existing = panelPieces[i];
      if (!existing) {
        const glassMat = createSmokedGlassMaterial(true, 0.55);
        const faceMat = new THREE.MeshBasicMaterial({
          map: panelTexture,
          transparent: true,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geos.extrudeGeo, glassMat);
        const faceMesh = new THREE.Mesh(geos.faceGeo, faceMat);
        mesh.add(faceMesh);
        mesh.position.set(0, metrics.panelCenterY, 0);
        panelGroup.add(mesh);

        panelPieces.push({
          id: ids[i],
          mesh,
          faceMesh,
          material: glassMat,
          faceMaterial: faceMat,
          hoverSpring: { val: 0, vel: 0 },
          tipX: { val: 0, vel: 0 },
          tipY: { val: 0, vel: 0 },
          flight: makeFlight(i, S, false),
          baseCenter: geos.center.clone(),
        });
      } else {
        existing.mesh.geometry.dispose();
        existing.faceMesh.geometry.dispose();
        existing.mesh.geometry = geos.extrudeGeo;
        existing.faceMesh.geometry = geos.faceGeo;
        existing.faceMaterial.map = panelTexture;
        existing.faceMaterial.needsUpdate = true;
        existing.baseCenter.copy(geos.center);
        if (phase === 'idle') {
          existing.mesh.position.set(0, metrics.panelCenterY, 0);
        }
      }
    }

    // Build / rebuild Back Sliver Shard
    const W = window.innerWidth;
    const H = window.innerHeight;
    const k = W / 1918;
    const sliverPtsFrac = [
      new THREE.Vector2(0.147 * W - W / 2, H / 2 - 0.243 * H),
      new THREE.Vector2(0.151 * W - W / 2, H / 2 - 0.258 * H),
      new THREE.Vector2(0.287 * W - W / 2, H / 2 - 0.277 * H),
      new THREE.Vector2(0.252 * W - W / 2, H / 2 - 0.169 * H),
    ];
    const sliverCenter = new THREE.Vector2(
      (0.219 - 0.5) * W,
      (0.5 - 0.238) * H
    );
    const localSliverPts = ensureCCW(
      sliverPtsFrac.map((p) => p.clone().sub(sliverCenter))
    );
    const sliverShape = buildRoundedShape(localSliverPts, Math.max(8, 18 * k));
    const sDepth = Math.max(6, 11 * k);
    const sBevel = Math.max(1.5, 2.2 * k);

    const sliverExtrude = new THREE.ExtrudeGeometry(sliverShape, {
      depth: sDepth,
      bevelEnabled: true,
      bevelThickness: sBevel,
      bevelSize: sBevel,
      bevelSegments: 3,
    });
    sliverExtrude.translate(0, 0, -sDepth * 0.5);

    const minX = Math.min(...localSliverPts.map((p) => p.x));
    const maxX = Math.max(...localSliverPts.map((p) => p.x));
    const minY = Math.min(...localSliverPts.map((p) => p.y));
    const maxY = Math.max(...localSliverPts.map((p) => p.y));
    const sw = Math.max(1, maxX - minX);
    const sh = Math.max(1, maxY - minY);

    sliverTexture?.dispose();
    sliverTexture = createSliverCanvasTexture(sw, sh, sliverHover, texDpr);

    const sliverFaceGeo = new THREE.ShapeGeometry(sliverShape, 8);
    const sPos = sliverFaceGeo.attributes.position as THREE.BufferAttribute;
    const sUv = sliverFaceGeo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < sPos.count; i++) {
      sUv.setXY(
        i,
        (sPos.getX(i) - minX) / sw,
        (sPos.getY(i) - minY) / sh
      );
    }
    sUv.needsUpdate = true;
    sliverFaceGeo.translate(0, 0, sDepth * 0.5 + sBevel + 0.3);

    if (!sliverPiece) {
      const sGroup = new THREE.Group();
      sGroup.position.set(sliverCenter.x, sliverCenter.y, 40);
      sGroup.rotation.set(0.08, -0.16, 0);
      sGroup.scale.set(0.001, 0.001, 0.001);
      sGroup.visible = false;
      scene.add(sGroup);

      const sMat = createSmokedGlassMaterial(false, 0.35);
      const sFaceMat = new THREE.MeshBasicMaterial({
        map: sliverTexture,
        transparent: true,
        depthWrite: false,
      });
      const sMesh = new THREE.Mesh(sliverExtrude, sMat);
      const sFaceMesh = new THREE.Mesh(sliverFaceGeo, sFaceMat);
      sMesh.add(sFaceMesh);
      sGroup.add(sMesh);

      sliverPiece = {
        group: sGroup,
        mesh: sMesh,
        faceMesh: sFaceMesh,
        mat: sMat,
        faceMat: sFaceMat,
        growProgress: 0,
        tipX: { val: 0, vel: 0 },
        tipY: { val: 0, vel: 0 },
      };
    } else {
      sliverPiece.group.position.set(sliverCenter.x, sliverCenter.y, 40);
      sliverPiece.mesh.geometry.dispose();
      sliverPiece.faceMesh.geometry.dispose();
      sliverPiece.mesh.geometry = sliverExtrude;
      sliverPiece.faceMesh.geometry = sliverFaceGeo;
      sliverPiece.faceMat.map = sliverTexture;
      sliverPiece.faceMat.needsUpdate = true;
    }
  }

  function resize() {
    const W = Math.max(320, window.innerWidth);
    const H = Math.max(480, window.innerHeight);
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(nextDpr);
    renderer.setSize(W, H, false);

    camera.aspect = W / H;
    const fovRad = THREE.MathUtils.degToRad(FOV);
    camera.position.set(0, 0, (H * 0.5) / Math.tan(fovRad * 0.5));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    createOrRebuildSceneGeometry(true);
  }

  resize();

  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  const tmpVec3 = new THREE.Vector3();

  function stepSpring(s: SpringState, target: number, k: number, c: number, dt: number) {
    const force = (target - s.val) * k - s.vel * c;
    s.vel += force * dt;
    s.val += s.vel * dt;
  }

  function updatePanelTexture() {
    const texDpr = Math.max(1.5, dpr);
    const next = createPanelCanvasTexture(
      metrics.panelW,
      metrics.panelH,
      metrics.scale,
      texDpr,
      hoveredAction
    );
    panelTexture?.dispose();
    panelTexture = next;
    for (const p of panelPieces) {
      p.faceMaterial.map = next;
      p.faceMaterial.needsUpdate = true;
    }
  }

  function updateSliverTexture() {
    if (!sliverPiece) return;
    const texDpr = Math.max(1.5, dpr);
    const W = window.innerWidth;
    const H = window.innerHeight;
    const k = W / 1918;
    const minX = 0.147 * W;
    const maxX = 0.287 * W;
    const minY = 0.169 * H;
    const maxY = 0.277 * H;
    const sw = Math.max(120, maxX - minX);
    const sh = Math.max(60, maxY - minY);
    const next = createSliverCanvasTexture(sw * (1 + k * 0), sh, sliverHover, texDpr);
    sliverTexture?.dispose();
    sliverTexture = next;
    sliverPiece.faceMat.map = next;
    sliverPiece.faceMat.needsUpdate = true;
  }

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      return;
    }

    pointerInWindow = true;
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);

    pointerXNorm = (lx / w) * 2 - 1;
    pointerYNorm = (ly / h) * 2 - 1;
    pointerNDC.set(pointerXNorm, -pointerYNorm);

    // Map to panel-normalized coords (0..1, 0..1)
    const blockLeft = (w - metrics.blockW) * 0.5;
    const panelTop = (h - metrics.blockH) * 0.5 + metrics.navH + metrics.gapH;
    const pnx = (lx - blockLeft) / metrics.panelW;
    const pny = (ly - panelTop) / metrics.panelH;
    if (pnx >= 0 && pnx <= 1 && pny >= 0 && pny <= 1) {
      lastPanelNormX = pnx;
      lastPanelNormY = pny;
      pointerInsidePanel = true;
    } else {
      pointerInsidePanel = false;
    }
  };

  const onPointerLeave = () => {
    pointerInWindow = false;
    pointerInsidePanel = false;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  window.addEventListener('resize', resize, { passive: true });

  // Reusable projection helper for DOM homography
  const projectCorner = (lx: number, ly: number, lz: number, matWorld: THREE.Matrix4): THREE.Vector2 => {
    tmpVec3.set(lx, ly, lz).applyMatrix4(matWorld).project(camera);
    return new THREE.Vector2(
      (tmpVec3.x * 0.5 + 0.5) * window.innerWidth,
      (-tmpVec3.y * 0.5 + 0.5) * window.innerHeight
    );
  };

  let lastTime = performance.now();
  let lastRebuildTime = 0;
  let rafId = 0;

  const animate = (now: number) => {
    rafId = requestAnimationFrame(animate);
    if (isPaused) {
      lastTime = now;
      return;
    }

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const S = metrics.scale;

    // Smooth global tilt: rotateY = x*7deg - 1.2deg, rotateX = -y*5.5deg + 0.8deg (0.3s exponential)
    const targetRotY = pointerInWindow
      ? THREE.MathUtils.degToRad(pointerXNorm * 7 - 1.2)
      : THREE.MathUtils.degToRad(-1.2);
    const targetRotX = pointerInWindow
      ? THREE.MathUtils.degToRad(-pointerYNorm * 5.5 + 0.8)
      : THREE.MathUtils.degToRad(0.8);
    const tiltAlpha = 1 - Math.exp(-dt / 0.3);
    blockRotY += (targetRotY - blockRotY) * tiltAlpha;
    blockRotX += (targetRotX - blockRotX) * tiltAlpha;
    blockGroup.rotation.set(blockRotX, blockRotY, 0);

    // Cursor lavender glow fade
    const glowTarget = pointerInWindow && (phase === 'idle' || phase === 'entering') ? 1 : 0;
    pointerGlowAlpha += (glowTarget - pointerGlowAlpha) * clamp(dt * 8, 0, 1);
    glowUniforms.uGlowAlpha.value = pointerGlowAlpha;

    // Raycast against shards
    raycaster.setFromCamera(pointerNDC, camera);
    const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    if (raycaster.ray.intersectPlane(planeZ, tmpVec3)) {
      pointerWorld.copy(tmpVec3);
      glowUniforms.uPointerWorld.value.copy(pointerWorld);
    }

    const allPieces: CellPiece[] = navPiece ? [navPiece, ...panelPieces] : [...panelPieces];
    let hitId: string | null = null;
    let hitPointWorld = new THREE.Vector3();

    if (pointerInWindow && (phase === 'idle' || phase === 'entering')) {
      const hits = raycaster.intersectObjects(
        allPieces.map((p) => p.mesh),
        false
      );
      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        const found = allPieces.find((p) => p.mesh === hitMesh);
        if (found) {
          hitId = found.id;
          hitPointWorld.copy(hits[0].point);
        }
      }
    }

    // Live ~45 Hz cut rebuild during idle/entering
    if ((phase === 'idle' || phase === 'entering') && now - lastRebuildTime >= 1000 / 45) {
      lastRebuildTime = now;
      const cellPolys = evaluateCells(now * 0.001);
      for (let i = 0; i < panelPieces.length; i++) {
        const piece = panelPieces[i];
        const geos = buildShardGeometries(cellPolys[i], metrics.panelW, metrics.panelH, S);
        piece.mesh.geometry.dispose();
        piece.faceMesh.geometry.dispose();
        piece.mesh.geometry = geos.extrudeGeo;
        piece.faceMesh.geometry = geos.faceGeo;
        piece.baseCenter.copy(geos.center);
      }
    }

    // Phase timing (entering / shattering / reassembling)
    phaseTime += dt;
    if (phase === 'entering' && phaseTime >= SHATTER_DUR + 0.18) {
      phase = 'idle';
    } else if (phase === 'shattering' && phaseTime >= SHATTER_DUR + 0.18) {
      phase = 'shattered';
    } else if (phase === 'reassembling' && phaseTime >= SHATTER_DUR + 0.18) {
      phase = 'idle';
    }

    // Apply flight / hover springs to all 6 pieces (nav + 5 panel shards)
    allPieces.forEach((piece) => {
      const isNav = piece.id === 'nav';
      const baseY = isNav ? metrics.navCenterY : metrics.panelCenterY;
      const isHov = hitId === piece.id;

      // Hover lift & tip springs (k = 170, c = 19)
      stepSpring(piece.hoverSpring, isHov ? 1 : 0, 170, 19, dt);

      let targetTipX = 0;
      let targetTipY = 0;
      if (isHov) {
        const localHit = blockGroup.worldToLocal(hitPointWorld.clone());
        const relX = clamp((localHit.x - piece.baseCenter.x) / Math.max(120, metrics.panelW * 0.25), -1, 1);
        const relY = clamp((localHit.y - (baseY + piece.baseCenter.y)) / Math.max(80, metrics.panelH * 0.25), -1, 1);
        // Nearest edge dips away
        targetTipY = -relX * 0.22;
        targetTipX = relY * 0.22;
      }
      stepSpring(piece.tipX, targetTipX, 170, 19, dt);
      stepSpring(piece.tipY, targetTipY, 170, 19, dt);

      // Material iridescence 0.55 -> 1.0 & envMapIntensity 0.42 -> 0.80
      piece.material.iridescence = 0.55 + piece.hoverSpring.val * 0.45;
      piece.material.envMapIntensity = 0.42 + piece.hoverSpring.val * 0.38;

      const liftZ = piece.hoverSpring.val * (isNav ? 32 * S : 50 * S);

      if (phase === 'idle') {
        piece.mesh.visible = true;
        piece.mesh.position.set(0, baseY, liftZ);
        piece.mesh.rotation.set(piece.tipX.val, piece.tipY.val, 0);
      } else if (phase === 'shattered') {
        piece.mesh.visible = false;
      } else {
        piece.mesh.visible = true;
        const fl = piece.flight;
        const localT = clamp((phaseTime - fl.delay) / SHATTER_DUR, 0, 1);

        let flightFrac = 0;
        if (phase === 'shattering') {
          flightFrac = easeInCubic(localT);
        } else {
          // 'entering' and 'reassembling' fly in from flight positions with easeOutBack
          flightFrac = 1 - easeOutBack(localT);
        }

        const px = fl.vx * flightFrac;
        const py = baseY + fl.vy * flightFrac - 0.5 * fl.gravity * flightFrac * flightFrac;
        const pz = liftZ + fl.vz * flightFrac;
        piece.mesh.position.set(px, py, pz);

        const q = new THREE.Quaternion().setFromAxisAngle(fl.axis, fl.rotSpeed * flightFrac);
        const eul = new THREE.Euler().setFromQuaternion(q);
        piece.mesh.rotation.set(eul.x + piece.tipX.val, eul.y + piece.tipY.val, eul.z);
      }
    });

    // Update "← Back" Sliver visibility, 1Hz wobble, and hover tip
    if (sliverPiece) {
      const wantSliver = phase === 'shattering' || phase === 'shattered';
      const targetGrow = wantSliver && phaseTime >= 0.3 ? 1 : 0;
      sliverPiece.growProgress += (targetGrow - sliverPiece.growProgress) * clamp(dt * 9, 0, 1);

      if (sliverPiece.growProgress > 0.01) {
        sliverPiece.group.visible = true;
        const s = easeOutBack(clamp(sliverPiece.growProgress, 0, 1));
        sliverPiece.group.scale.set(s, s, s);

        const tSec = now * 0.001;
        const wobbleX = Math.sin(tSec * Math.PI * 2 * 0.95) * 0.032;
        const wobbleY = Math.cos(tSec * Math.PI * 2 * 0.8) * 0.036;

        stepSpring(sliverPiece.tipX, sliverHover ? -pointerYNorm * 0.14 : 0, 170, 19, dt);
        stepSpring(sliverPiece.tipY, sliverHover ? pointerXNorm * 0.14 : 0, 170, 19, dt);

        sliverPiece.group.rotation.set(
          0.08 + wobbleX + sliverPiece.tipX.val,
          -0.16 + wobbleY + sliverPiece.tipY.val,
          0
        );
      } else {
        sliverPiece.group.visible = false;
      }
    }

    blockGroup.updateMatrixWorld(true);
    camera.updateMatrixWorld();

    // Update projected 4-corner DOM homographies for Nav & Panel
    if (callbacks.onHomographyUpdate) {
      const zFront = (6.5 + 2.6 + 0.25) * S;
      const nhw = metrics.blockW * 0.5;
      const nhh = metrics.navH * 0.5;
      const navMat = navPiece ? navPiece.mesh.matrixWorld : blockGroup.matrixWorld;
      const navCorners: [THREE.Vector2, THREE.Vector2, THREE.Vector2, THREE.Vector2] = [
        projectCorner(-nhw, nhh, zFront, navMat),
        projectCorner(nhw, nhh, zFront, navMat),
        projectCorner(nhw, -nhh, zFront, navMat),
        projectCorner(-nhw, -nhh, zFront, navMat),
      ];

      const phw = metrics.panelW * 0.5;
      const phh = metrics.panelH * 0.5;
      const panelWorldMat = new THREE.Matrix4().multiplyMatrices(
        blockGroup.matrixWorld,
        new THREE.Matrix4().makeTranslation(0, metrics.panelCenterY, 0)
      );
      const panelCorners: [THREE.Vector2, THREE.Vector2, THREE.Vector2, THREE.Vector2] = [
        projectCorner(-phw, phh, zFront, panelWorldMat),
        projectCorner(phw, phh, zFront, panelWorldMat),
        projectCorner(phw, -phh, zFront, panelWorldMat),
        projectCorner(-phw, -phh, zFront, panelWorldMat),
      ];

      callbacks.onHomographyUpdate(
        computeHomographyCSS(metrics.blockW, metrics.navH, navCorners),
        computeHomographyCSS(metrics.panelW, metrics.panelH, panelCorners),
        metrics,
        Boolean(sliverPiece?.group.visible),
        sliverHover
      );
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return {
    shatter() {
      if (phase === 'shattering' || phase === 'shattered') return;
      phase = 'shattering';
      phaseTime = 0;
      callbacks.onPhaseChange?.('shattered');
    },
    reassemble() {
      if (phase === 'reassembling' || phase === 'idle') return;
      phase = 'reassembling';
      phaseTime = 0;
      callbacks.onPhaseChange?.('landing');
    },
    setHoveredAction(action: string | null) {
      if (hoveredAction === action) return;
      hoveredAction = action;
      callbacks.onHoveredActionChange?.(action);
      updatePanelTexture();
    },
    setSliverHover(hover: boolean) {
      if (sliverHover === hover) return;
      sliverHover = hover;
      updateSliverTexture();
    },
    setPaused(paused: boolean) {
      isPaused = paused;
      if (!paused) lastTime = performance.now();
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', resize);

      navTexture?.dispose();
      panelTexture?.dispose();
      sliverTexture?.dispose();
      envTarget.dispose();

      if (navPiece) {
        navPiece.mesh.geometry.dispose();
        navPiece.faceMesh.geometry.dispose();
        navPiece.material.dispose();
        navPiece.faceMaterial.dispose();
      }
      for (const p of panelPieces) {
        p.mesh.geometry.dispose();
        p.faceMesh.geometry.dispose();
        p.material.dispose();
        p.faceMaterial.dispose();
      }
      if (sliverPiece) {
        sliverPiece.mesh.geometry.dispose();
        sliverPiece.faceMesh.geometry.dispose();
        sliverPiece.mat.dispose();
        sliverPiece.faceMat.dispose();
      }
      keyLight.dispose();
      rimLight.dispose();
      renderer.dispose();
    },
  };
}
