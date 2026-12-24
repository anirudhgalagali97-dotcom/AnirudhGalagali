import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { backFrag, CUTS, cutsFrag, frontFrag } from "./card-faces";
import { dent, liftDent } from "./dent";
import { BUTTON_BLEED, paintButton, type CardArt, type CardButton } from "./card-textures";

const ASPECT = 55 / 91;
const DEPTH = 0.021; // a thick, premium card
const RADIUS = 3.5 / 91;
const FOV = 28;
const CAM_Z = 12;
/** The card rests at a slight angle, like something set down rather than aligned (radians). */
export const REST_TILT = 0.052;
const FLIGHT = 44; // how far the bank of haze travels toward the lens during the reveal

/** Everything the GSAP timelines drive. Plain numbers only. */
export type StageState = {
  // card
  cardRelY: number; // height above its resting slot (world units)
  cardZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  holo: number; // strength of the light under the pointer
  flash: number; // light sweep progress (auto-advances once > 0)
  scroll: number;
  // the reveal
  cardX: number;
  spin: number; // extra turns around the card's own axis
  light: number; // exposure of the artwork: < 1 is backlit
  fly: number; // 0 → 1: the bank of haze rushes past the camera
  flare: number;
  ring: number; // the ripple pushed outward by the landing (0 → 1)
  shadow: number; // the cast shadow
  dent: number; // 0 or 1: the screen has given way under the card (it springs)
};

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Light on the paper: a faint pool under the pointer, and a sweep on flips and on landing.
const sheenFrag = /* glsl */ `
  uniform vec2 uPointer;
  uniform float uHolo;
  uniform float uFlash;
  uniform float uGlint;
  uniform float uRim;
  varying vec2 vUv;
  void main() {
    vec2 ar = vec2(1.0, 0.604);
    float spot = smoothstep(0.5, 0.0, distance(vUv * ar, uPointer * ar));
    float x = vUv.x + vUv.y * 0.35 - (uFlash * 1.9 - 0.4);
    float sweep = exp(-x * x * 22.0) * step(0.001, uFlash) * (1.0 - uFlash) * uGlint;
    float light = clamp(uHolo * 0.055 * spot + sweep * 0.7, 0.0, 1.0);
    // sunk into the wall, the card lies in the shadow of the rim along its top and right
    float inset = min(1.0 - vUv.x, (1.0 - vUv.y) * ar.y);
    float dark = uRim * (0.5 * smoothstep(0.022, 0.0, inset) + 0.2 * smoothstep(0.075, 0.0, inset));
    float a = 1.0 - (1.0 - light) * (1.0 - dark);
    gl_FragColor = vec4(mix(vec3(0.01, 0.02, 0.09), vec3(1.0, 0.975, 0.93), light / max(a, 0.0001)), a);
  }
`;

// The ground always sits behind the card, even when an edge swings back through it on a flip.
const groundVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position.z = gl_Position.w * 0.9999;
  }
`;

/**
 * The shadow the card casts while it is in the air: wide, soft and far to the side when the card is high,
 * tight as it comes down. Once it lands, the dent in the wall (dent.ts, landscape.tsx) carries the depth.
 */
const GROUND = { w: 4.8, h: 4 }; // in card widths
const shadowFrag = /* glsl */ `
  uniform float uA;
  uniform float uHeight;
  uniform vec2 uPart; // how much of the ground this plane covers
  varying vec2 vUv;
  float box(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  void main() {
    vec2 at = (vUv - 0.5) * uPart;
    vec2 p = at * vec2(${GROUND.w.toFixed(1)}, ${GROUND.h.toFixed(1)});
    float blur = mix(0.07, 0.34, uHeight);
    vec2 drop = vec2(-0.02, -0.03) - vec2(0.52, 0.5) * uHeight;
    float shade = 1.0 - smoothstep(-blur, blur, box(p - drop, vec2(0.5, 0.302) * (1.0 + 0.85 * uHeight), 0.06 + 0.2 * uHeight));
    float edge = smoothstep(0.5, 0.36, max(abs(at.x), abs(at.y)));
    gl_FragColor = vec4(0.004, 0.012, 0.05, shade * 0.5 * uA * edge);
  }
`;

const ringFrag = /* glsl */ `
  uniform float uP;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * vec2(1.0, 0.72);
    float a = atan(p.y, p.x);
    float wob = 0.005 * sin(a * 3.0 + 1.3) + 0.004 * sin(a * 5.0 - uP * 3.0);
    float d = length(p) + wob;
    float r = 0.1 + uP * 0.36;
    float k = (d - r) * (26.0 - uP * 15.0);
    gl_FragColor = vec4(vec3(1.0), exp(-k * k) * 0.75 * pow(1.0 - uP, 1.5));
  }
`;

// Sun catching the card: core, bloom and a long anamorphic streak.
const flareFrag = /* glsl */ `
  uniform float uI;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float d = dot(p, p);
    float a = exp(-d * 5200.0) * 2.2 + exp(-d * 260.0) * 0.38 + exp(-d * 26.0) * 0.2;
    a += exp(-p.y * p.y * 90000.0) * exp(-abs(p.x) * 9.0) * 0.9;
    a *= smoothstep(0.5, 0.3, length(p));
    gl_FragColor = vec4(1.0, 0.985, 0.94, 1.0 - exp(-a * uI * 1.5));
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

/** Soft puff of haze, painted once and reused by the sprites the card flies through. */
function hazeTexture(seed: number) {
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

/** Reads artwork one step sharper than the default filter, which blurs text a little when scaled down. */
function crisp<T extends THREE.Material>(m: T): T {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <map_fragment>",
      THREE.ShaderChunk.map_fragment.replace("vMapUv )", "vMapUv, -0.85 )"),
    );
  };
  m.customProgramCacheKey = () => "crisp";
  return m;
}

type LiveButton = {
  art: CardButton;
  canvas: HTMLCanvasElement;
  tex: THREE.CanvasTexture;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  home: THREE.Vector3;
  on: boolean;
  down: boolean;
  hover: number;
  idle: number;
  lift: number;
  origin: { x: number; y: number };
  pull: { x: number; y: number };
};
export type Side = "front" | "back";

export class CardStage {
  readonly s: StageState = {
    cardRelY: 0,
    cardZ: 0,
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    holo: 0.12,
    flash: 0,
    scroll: 0,
    cardX: 0,
    spin: 0,
    light: 1,
    fly: 1,
    flare: 0,
    ring: 0,
    shadow: 1,
    dent: 1,
  };

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);
  private root = new THREE.Group();
  private tilt = new THREE.Group();
  private flipper = new THREE.Group();
  private halo: THREE.Mesh;
  private ground = new THREE.Group(); // the screen the card falls on: holds its place while the card flies
  private press = { at: 0, vel: 0 }; // the hole under the card
  private sag = { at: 0, vel: 0 }; // the wall around it
  private shadow: THREE.Mesh;
  private ring: THREE.Mesh;
  private flare: THREE.Mesh;
  private haze: { sprite: THREE.Sprite; z: number; peak: number }[] = [];
  private buttons: Record<Side, LiveButton>;
  private wait = 2.4; // seconds until the visible button next invites a click
  private faces: THREE.ShaderMaterial[] = [];
  private particles: THREE.Points;
  private sheens: THREE.ShaderMaterial[] = [];
  private textures: THREE.Texture[] = [];
  private cuts: THREE.WebGLRenderTarget[] = [];
  private canvas: HTMLCanvasElement;
  private disposed = false;
  private disposables: { dispose: () => void }[] = [];
  private last = 0;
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
  private repaint = false;
  private glint = 1; // strength of the light sweep
  private scrollNow = 0;
  private reduced: boolean;
  private time = 0;

  constructor(canvas: HTMLCanvasElement, art: CardArt, opts: { reduced: boolean }) {
    this.reduced = opts.reduced;
    const mobile = window.innerWidth < 768;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.75 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearColor(0x000000, 0);
    renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production"; // error checks force blocking compiles
    this.renderer = renderer;
    this.canvas = canvas;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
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
      this.textures.push(t);
      return t;
    };
    // the face shaders write colours as displayed, so their artwork is read untouched
    const frontTex = tex(art.front, false);
    const backTex = tex(art.back, false);
    const portraitTex = tex(art.portrait.image, false);

    // ---------------------------------------------------------------- the card
    const shape = roundedRect(1, ASPECT, RADIUS);
    const body = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 14 });
    body.translate(0, 0, -DEPTH / 2);
    const faceGeo = faceGeometry(shape);
    this.disposables.push(body, faceGeo);

    const rim = new THREE.MeshPhysicalMaterial({
      color: 0xffd9b0,
      metalness: 0.85,
      roughness: 0.24,
      iridescence: 1,
      iridescenceIOR: 1.7,
      iridescenceThicknessMinimum: 160,
      iridescenceThicknessMaximum: 560,
      envMap: env,
      envMapIntensity: 1.25,
    });
    const hidden = new THREE.MeshBasicMaterial({ visible: false });
    const face = (fragmentShader: string, uniforms: Record<string, { value: unknown }>) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader,
        uniforms: { uTilt: { value: new THREE.Vector2() }, uPointer: { value: new THREE.Vector2(0.5, 0.5) }, uLight: { value: 1 }, ...uniforms },
      });
      this.faces.push(m);
      return m;
    };
    const { x, y, w, h } = art.portrait.box;
    this.paintCuts();
    // phones may drop the context while the app is in the background; what was drawn into a texture is gone then
    canvas.addEventListener("webglcontextrestored", this.paintCuts);
    const [cuts, cutsDeep] = this.cuts;
    const frontMat = face(frontFrag, { uCuts: { value: cuts?.texture }, uCutsDeep: { value: cutsDeep?.texture }, uMap: { value: frontTex }, uPortrait: { value: portraitTex }, uBox: { value: new THREE.Vector4(x, y, w, h) } });
    if (cuts) frontMat.defines = { CUTS: "" };
    const backMat = face(backFrag, { uMap: { value: backTex } });
    const z = DEPTH / 2;
    const front = new THREE.Mesh(faceGeo, frontMat);
    front.position.z = z + 0.0004;
    const back = new THREE.Mesh(faceGeo, backMat);
    back.rotation.y = Math.PI;
    back.position.z = -z - 0.0004;

    const sheen = () => {
      const m = new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: sheenFrag,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
          uHolo: { value: 0 },
          uFlash: { value: 0 },
          uGlint: { value: 1 },
          uRim: { value: 0 },
        },
      });
      this.sheens.push(m);
      return m;
    };
    const frontSheen = new THREE.Mesh(faceGeo, sheen());
    frontSheen.position.z = z + 0.0012;
    const backSheen = new THREE.Mesh(faceGeo, sheen());
    backSheen.rotation.y = Math.PI;
    backSheen.position.z = -z - 0.0012;

    this.flipper.add(new THREE.Mesh(body, [hidden, rim]), front, back, frontSheen, backSheen);
    frontSheen.renderOrder = backSheen.renderOrder = 1;

    // the buttons float just above each face as their own surfaces, so they can lift off it
    const button = (btn: CardButton, side: Side): LiveButton => {
      const { w, h } = btn.px;
      const m = h * BUTTON_BLEED;
      const cv = document.createElement("canvas");
      cv.width = Math.round((w + m * 2) * 1.25);
      cv.height = Math.round((h + m * 2) * 1.25);
      paintButton(cv, btn, { hover: 0, idle: 0, ox: 0.5, oy: 0.5 });
      const t = tex(cv) as THREE.CanvasTexture;
      const perPx = btn.rect.w / w; // texture pixels → card widths
      const geo = new THREE.PlaneGeometry((w + m * 2) * perPx, (h + m * 2) * perPx);
      const mat = crisp(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
      const mesh = new THREE.Mesh(geo, mat);
      const home = new THREE.Vector3(btn.rect.x + btn.rect.w / 2 - 0.5, (0.5 - btn.rect.y - btn.rect.h / 2) * ASPECT, z + 0.002);
      mesh.position.copy(home);
      mesh.renderOrder = 2;
      const holder = new THREE.Group();
      if (side === "back") holder.rotation.y = Math.PI;
      holder.add(mesh);
      this.flipper.add(holder);
      this.disposables.push(geo, mat);
      return { art: btn, canvas: cv, tex: t, mesh, home, on: false, down: false, hover: 0, idle: 0, lift: 0, origin: { x: 0.5, y: 0.5 }, pull: { x: 0, y: 0 } };
    };
    this.buttons = { front: button(art.frontButton, "front"), back: button(art.backButton, "back") };

    this.tilt.add(this.flipper);
    this.root.add(this.tilt);
    this.scene.add(this.root);
    this.disposables.push(rim, hidden, frontMat, backMat, ...this.sheens);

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

    // soft halo travels with the card
    this.halo = plane(2.6, 2.2, haloFrag, { uColor: { value: new THREE.Color(0xffffff) }, uIntensity: { value: 0.5 } });
    this.halo.position.z = -0.6;
    this.halo.renderOrder = -3;
    this.shadow = plane(GROUND.w, GROUND.h, shadowFrag, {
      uA: { value: 1 },
      uHeight: { value: 0 },
      uPart: { value: new THREE.Vector2(1, 1) },
    });
    (this.shadow.material as THREE.ShaderMaterial).vertexShader = groundVert;
    this.shadow.position.z = -0.12;
    this.shadow.renderOrder = -2;
    this.ring = plane(4.6, 3.3, ringFrag, { uP: { value: 0 } });
    this.ring.position.z = -0.12;
    this.ring.renderOrder = -1;
    this.root.add(this.halo);
    this.ground.add(this.shadow, this.ring);
    this.scene.add(this.ground);
    this.flare = plane(15, 15, flareFrag, { uI: { value: 0 } });
    (this.flare.material as THREE.Material).depthTest = false; // light spills over the card instead of being cut by it
    this.flare.renderOrder = 10;
    this.scene.add(this.flare);

    let r = 21;
    const rand = () => ((r = (r * 16807) % 2147483647) / 2147483647);

    // ---------------------------------------------------------------- the bank of haze the card breaks through
    if (!opts.reduced) {
      const puffs = [hazeTexture(11), hazeTexture(4049), hazeTexture(90127)];
      this.disposables.push(...puffs);
      this.textures.push(...puffs);
      const n = mobile ? 11 : 18;
      for (let i = 0; i < n; i++) {
        const mat = new THREE.SpriteMaterial({ map: puffs[i % 3], transparent: true, depthWrite: false, opacity: 0, color: 0x3d62b8 });
        const sprite = new THREE.Sprite(mat);
        const zz = 4 - (i / n) * FLIGHT;
        // a loose spiral around the flight path, a few of them right across it
        const ang = i * 2.4;
        const rad = (i % 6 === 5 ? 0.9 : 2.8 + rand() * 3.4) * (mobile ? 0.55 : 1);
        const size = 4.5 + rand() * 5;
        sprite.scale.set(size * 1.7, size, 1);
        sprite.position.set(Math.cos(ang) * rad * 1.5, Math.sin(ang) * rad * 0.8 - 0.4, zz);
        sprite.renderOrder = i % 4 === 0 ? 6 : -4; // some pass in front of the card
        this.scene.add(sprite);
        this.haze.push({ sprite, z: zz, peak: ((mobile ? 0.34 : 0.42) + rand() * 0.34) * 0.5 });
        this.disposables.push(mat);
      }
    }

    // ---------------------------------------------------------------- light motes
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

  /** Paints the edges of the card's cut sheets into textures (see card-faces.ts). */
  private paintCuts = () => {
    const r = this.renderer;
    if (this.disposed || !(r.extensions.has("EXT_color_buffer_float") || r.extensions.has("EXT_color_buffer_half_float"))) return;
    if (!this.cuts.length) {
      for (let i = 0; i < 2; i++) {
        const t = new THREE.WebGLRenderTarget(CUTS.w * CUTS.px, CUTS.h * CUTS.px, { type: THREE.HalfFloatType, depthBuffer: false });
        this.cuts.push(t);
        this.disposables.push(t);
      }
    }
    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: cutsFrag,
      uniforms: { uFirst: { value: 0 } },
      depthTest: false,
      blending: THREE.NoBlending,
    });
    const quad = new THREE.Mesh(geo, mat);
    quad.frustumCulled = false;
    this.cuts.forEach((t, i) => {
      mat.uniforms.uFirst.value = i * 4;
      r.setRenderTarget(t);
      r.render(quad, this.camera);
    });
    r.setRenderTarget(null);
    geo.dispose();
    mat.dispose();
  };

  /** Compiles shaders off the main thread and uploads textures one per task, so nothing hitches on reveal. */
  async warm() {
    const rest = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
    // a dropped WebGL context never reports its shaders as ready, so don't wait on it for ever
    await Promise.race([this.renderer.compileAsync(this.scene, this.camera), new Promise((r) => setTimeout(r, 6000))]);
    if (this.renderer.getContext().isContextLost()) throw new Error("WebGL context lost");
    for (const t of this.textures) {
      if (this.disposed) return;
      this.renderer.initTexture(t);
      await rest();
    }
    if (!this.disposed) this.renderer.render(this.scene, this.camera);
  }

  resize(w: number, h: number) {
    this.size = { w: Math.max(1, w), h: Math.max(1, h) };
    this.renderer.setSize(this.size.w, this.size.h, false);
    this.camera.aspect = this.size.w / this.size.h;
    this.camera.updateProjectionMatrix();
    // resizing clears the canvas: repaint before the browser shows it, so it never blinks
    if (this.running) this.repaint = true;
  }

  setSlot(cx: number, cy: number, w: number) {
    this.slot = { x: cx, y: cy, w };
    if (this.repaint) {
      this.repaint = false;
      this.frame(performance.now());
    }
  }

  setPointer(nx: number, ny: number) {
    this.pointer = { x: nx, y: ny };
  }

  setHover(uv: { u: number; v: number } | null) {
    this.hover = uv;
  }

  /** Depth at which the card looks `scale` times its resting size. */
  depthFor(scale: number) {
    return CAM_Z * (1 - 1 / scale);
  }

  /** Where the card must sit so that, seen from the camera, it is centred on screen. */
  centreOffset() {
    const k = (2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / this.size.h;
    return { x: -(this.slot.x - this.size.w / 2) * k, y: (this.slot.y - this.size.h / 2) * k };
  }

  /** How many times its resting size the card may reach, given how much of the screen width it may fill. */
  zoomLimit(max: number, fill: number) {
    return Math.max(1.1, Math.min(max, (this.size.w * fill) / this.slot.w));
  }

  /** Pointer state over a button; `at` is the cursor's place on it (0..1). */
  setButton(side: Side, state: { on?: boolean; down?: boolean; at?: { x: number; y: number } }) {
    const b = this.buttons[side];
    if (state.on && !b.on && state.at) b.origin = state.at; // ink spreads from where the cursor came in
    if (state.on === false && b.on && state.at) b.origin = state.at; // and drains to where it left
    if (state.on !== undefined) b.on = state.on;
    if (state.down !== undefined) b.down = state.down;
    b.pull = b.on && state.at ? { x: state.at.x - 0.5, y: state.at.y - 0.5 } : { x: 0, y: 0 };
  }

  private updateButtons(dt: number, resting: boolean) {
    const side: Side = Math.round(this.flip.target / Math.PI) % 2 ? "back" : "front";
    if (resting && !this.reduced) {
      this.wait -= dt;
      if (this.wait <= 0) {
        this.wait = 6.5;
        if (!this.buttons[side].on) this.buttons[side].idle = 0.0001;
      }
    }
    for (const b of Object.values(this.buttons)) {
      const before = b.hover + b.idle * 10;
      b.hover = this.reduced ? Number(b.on) : Math.min(1, Math.max(0, b.hover + (b.on ? dt / 0.62 : -dt / 0.5)));
      if (b.idle > 0) b.idle = b.idle + dt / 1.25 >= 1 ? 0 : b.idle + dt / 1.25;
      if (b.hover + b.idle * 10 !== before) {
        paintButton(b.canvas, b.art, { hover: b.hover, idle: b.on ? 0 : b.idle, ox: b.origin.x, oy: b.origin.y });
        b.tex.needsUpdate = true;
      }
      b.lift = damp(b.lift, b.on ? (b.down ? 0.25 : 1) : 0, b.down ? 22 : 9, dt);
      const p = b.mesh.position;
      const w = b.art.rect.w;
      p.x = damp(p.x, b.home.x + b.pull.x * w * 0.09, 10, dt);
      p.y = damp(p.y, b.home.y - b.pull.y * w * 0.05, 10, dt);
      p.z = b.home.z + b.lift * 0.045;
      b.mesh.scale.setScalar(1 + b.lift * 0.035);
      b.mesh.material.color.setScalar(this.s.light);
    }
  }

  toggleFlip() {
    this.flip.target += Math.PI;
    this.wait = 1.6; // the newly shown button says hello
    this.glint = 1;
    if (this.reduced) this.flip.angle = this.flip.target;
    this.s.flash = 0.001;
    return Math.round(this.flip.target / Math.PI) % 2 === 1;
  }

  /** One faint sweep of light across the card. */
  shine(strength = 0.3) {
    this.glint = strength;
    this.s.flash = 0.001;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.renderer.setAnimationLoop((now) => this.frame(now));
  }

  stop() {
    this.running = false;
    liftDent();
    this.renderer.setAnimationLoop(null);
  }

  private frame(now: number) {
    const dt = Math.min(Math.max(0, now - this.last) / 1000, 1 / 20);
    this.last = now;
    this.time += dt;
    const s = this.s;
    const t = this.time;
    const calm = this.reduced ? 0 : 1;
    const visibleH = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const k = visibleH / this.size.h;

    // ---- camera: pointer parallax
    const cam = this.camera;
    this.par.x = damp(this.par.x, this.pointer.x * 0.35 * calm, 2.5, dt);
    this.par.y = damp(this.par.y, this.pointer.y * 0.25 * calm, 2.5, dt);
    cam.position.set(this.par.x, this.par.y, CAM_Z);
    cam.lookAt(0, 0, 0);

    // ---- card: locked to its DOM slot, tipping back into the scene as the page scrolls
    this.scrollNow = damp(this.scrollNow, s.scroll, 14, dt);
    const scroll = this.scrollNow;
    this.root.position.set(
      (this.slot.x - this.size.w / 2) * k + s.cardX,
      -(this.slot.y - this.size.h / 2) * k + s.cardRelY,
      s.cardZ - scroll * 3.2,
    );
    this.root.scale.setScalar(this.slot.w * k);
    this.root.rotation.set(s.rotX + scroll * 0.85, s.rotY, s.rotZ + REST_TILT * (1 - scroll));

    // the ground stays at the slot and only leaves with the scroll
    this.ground.position.set(this.root.position.x - s.cardX, this.root.position.y - s.cardRelY, -scroll * 3.2);
    this.ground.scale.copy(this.root.scale);
    this.ground.rotation.set(scroll * 0.85, 0, REST_TILT * (1 - scroll));

    // ---- pointer tilt on the card, a gentle gaze off it
    let tx: number, ty: number, ts: number, th: number;
    if (this.hover && !this.reduced) {
      tx = -(0.5 - this.hover.v) * 0.5;
      ty = (this.hover.u - 0.5) * 0.62;
      ts = 1.035;
      th = this.buttons.front.on || this.buttons.back.on ? 0.3 : 1; // the light steps back for a button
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
    this.flipper.rotation.y = f.angle + s.spin;
    this.tilt.rotation.set(tn.x, tn.y, calm * Math.sin(t * 0.6) * 0.008);
    this.tilt.position.set(0, calm * Math.sin(t * 0.9) * 0.012, Math.abs(Math.sin(f.angle)) * 0.14);
    this.tilt.scale.setScalar(tn.s);

    if (s.flash > 0) s.flash = s.flash + dt * 1.1 >= 1 ? 0 : s.flash + dt * 1.1;
    for (const fm of this.sheens) {
      const u = fm.uniforms;
      u.uPointer.value.copy(this.hoverPt);
      u.uHolo.value = tn.holo;
      u.uFlash.value = s.flash;
      u.uGlint.value = this.glint;
    }

    // ---- atmosphere
    const glow = 0.4 * (1 - s.shadow) * (1 - scroll);
    this.halo.visible = glow > 0;
    (this.halo.material as THREE.ShaderMaterial).uniforms.uIntensity.value = glow; // lights the flight, gone at rest so it never hazes the headline
    this.updateShadow(dt, scroll);
    for (const m of this.faces) {
      m.uniforms.uLight.value = s.light;
      m.uniforms.uPointer.value.copy(this.hoverPt);
      // the sheets also part as the card swings through its entrance
      m.uniforms.uTilt.value.set(tn.y + s.rotY + this.par.x * 0.08, tn.x + s.rotX - this.par.y * 0.08);
    }

    this.ring.visible = s.ring > 0 && s.ring < 1;
    (this.ring.material as THREE.ShaderMaterial).uniforms.uP.value = s.ring;

    this.flare.visible = s.flare > 0.004;
    if (this.flare.visible) {
      // sits on the card's upper right corner, where the page's sun is
      this.flare.position.set(0.36, 0.24, 0.05).applyMatrix4(this.root.matrixWorld);
      this.flare.quaternion.copy(cam.quaternion);
      (this.flare.material as THREE.ShaderMaterial).uniforms.uI.value = s.flare;
    }

    this.updateButtons(dt, s.fly >= 1 && s.shadow >= 1 && scroll < 0.2);

    const flying = s.fly < 1;
    for (const c of this.haze) {
      c.sprite.visible = flying;
      if (!flying) continue;
      const zNow = c.z + s.fly * FLIGHT;
      c.sprite.position.z = zNow;
      const gap = CAM_Z - zNow;
      c.sprite.material.opacity =
        c.peak * THREE.MathUtils.smoothstep(gap, 1.5, 9) * (1 - THREE.MathUtils.smoothstep(gap, 30, 46)) * Math.min(1, (1 - s.fly) * 5);
    }

    const pu = (this.particles.material as THREE.ShaderMaterial).uniforms;
    pu.uTime.value = calm * t;
    pu.uOpacity.value = 0.5;

    this.renderer.render(this.scene, cam);
  }

  /** The cast shadow follows the card's height; the wall gives way under it, and heals as the page scrolls on. */
  private updateShadow(dt: number, scroll: number) {
    const s = this.s;
    const turn = Math.abs(Math.sin(this.flip.angle)); // a flip picks the card up
    const hover = (this.tiltNow.s - 1) / 0.035;
    const spring = (v: { at: number; vel: number }, target: number, pull: number, drag: number) => {
      if (this.reduced) {
        v.at = target;
        return;
      }
      // small slices keep the springs steady on slow frames
      for (let n = 0; n < 4; n++) {
        v.vel += (pull * (target - v.at) - drag * v.vel) * (dt / 4);
        v.at += v.vel * (dt / 4);
      }
    };
    spring(this.press, s.dent, 420, 24);
    spring(this.sag, s.dent * (1 - turn * 0.3 + hover * 0.1), 120, 8); // slower and looser: the wall wobbles

    const u = (this.shadow.material as THREE.ShaderMaterial).uniforms;
    u.uA.value = s.shadow * (1 - scroll) * (1 - 0.7 * Math.min(1, this.press.at)) * (1 - turn);
    const height = Math.min(1, Math.max(0, s.cardZ / 5.5));
    u.uHeight.value = height;
    // only as large as the shadow is right now, so a card at rest doesn't blend the whole screen every frame
    const part = u.uPart.value as THREE.Vector2;
    part.set(Math.min(1, (0.6 + 1.23 * height) / (GROUND.w / 2)), Math.min(1, (0.41 + 1.04 * height) / (GROUND.h / 2)));
    this.shadow.scale.set(part.x, part.y, 1);
    this.shadow.visible = u.uA.value > 0.001;

    // gone as soon as the card lifts: on a flip, a scroll or a hover
    const rim = Math.min(1, Math.max(0, this.press.at)) * Math.max(0, 1 - turn * 4) * Math.max(0, 1 - scroll * 5) * (1 - 0.6 * Math.min(1, Math.max(0, hover)));
    for (const m of this.sheens) m.uniforms.uRim.value = rim;

    const stay = 1 - THREE.MathUtils.smoothstep(scroll, 0.02, 0.4);
    const before = dent.press + dent.sag + dent.y + dent.x + dent.w;
    dent.x = this.slot.x;
    dent.y = this.slot.y - window.scrollY;
    dent.w = this.slot.w;
    dent.tilt = REST_TILT * (1 - scroll);
    dent.press = Math.max(0, this.press.at) * stay;
    dent.sag = Math.max(0, this.sag.at) * stay;
    dent.wave = s.ring;
    if (dent.changed && Math.abs(dent.press + dent.sag + dent.y + dent.x + dent.w - before) > 0.001) dent.changed();
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.canvas.removeEventListener("webglcontextrestored", this.paintCuts);
    for (const d of this.disposables) d.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
