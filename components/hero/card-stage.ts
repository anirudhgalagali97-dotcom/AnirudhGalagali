import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { CardArt } from "./card-textures";

const ASPECT = 55 / 91;
const DEPTH = 0.016; // a thick, premium card
const RADIUS = 3.5 / 91;
const FOV = 28;
const CAM_Z = 12;
export const SKY_TOP = 78; // camera altitude where the film opens

/** Everything the GSAP timelines drive. Plain numbers only. */
export type StageState = {
  // card
  toSlot: number; // 0 = centre of frame, 1 = resting in its DOM slot
  cardRelY: number; // card height relative to the camera (world units)
  cardZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  holo: number;
  flash: number; // foil sweep progress (auto-advances once > 0)
  // camera
  camY: number; // altitude
  lookY: number; // where it looks, relative to its altitude
  camZ: number;
  roll: number;
  shake: number;
  fovKick: number;
  // world
  day: number; // 0 night → 1 day
  bg: number; // opacity of the 3D sky (fades out to hand over to the page sky)
  clouds: number;
  speed: number; // speed streaks
  puff: number; // landing blast pushes clouds outward
  ring: number; // shockwave progress (0 … 1)
  flare: number;
  particles: number;
  halo: number;
  scroll: number;
};

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Holographic foil: pastel band differenced against the card's own Voronoi shard
// texture, pooled under the pointer, plus a light sweep on flips and on landing.
const foilFrag = /* glsl */ `
  uniform sampler2D uShards;
  uniform vec2 uPointer;
  uniform vec2 uView;
  uniform float uHolo;
  uniform float uFlash;
  uniform float uTime;
  varying vec2 vUv;
  vec3 pastel(float h) {
    vec3 c = 0.5 + 0.5 * cos(6.28318 * (h + vec3(0.0, 0.33, 0.67)));
    return mix(c, vec3(1.0), 0.38);
  }
  void main() {
    vec2 uv = vUv;
    float cell = texture2D(uShards, uv).r;
    float h = dot(uv, vec2(0.9, 0.55)) * 1.6 + uView.x * 1.1 + uView.y * 0.8 + uPointer.x * 0.5 + uTime * 0.02;
    vec3 diff = abs(pastel(h) - vec3(cell));
    vec3 foil = 1.0 - (1.0 - diff) * (1.0 - 0.353);
    vec2 ar = vec2(1.0, 0.604);
    float spot = smoothstep(0.5, 0.0, distance(uv * ar, uPointer * ar));
    float x = uv.x + uv.y * 0.35 - (uFlash * 1.9 - 0.4);
    float sweep = exp(-x * x * 22.0) * step(0.001, uFlash) * (1.0 - uFlash);
    float a = uHolo * (0.015 + 0.27 * spot) + sweep * 0.5;
    float glare = pow(spot, 3.0) * uHolo * 0.16 + sweep * 0.35;
    vec3 col = mix(foil, vec3(1.0), glare / max(a + glare, 0.001));
    gl_FragColor = vec4(col, clamp(a + glare, 0.0, 1.0));
  }
`;

const skyFrag = /* glsl */ `
  uniform float uDay;
  uniform float uAlpha;
  varying vec2 vUv;
  void main() {
    vec3 nightTop = vec3(0.012, 0.027, 0.075);
    vec3 nightBot = vec3(0.04, 0.10, 0.24);
    vec3 dawn = vec3(0.98, 0.72, 0.55);
    vec3 dayTop = vec3(0.27, 0.55, 0.86);
    vec3 dayBot = vec3(0.62, 0.80, 0.94);
    float y = vUv.y;
    vec3 c = mix(mix(nightBot, nightTop, y), mix(dayBot, dayTop, y), smoothstep(0.0, 1.0, uDay));
    // a warm band of dawn passes through mid-dive
    c += dawn * 0.22 * sin(3.14159 * clamp(uDay, 0.0, 1.0)) * smoothstep(0.75, 0.0, abs(y - 0.35));
    gl_FragColor = vec4(c, uAlpha);
  }
`;

const ringFrag = /* glsl */ `
  uniform float uP;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * vec2(1.0, 0.75);
    float d = length(p);
    float r = 0.06 + uP * 0.46;
    float ring = exp(-pow((d - r) * (34.0 - uP * 18.0), 2.0));
    float fill = smoothstep(r, 0.0, d) * 0.18;
    float a = (ring + fill) * pow(1.0 - uP, 1.6) * step(0.0001, uP);
    gl_FragColor = vec4(vec3(0.86, 0.94, 1.0), a);
  }
`;

const flareFrag = /* glsl */ `
  uniform float uI;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float core = exp(-dot(p, p) * 260.0);
    float glow = exp(-dot(p, p) * 26.0) * 0.45;
    float streak = exp(-p.y * p.y * 9000.0) * exp(-abs(p.x) * 4.5) * 0.9;
    vec3 c = vec3(0.85, 0.93, 1.0) * (glow + streak) + vec3(1.0) * core;
    gl_FragColor = vec4(c * uI, 1.0);
  }
`;

const haloFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float d = length((vUv - 0.5) * vec2(1.0, 0.82));
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(uColor, a * a * uIntensity);
  }
`;

const particleVert = /* glsl */ `
  attribute float aScale;
  attribute float aSeed;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPR;
  uniform float uSize;
  uniform vec2 uRange;
  uniform float uBaseY;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec3 p = position;
    p.y = uBaseY + mod(p.y - uBaseY + uTime * (0.05 + aSeed * 0.12) + uRange.y * 0.5, uRange.y) - uRange.y * 0.5;
    p.x += sin(uTime * 0.3 + aSeed * 30.0) * 0.12;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPR * (8.0 / -mv.z);
    vAlpha = 0.45 + 0.55 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 50.0);
    vColor = aColor;
  }
`;

const particleFrag = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vColor, a * a * vAlpha * uOpacity);
  }
`;

// Speed lines: vertical streaks in camera space that rush upward as the camera dives.
const streakVert = /* glsl */ `
  attribute float aEnd;
  attribute float aSeed;
  uniform float uTravel;
  uniform float uLen;
  varying float vA;
  void main() {
    vec3 p = position;
    float range = 14.0;
    p.y = mod(p.y + uTravel * (0.7 + aSeed * 0.6), range) - range * 0.5;
    p.y -= aEnd * uLen * (0.6 + aSeed);
    vA = 1.0 - aEnd;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const streakFrag = /* glsl */ `
  uniform float uOpacity;
  varying float vA;
  void main() { gl_FragColor = vec4(0.9, 0.96, 1.0, vA * uOpacity); }
`;

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function faceGeometry(shape: THREE.Shape) {
  const g = new THREE.ShapeGeometry(shape, 12);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) + 0.5, pos.getY(i) / ASPECT + 0.5);
  uv.needsUpdate = true;
  return g;
}

/** Soft cumulus puff, painted once and reused by the cloud sprites. */
function cloudTexture(seed: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  let r = seed;
  const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 26; i++) {
    const x = 128 + (rand() - 0.5) * 110;
    const y = 138 + (rand() - 0.5) * 50 - Math.abs(x - 128) * 0.15;
    const rad = 26 + rand() * 34;
    const g = ctx.createRadialGradient(x, y - rad * 0.25, 0, x, y, rad);
    g.addColorStop(0, "rgba(255,255,255,0.55)");
    g.addColorStop(0.55, "rgba(246,250,255,0.28)");
    g.addColorStop(1, "rgba(235,244,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-atop";
  const shade = ctx.createLinearGradient(0, 90, 0, 220);
  shade.addColorStop(0, "rgba(255,255,255,0)");
  shade.addColorStop(1, "rgba(120,160,210,0.35)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 256, 256);
  ctx.globalCompositeOperation = "destination-in";
  const edge = ctx.createRadialGradient(128, 132, 40, 128, 132, 126);
  edge.addColorStop(0, "rgba(0,0,0,1)");
  edge.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const damp = (a: number, b: number, l: number, dt: number) => a + (b - a) * (1 - Math.exp(-l * dt));

type Cloud = { sprite: THREE.Sprite; base: THREE.Vector3 };

export class CardStage {
  readonly s: StageState = {
    toSlot: 1,
    cardRelY: 0,
    cardZ: 0,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    holo: 0.12,
    flash: 0,
    camY: 0,
    lookY: 0,
    camZ: 0,
    roll: 0,
    shake: 0,
    fovKick: 0,
    day: 1,
    bg: 0,
    clouds: 0,
    speed: 0,
    puff: 0,
    ring: 0,
    flare: 0,
    particles: 1,
    halo: 1,
    scroll: 0,
  };

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);
  private root = new THREE.Group();
  private tilt = new THREE.Group();
  private flipper = new THREE.Group();
  private halo: THREE.Mesh;
  private ring: THREE.Mesh;
  private flare: THREE.Mesh;
  private sky: THREE.Mesh;
  private streaks: THREE.LineSegments;
  private particles: THREE.Points;
  private clouds: Cloud[] = [];
  private foils: THREE.ShaderMaterial[] = [];
  private disposables: { dispose: () => void }[] = [];
  private clock = new THREE.Clock();
  private size = { w: 1, h: 1 };
  private slot = { x: 0, y: 0, w: 300 };
  private pointer = { x: 0, y: 0 };
  private hover: { u: number; v: number } | null = null;
  private hoverPt = new THREE.Vector2(0.5, 0.5);
  private gaze = new THREE.Vector2(0.5, 0.5);
  private tiltNow = { x: 0, y: 0, s: 1, holo: 0.12 };
  private flip = { angle: 0, target: 0, vel: 0 };
  private par = { x: 0, y: 0 };
  private running = false;
  private reduced: boolean;
  private time = 0;

  constructor(canvas: HTMLCanvasElement, art: CardArt, shards: HTMLImageElement, opts: { reduced: boolean }) {
    this.reduced = opts.reduced;
    const mobile = window.innerWidth < 768;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.75 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearColor(0x000000, 0);
    this.renderer = renderer;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    this.scene.environment = env;
    room.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (m.material as THREE.Material | undefined)?.dispose?.();
    });
    pmrem.dispose();
    this.disposables.push(env);

    this.camera.position.set(0, 0, CAM_Z);
    this.scene.add(this.camera);
    this.scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x9cc2ea, 0.5));
    const sun = new THREE.DirectionalLight(0xfff6e6, 0.7);
    sun.position.set(4, 6, 8);
    this.scene.add(sun);

    const aniso = renderer.capabilities.getMaxAnisotropy();
    const tex = (c: HTMLCanvasElement | HTMLImageElement, srgb = true) => {
      const t = c instanceof HTMLCanvasElement ? new THREE.CanvasTexture(c) : new THREE.Texture(c);
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = aniso;
      t.needsUpdate = true;
      this.disposables.push(t);
      return t;
    };
    const frontTex = tex(art.front);
    const backTex = tex(art.back);
    const shardsTex = tex(shards, false);

    // ---------------------------------------------------------------- the card
    const shape = roundedRect(1, ASPECT, RADIUS);
    const body = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 14 });
    body.translate(0, 0, -DEPTH / 2);
    const faceGeo = faceGeometry(shape);
    this.disposables.push(body, faceGeo);

    const rim = new THREE.MeshPhysicalMaterial({
      color: 0xf4f7fb,
      metalness: 0.85,
      roughness: 0.24,
      iridescence: 1,
      iridescenceIOR: 1.7,
      iridescenceThicknessRange: [160, 560],
      envMapIntensity: 1.25,
    });
    const hidden = new THREE.MeshBasicMaterial({ visible: false });
    // faces: the artwork at its true colour, plus a soft clearcoat sheen
    const faceMat = (map: THREE.Texture) =>
      new THREE.MeshPhysicalMaterial({
        color: 0x000000,
        emissiveMap: map,
        emissive: 0xffffff,
        emissiveIntensity: 1,
        roughness: 0.6,
        specularIntensity: 0.15,
        clearcoat: 0.55,
        clearcoatRoughness: 0.24,
        envMapIntensity: 0.16,
      });
    const frontMat = faceMat(frontTex);
    const backMat = faceMat(backTex);
    const z = DEPTH / 2;
    const front = new THREE.Mesh(faceGeo, frontMat);
    front.position.z = z + 0.0004;
    const back = new THREE.Mesh(faceGeo, backMat);
    back.rotation.y = Math.PI;
    back.position.z = -z - 0.0004;

    const foil = () => {
      const m = new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: foilFrag,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uShards: { value: shardsTex },
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
          uView: { value: new THREE.Vector2() },
          uHolo: { value: 0 },
          uFlash: { value: 0 },
          uTime: { value: 0 },
        },
      });
      this.foils.push(m);
      return m;
    };
    const frontFoil = new THREE.Mesh(faceGeo, foil());
    frontFoil.position.z = z + 0.0012;
    const backFoil = new THREE.Mesh(faceGeo, foil());
    backFoil.rotation.y = Math.PI;
    backFoil.position.z = -z - 0.0012;

    this.flipper.add(new THREE.Mesh(body, [hidden, rim]), front, back, frontFoil, backFoil);
    this.tilt.add(this.flipper);
    this.root.add(this.tilt);
    this.scene.add(this.root);
    this.disposables.push(rim, hidden, frontMat, backMat, ...this.foils);

    const plane = (w: number, h: number, frag: string, uniforms: Record<string, { value: unknown }>, additive = false) => {
      const g = new THREE.PlaneGeometry(w, h);
      const m = new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      });
      this.disposables.push(g, m);
      return new THREE.Mesh(g, m);
    };

    // halo + landing shockwave travel with the card
    this.halo = plane(2.6, 2.2, haloFrag, { uColor: { value: new THREE.Color(0xffffff) }, uIntensity: { value: 0.5 } });
    this.halo.position.z = -0.6;
    this.ring = plane(5, 3.75, ringFrag, { uP: { value: 0 } }, true);
    this.ring.position.z = -0.05;
    this.root.add(this.halo, this.ring);

    // anamorphic flare that tracks the card (billboarded each frame)
    this.flare = plane(9, 9, flareFrag, { uI: { value: 0 } }, true);
    this.flare.renderOrder = 10;
    this.scene.add(this.flare);

    // 3D sky glued to the camera; fades out to hand over to the page's own sky
    this.sky = plane(400, 260, skyFrag, { uDay: { value: 1 }, uAlpha: { value: 0 } });
    this.sky.position.z = -300;
    this.sky.renderOrder = -10;
    this.camera.add(this.sky);

    // ---------------------------------------------------------------- clouds along the dive
    const cloudTex = [cloudTexture(11), cloudTexture(4049), cloudTexture(90127)];
    this.disposables.push(...cloudTex);
    let r = 21;
    const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    const nClouds = mobile ? 38 : 64;
    for (let i = 0; i < nClouds; i++) {
      const y = -10 + rand() * (SKY_TOP + 6);
      let x = (rand() - 0.5) * 34;
      const zz = -40 + rand() * 46;
      // keep a corridor down the middle clear so the card is never lost behind a cloud
      if (Math.abs(x) < 6.5 && zz > -16) x += x < 0 ? -8 : 8;
      const mat = new THREE.SpriteMaterial({ map: cloudTex[i % 3], transparent: true, depthWrite: false, opacity: 0 });
      const sp = new THREE.Sprite(mat);
      const size = 7 + rand() * 14;
      sp.scale.set(size * 1.6, size, 1);
      sp.position.set(x, y, zz);
      this.scene.add(sp);
      this.clouds.push({ sprite: sp, base: sp.position.clone() });
      this.disposables.push(mat);
    }

    // ---------------------------------------------------------------- speed streaks (camera space)
    const nStreaks = 150;
    const sp = new Float32Array(nStreaks * 6);
    const sEnd = new Float32Array(nStreaks * 2);
    const sSeed = new Float32Array(nStreaks * 2);
    for (let i = 0; i < nStreaks; i++) {
      const x = (rand() - 0.5) * 9;
      const y = (rand() - 0.5) * 14;
      const zz = -2 - rand() * 10;
      sp.set([x, y, zz, x, y, zz], i * 6);
      sEnd.set([0, 1], i * 2);
      const sd = rand();
      sSeed.set([sd, sd], i * 2);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    sg.setAttribute("aEnd", new THREE.BufferAttribute(sEnd, 1));
    sg.setAttribute("aSeed", new THREE.BufferAttribute(sSeed, 1));
    const sm = new THREE.ShaderMaterial({
      vertexShader: streakVert,
      fragmentShader: streakFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTravel: { value: 0 }, uLen: { value: 0 }, uOpacity: { value: 0 } },
    });
    this.streaks = new THREE.LineSegments(sg, sm);
    this.streaks.frustumCulled = false;
    this.camera.add(this.streaks);
    this.disposables.push(sg, sm);

    // ---------------------------------------------------------------- light motes / stars
    const count = mobile ? 180 : 360;
    const pos = new Float32Array(count * 3);
    const scale = new Float32Array(count);
    const seed = new Float32Array(count);
    const color = new Float32Array(count * 3);
    const palette = [new THREE.Color(0xffffff), new THREE.Color(0xcfe6ff), new THREE.Color(0xfff1d6)];
    for (let i = 0; i < count; i++) {
      pos.set([(rand() - 0.5) * 22, (rand() - 0.5) * 14, -8 + rand() * 11], i * 3);
      scale[i] = 0.4 + rand() * 1.6;
      seed[i] = rand();
      const c = palette[Math.floor(rand() * palette.length)];
      color.set([c.r, c.g, c.b], i * 3);
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pg.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));
    pg.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    pg.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
    const pm = new THREE.ShaderMaterial({
      vertexShader: particleVert,
      fragmentShader: particleFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPR: { value: renderer.getPixelRatio() },
        uSize: { value: 9 },
        uOpacity: { value: 1 },
        uRange: { value: new THREE.Vector2(22, 14) },
        uBaseY: { value: 0 },
      },
    });
    this.particles = new THREE.Points(pg, pm);
    this.particles.frustumCulled = false;
    this.scene.add(this.particles);
    this.disposables.push(pg, pm);
  }

  warm() {
    this.renderer.compile(this.scene, this.camera);
    this.renderer.render(this.scene, this.camera);
  }

  resize(w: number, h: number) {
    this.size = { w: Math.max(1, w), h: Math.max(1, h) };
    this.renderer.setSize(this.size.w, this.size.h, false);
    this.camera.aspect = this.size.w / this.size.h;
    this.camera.updateProjectionMatrix();
  }

  setSlot(cx: number, cy: number, w: number) {
    this.slot = { x: cx, y: cy, w };
  }

  setPointer(nx: number, ny: number) {
    this.pointer = { x: nx, y: ny };
  }

  setHover(uv: { u: number; v: number } | null) {
    this.hover = uv;
  }

  toggleFlip() {
    this.flip.target += Math.PI;
    if (this.reduced) this.flip.angle = this.flip.target;
    this.s.flash = 0.001;
    return Math.round(this.flip.target / Math.PI) % 2 === 1;
  }

  burst() {
    this.s.flash = 0.001;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.getDelta();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  stop() {
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  private frame() {
    const dt = Math.min(this.clock.getDelta(), 1 / 20);
    this.time += dt;
    const s = this.s;
    const t = this.time;
    const calm = this.reduced ? 0 : 1;
    const visibleH = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const k = visibleH / this.size.h;

    // ---- camera: altitude, framing, roll, shake, pointer parallax
    const cam = this.camera;
    this.par.x = damp(this.par.x, this.pointer.x * 0.35 * calm, 2.5, dt);
    this.par.y = damp(this.par.y, this.pointer.y * 0.25 * calm, 2.5, dt);
    const sh = s.shake;
    const shx = sh ? (Math.sin(t * 61) + Math.sin(t * 37) * 0.6) * sh * 0.12 : 0;
    const shy = sh ? (Math.sin(t * 53 + 1) + Math.sin(t * 29) * 0.6) * sh * 0.12 : 0;
    cam.position.set(this.par.x + shx, s.camY + this.par.y + shy, CAM_Z + s.camZ);
    cam.lookAt(0, s.camY + s.lookY, 0);
    cam.rotation.z += s.roll;
    const fov = FOV + s.fovKick;
    if (Math.abs(cam.fov - fov) > 0.001) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }

    // ---- card: frame centre → DOM slot, riding along with the camera's altitude
    const slotX = (this.slot.x - this.size.w / 2) * k;
    const slotY = -(this.slot.y - this.size.h / 2) * k;
    const slotW = this.slot.w * k;
    const centreW = Math.min(slotW * 1.12, this.size.w * k * 0.82);
    const m = s.toSlot;
    this.root.position.set(slotX * m, slotY * m + s.camY + s.cardRelY, s.cardZ - s.scroll * 3.2);
    this.root.scale.setScalar(centreW + (slotW - centreW) * m);
    this.root.rotation.set(s.rotX + s.scroll * 0.85, s.rotY, s.rotZ);

    // ---- pointer tilt on the card, a gentle gaze off it
    let tx: number, ty: number, ts: number, th: number;
    if (this.hover && !this.reduced) {
      tx = -(0.5 - this.hover.v) * 0.5;
      ty = (this.hover.u - 0.5) * 0.62;
      ts = 1.035;
      th = 1;
      this.hoverPt.set(this.hover.u, 1 - this.hover.v);
    } else {
      tx = -this.pointer.y * 0.09 * calm;
      ty = this.pointer.x * 0.12 * calm;
      ts = 1;
      th = s.holo;
      this.gaze.set(0.5 + this.pointer.x * 0.35, 0.5 + this.pointer.y * 0.35);
      this.hoverPt.lerp(this.gaze, 1 - Math.exp(-3 * dt));
    }
    const tn = this.tiltNow;
    tn.x = damp(tn.x, tx, 7, dt);
    tn.y = damp(tn.y, ty, 7, dt);
    tn.s = damp(tn.s, ts, 8, dt);
    tn.holo = damp(tn.holo, th, 6, dt);

    const f = this.flip;
    f.vel += (70 * (f.target - f.angle) - 11 * f.vel) * dt;
    f.angle += f.vel * dt;
    this.flipper.rotation.y = f.angle;
    this.tilt.rotation.set(tn.x, tn.y, calm * Math.sin(t * 0.6) * 0.008);
    this.tilt.position.set(0, calm * Math.sin(t * 0.9) * 0.012, Math.abs(Math.sin(f.angle)) * 0.14);
    this.tilt.scale.setScalar(tn.s);

    if (s.flash > 0) s.flash = s.flash + dt * 1.1 >= 1 ? 0 : s.flash + dt * 1.1;
    for (const fm of this.foils) {
      const u = fm.uniforms;
      u.uPointer.value.copy(this.hoverPt);
      u.uView.value.set(tn.y + f.angle * 0.15 + s.rotY * 0.2, tn.x + s.rotX * 0.2);
      u.uHolo.value = tn.holo;
      u.uFlash.value = s.flash;
      u.uTime.value = t;
    }

    // ---- atmosphere
    const sky = (this.sky.material as THREE.ShaderMaterial).uniforms;
    sky.uDay.value = s.day;
    sky.uAlpha.value = s.bg;
    this.sky.visible = s.bg > 0.001;

    const hm = (this.halo.material as THREE.ShaderMaterial).uniforms;
    hm.uColor.value.setRGB(0.5 + s.day * 0.5, 0.75 + s.day * 0.25, 1);
    hm.uIntensity.value = s.halo * 0.42 * (1 - s.scroll);
    (this.ring.material as THREE.ShaderMaterial).uniforms.uP.value = s.ring;
    this.ring.visible = s.ring > 0 && s.ring < 1;

    this.root.updateMatrixWorld();
    this.flare.position.setFromMatrixPosition(this.root.matrixWorld);
    this.flare.position.z -= 0.45;
    this.flare.quaternion.copy(cam.quaternion);
    (this.flare.material as THREE.ShaderMaterial).uniforms.uI.value = s.flare;
    this.flare.visible = s.flare > 0.002;

    const showClouds = s.clouds > 0.002;
    const tint = 0.55 + 0.45 * s.day;
    for (const c of this.clouds) {
      c.sprite.visible = showClouds;
      if (!showClouds) continue;
      const b = c.base;
      // landing blast throws nearby clouds outward
      const dx = b.x;
      const dy = b.y - s.camY;
      const d = Math.max(2, Math.hypot(dx, dy));
      const push = (s.puff * 18) / d;
      c.sprite.position.set(b.x + (dx / d) * push, b.y + (dy / d) * push * 0.6, b.z);
      // clouds about to hit the lens fade out instead of filling the frame
      const near = THREE.MathUtils.smoothstep(cam.position.z - b.z, 6, 18);
      const mat = c.sprite.material;
      mat.opacity = s.clouds * near * 0.85;
      mat.color.setRGB(tint, tint * 0.98 + 0.02, Math.min(1, tint + 0.12));
    }

    const st = (this.streaks.material as THREE.ShaderMaterial).uniforms;
    st.uTravel.value = -s.camY * 1.6;
    st.uLen.value = s.speed * 3.2;
    st.uOpacity.value = Math.min(1, s.speed) * 0.55;
    this.streaks.visible = s.speed > 0.01;

    const pu = (this.particles.material as THREE.ShaderMaterial).uniforms;
    pu.uTime.value = calm * t;
    pu.uBaseY.value = s.camY;
    pu.uOpacity.value = s.particles * (0.5 + (1 - s.day) * 0.6);

    this.renderer.render(this.scene, cam);
  }

  dispose() {
    this.stop();
    for (const c of this.clouds) this.scene.remove(c.sprite);
    for (const d of this.disposables) d.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
