"use client";

/**
 * The living background behind every section below the hero.
 *
 * `paper`: drifting daylight plus the fine contour lines of a weather map, which light up as the
 *          wind passes, bend around the cursor and stream faster while you scroll.
 * `night`: the footer's sky: stars, a low aurora, now and then a shooting star.
 *
 * All surfaces share one WebGL context: it paints each visible surface and copies the picture into
 * that surface's own canvas, so more sections never means more contexts or more shader compiles.
 * Without WebGL 2 the CSS gradient on `.air` remains; with reduced motion one still frame is painted.
 */

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { whenPageReady } from "@/components/experience/lifecycle";

type RGB = [number, number, number];
type Mood = { cool: RGB; warm: RGB; coolAmt: number; warmAmt: number; lines: number; wind: number };

const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB;

/** Set on any block with `data-air="…"`; the background eases to it as that block takes the screen. */
const MOODS = {
  morning: { cool: rgb("#b9dafa"), warm: rgb("#ffedc9"), coolAmt: 0.6, warmAmt: 0.6, lines: 0.75, wind: 1 },
  calm: { cool: rgb("#c6e0fa"), warm: rgb("#fff1d6"), coolAmt: 0.48, warmAmt: 0.5, lines: 0.42, wind: 0.8 },
  wind: { cool: rgb("#a5cff9"), warm: rgb("#fff0d2"), coolAmt: 0.66, warmAmt: 0.4, lines: 1, wind: 1.7 },
  dusk: { cool: rgb("#c9d3f8"), warm: rgb("#ffcfa6"), coolAmt: 0.62, warmAmt: 0.72, lines: 0.7, wind: 0.9 },
} satisfies Record<string, Mood>;
export type MoodName = keyof typeof MOODS;

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes, uOrigin;      // css px; device px offset of this surface in the shared canvas
uniform float uDpr, uTime, uScroll, uNight, uLines, uCoolAmt, uWarmAmt, uTouch, uTint;
uniform vec2 uPtr;
uniform vec3 uCool, uWarm, uTintCol;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

// simplex noise (Ashima Arts / Ian McEwan, MIT)
vec3 perm(vec3 x){ return mod(((x * 34.) + 1.) * x, 289.); }
float sn(vec2 v){
  const vec4 C = vec4(.211324865405187, .366025403784439, -.577350269189626, .024390243902439);
  vec2 i = floor(v + dot(v, C.yy)), x0 = v - i + dot(i, C.xx);
  vec2 i1 = x0.x > x0.y ? vec2(1., 0.) : vec2(0., 1.);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.);
  vec3 p = perm(perm(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));
  vec3 m = max(.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.); m *= m; m *= m;
  vec3 x = 2. * fract(p * C.www) - 1., h = abs(x) - .5, a0 = x - floor(x + .5);
  m *= 1.79284291400159 - .85373472095314 * (a0 * a0 + h * h);
  vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130. * dot(m, g);
}

vec3 paper(vec2 p){
  // the weather sits a little behind the page: it scrolls at a third of the speed
  vec2 q = vec2(p.x, p.y + uScroll * .34) / 1000.;
  float t = uTime;
  vec2 bend = vec2(sn(q * .7 + vec2(0., t * .016)), sn(q * .7 + vec2(7.3, -t * .013)));

  vec3 c = vec3(.953, .945, .925);
  float cool = smoothstep(-.25, .95, sn(q * .62 + bend * .35 + vec2(-t * .014, 3.1)));
  float warm = smoothstep(-.1, 1., sn(q * .55 - bend * .3 + vec2(t * .011, 11.7)));
  vec3 coolCol = mix(uCool, uTintCol, uTint);
  c = mix(c, uWarm, warm * uWarmAmt);
  c = mix(c, coolCol, cool * mix(uCoolAmt, 1., uTint * .5));

  // pressure field; the cursor is a small high-pressure zone the lines flow around
  float d = length(p - uPtr) / 210.;
  float near = exp(-d * d) * uTouch;
  float h = sn(q * .85 + bend * .28 + vec2(-t * .010, t * .006)) + .32 * sn(q * 1.9 + bend * .4 - vec2(t * .014, 0.)) + near * .3;
  float v = h * 6.5;
  float w = max(fwidth(v), 1e-4);
  float line = 1. - smoothstep(.55, 1.45, abs(fract(v - .5) - .5) / w);
  line *= smoothstep(.55, .12, w);                                   // never clot where lines crowd
  float gust = smoothstep(.15, .95, sn(q * .9 + vec2(-t * .085, t * .03)));
  float edge = mix(.55, 1., smoothstep(.12, .5, abs(p.x / uRes.x - .5)));  // quieter behind the text
  float ink = (.085 + gust * .2) * edge * uLines + near * .24;
  vec3 lineCol = mix(vec3(.20, .33, .50), mix(vec3(.03, .42, .85), uTintCol * .55, uTint * .6), max(gust, near));
  c = mix(c, lineCol, line * ink);
  return c;
}

float stars(vec2 p, float cell, float keep, float size){
  vec2 g = p / cell, id = floor(g);
  float r = hash(id);
  if (r < keep) return 0.;
  vec2 at = .2 + .6 * vec2(hash(id + 3.7), hash(id + 9.1));
  float d = length((g - at - id) * cell);
  float tw = .55 + .45 * sin(uTime * (.6 + 1.7 * hash(id + 5.5)) + r * 80.);
  return smoothstep(size, 0., d) * tw * (.45 + .55 * hash(id + 1.3));
}

vec3 night(vec2 p){
  float y = p.y / uRes.y, t = uTime;
  vec2 q = p / 1000.;
  vec3 c = mix(vec3(.043, .106, .2), vec3(.07, .19, .36), smoothstep(.3, 1.1, y));
  float n = sn(vec2(q.x * 1.1 + t * .022, t * .017));
  float band = (y - .66 - n * .13) / .24;
  float rays = .62 + .38 * sn(vec2(q.x * 5. + n * 1.6 - t * .03, q.y * .5 + t * .05));
  vec3 glow = mix(vec3(.05, .36, .78), vec3(.16, .60, .70), smoothstep(-.6, .8, sn(q * .8 + t * .02)));
  c += glow * exp(-band * band) * rays * .27;

  float up = smoothstep(1., .35, y);
  vec2 s = vec2(p.x, p.y + uScroll * .12);
  float near = exp(-pow(length(p - uPtr) / 190., 2.)) * uTouch;
  float st = stars(s, 74., .5, 1.7) + .6 * stars(s + 31., 38., .62, 1.15);
  c += vec3(.80, .90, 1.) * st * (.35 + .65 * up) * (1. + near * 1.6);
  c += vec3(.06, .17, .32) * near * .5;

  // one shooting star about every eleven seconds
  float k = floor(t / 11.), f = fract(t / 11.) * 11. / 1.15;
  if (f < 1.) {
    vec2 a = vec2((.15 + .6 * hash(vec2(k, 2.))) * uRes.x, (.06 + .2 * hash(vec2(k, 8.))) * uRes.y);
    vec2 dir = normalize(vec2(1., .34)), head = a + dir * f * 460., r = p - head;
    float along = -dot(r, dir), off = abs(dot(r, vec2(-dir.y, dir.x)));
    float tail = step(0., along) * exp(-along / 70.) * smoothstep(1.5, .2, off);
    c += vec3(.8, .92, 1.) * tail * sin(f * 3.14159) * .9;
  }
  return c;
}

void main(){
  vec2 p = (gl_FragCoord.xy - uOrigin) / uDpr;
  p.y = uRes.y - p.y;
  vec3 c = uNight > .5 ? night(p) : paper(p);
  c += (hash(gl_FragCoord.xy + fract(uTime) * 61.) - .5) * (uNight > .5 ? .010 : .014);   // grain: no banding
  o = vec4(c, 1.);
}`;

const UNIFORMS = [
  "uRes", "uOrigin", "uDpr", "uTime", "uScroll", "uNight", "uLines", "uCoolAmt", "uWarmAmt",
  "uTouch", "uTint", "uPtr", "uCool", "uWarm", "uTintCol",
] as const;

type Surface = {
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  night: boolean;
  tint: string | null;
  visible: boolean;
  w: number;
  h: number;
  now: Mood;
  drawn: boolean;
};

const copy = (m: Mood): Mood => ({ ...m, cool: [...m.cool], warm: [...m.warm] });
const softened = (hex: string) => rgb(hex).map((v) => v * 0.34 + 0.66) as RGB;

/** Colour the whole page's light (hovering a project does this); null lets it fade back. */
let hoverTint: string | null = null;
export const setAirTint = (hex: string | null) => {
  hoverTint = hex;
};

class Renderer {
  private gl: WebGL2RenderingContext | null = null;
  private canvas = document.createElement("canvas");
  private at = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  private surfaces = new Set<Surface>();
  private still = document.documentElement.classList.contains("reduced");
  private state: "off" | "linking" | "ready" | "failed" = "off";
  private ticking = false;
  private time = 40;
  private scroll = 0;
  private gust = 0;
  private quality = 1;
  private slow = 0;
  private frames = 0;
  private pointer = { x: -999, y: -999, tx: -999, ty: -999, on: 0, target: 0 };
  private tint = { amount: 0, color: [1, 1, 1] as RGB };

  constructor() {
    if (this.still || !matchMedia("(pointer: fine)").matches) return;
    addEventListener(
      "pointermove",
      (e) => {
        const p = this.pointer;
        if (!p.target && p.on < 0.02) [p.x, p.y] = [e.clientX, e.clientY];
        [p.tx, p.ty, p.target] = [e.clientX, e.clientY, 1];
      },
      { passive: true },
    );
    document.documentElement.addEventListener("pointerleave", () => (this.pointer.target = 0));
  }

  add(s: Surface) {
    this.surfaces.add(s);
    this.start();
    this.wake();
  }
  remove(s: Surface) {
    this.surfaces.delete(s);
  }

  /** Compiles once, in the background where the browser allows it. */
  private start() {
    if (this.state !== "off") return;
    const gl = this.canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) {
      this.state = "failed";
      return;
    }
    this.gl = gl;
    this.state = "linking";
    const parallel = gl.getExtension("KHR_parallel_shader_compile");
    const program = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(program, sh);
    }
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program);
    const check = () => {
      if (gl.isContextLost()) return;
      if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return void requestAnimationFrame(check);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        this.state = "failed"; // the CSS gradient stays
        return;
      }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      UNIFORMS.forEach((u) => (this.at[u] = gl.getUniformLocation(program, u)));
      this.state = "ready";
      this.scroll = scrollY;
      // one picture for each surface up front, so none of them has to set itself up mid-scroll
      if (!this.still) this.surfaces.forEach((s) => this.paint(s, 1));
      this.wake();
    };
    check();
    this.canvas.addEventListener("webglcontextlost", () => {
      this.state = "failed";
      this.surfaces.forEach((s) => (s.canvas.dataset.live = "false"));
    });
  }

  /** Called whenever something may need drawing; the loop puts itself to sleep when nothing is visible. */
  wake() {
    if (this.state !== "ready") return;
    if (this.still) {
      this.surfaces.forEach((s) => this.paint(s, 1));
      return;
    }
    if (this.ticking) return;
    this.ticking = true;
    this.slow = this.frames = 0;
    gsap.ticker.add(this.tick);
  }

  private tick = (_: number, delta: number) => {
    const live = [...this.surfaces].filter((s) => s.visible);
    if (!live.length || this.state !== "ready") {
      gsap.ticker.remove(this.tick);
      this.ticking = false;
      return;
    }
    const dt = Math.min(delta, 60) / 1000;
    const ease = (rate: number) => 1 - Math.exp(-dt * rate);

    // scrolling stirs the wind
    const moved = Math.min(90, Math.abs(scrollY - this.scroll));
    this.scroll = scrollY;
    this.gust += (moved / 11 - this.gust) * ease(moved > this.gust * 11 ? 6 : 1.6);
    this.time += dt * (1 + this.gust) * (live.find((s) => !s.night)?.now.wind ?? 1);

    const p = this.pointer;
    p.x += (p.tx - p.x) * ease(5);
    p.y += (p.ty - p.y) * ease(5);
    p.on += (p.target - p.on) * ease(3);

    const want = hoverTint ?? live.find((s) => s.tint)?.tint ?? null;
    this.tint.amount += ((want ? (hoverTint ? 0.8 : 0.5) : 0) - this.tint.amount) * ease(3);
    if (want) {
      const to = softened(want);
      const k = this.tint.amount < 0.03 ? 1 : ease(4);
      this.tint.color = this.tint.color.map((v, i) => v + (to[i] - v) * k) as RGB;
    }

    // a machine that cannot keep up gets a softer picture, not a slower page
    this.frames++;
    if (delta > 24) this.slow++;
    if (this.frames === 90) {
      if (this.slow > 30 && this.quality > 0.5) this.quality -= 0.25;
      this.frames = this.slow = 0;
    }
    live.forEach((s) => this.paint(s, ease(1.8)));
  };

  private paint(s: Surface, k: number) {
    const gl = this.gl;
    if (!gl || !s.w || !s.h) return;

    // ease toward the mood of whichever block holds the screen
    if (!s.night) {
      let mood: Mood = MOODS[s.host.dataset.air as MoodName] ?? MOODS.morning;
      s.host.querySelectorAll<HTMLElement>("[data-air]").forEach((el) => {
        if (el.getBoundingClientRect().top < innerHeight * 0.6) mood = MOODS[el.dataset.air as MoodName] ?? mood;
      });
      const n = s.now;
      const f = s.drawn ? k : 1;
      for (const key of ["coolAmt", "warmAmt", "lines", "wind"] as const) n[key] += (mood[key] - n[key]) * f;
      for (const key of ["cool", "warm"] as const) for (let i = 0; i < 3; i++) n[key][i] += (mood[key][i] - n[key][i]) * f;
    }

    const dpr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2_400_000 / (s.w * s.h))) * this.quality;
    const w = Math.max(1, Math.round(s.w * dpr));
    const h = Math.max(1, Math.round(s.h * dpr));
    if (s.canvas.width !== w || s.canvas.height !== h) {
      s.canvas.width = w;
      s.canvas.height = h;
    }
    const c = this.canvas;
    if (c.width < w || c.height < h) {
      c.width = Math.max(c.width, w);
      c.height = Math.max(c.height, h);
    }
    const oy = c.height - h; // painted into the top-left corner, where drawImage reads it
    gl.viewport(0, oy, w, h);
    const box = s.canvas.getBoundingClientRect();
    // only the strip on screen, and a little beyond it for the next bit of scrolling
    const near = s.drawn && s.visible && !this.still;
    const top = near ? Math.max(0, Math.min(h - 1, Math.floor((-box.top - 160) * dpr))) : 0;
    const bottom = near ? Math.max(top + 1, Math.min(h, Math.ceil((innerHeight - box.top + 160) * dpr))) : h;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, c.height - bottom, w, bottom - top);
    const a = this.at;
    gl.uniform2f(a.uRes, s.w, s.h);
    gl.uniform2f(a.uOrigin, 0, oy);
    gl.uniform1f(a.uDpr, dpr);
    gl.uniform1f(a.uTime, this.time);
    gl.uniform1f(a.uScroll, this.still ? 0 : -s.host.getBoundingClientRect().top);
    gl.uniform1f(a.uNight, s.night ? 1 : 0);
    gl.uniform1f(a.uLines, s.now.lines);
    gl.uniform1f(a.uCoolAmt, s.now.coolAmt);
    gl.uniform1f(a.uWarmAmt, s.now.warmAmt);
    gl.uniform1f(a.uTouch, this.pointer.on);
    gl.uniform1f(a.uTint, this.tint.amount);
    gl.uniform2f(a.uPtr, this.pointer.x - box.left, this.pointer.y - box.top);
    gl.uniform3fv(a.uCool, s.now.cool);
    gl.uniform3fv(a.uWarm, s.now.warm);
    gl.uniform3fv(a.uTintCol, this.tint.color);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    s.ctx.drawImage(c, 0, top, w, bottom - top, 0, top, w, bottom - top);
    if (!s.drawn) {
      s.drawn = true;
      s.canvas.dataset.live = "true";
    }
  }
}

let shared: Renderer | null = null;

/** Fills its (isolated, positioned) parent. `tint` colours the light, e.g. with a project's accent. */
export function Atmosphere({ tone = "paper", tint = null }: { tone?: "paper" | "night"; tint?: string | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const surfaceRef = useRef<Surface | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement?.parentElement;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !host || !ctx) return;
    const s: Surface = { host, canvas, ctx, night: tone === "night", tint: null, visible: false, w: 0, h: 0, now: copy(MOODS.morning), drawn: false };
    surfaceRef.current = s;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const begin = () => {
      clearTimeout(timer);
      removeEventListener("scroll", begin);
      shared ??= new Renderer();
      shared.add(s);
    };
    const stop = whenPageReady(() => {
      // on Home this waits below the fold: leave the card's entrance the whole machine
      if (location.pathname !== "/" || scrollY > 10 || shared) return begin();
      addEventListener("scroll", begin, { passive: true, once: true });
      timer = setTimeout(begin, 5000); // the card has landed and the land is built by now
    });

    const ro = new ResizeObserver(() => {
      s.w = canvas.clientWidth;
      s.h = canvas.clientHeight;
      if (s.drawn) shared?.wake();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
      if (s.visible) shared?.wake();
    });
    io.observe(canvas);

    return () => {
      stop();
      clearTimeout(timer);
      removeEventListener("scroll", begin);
      ro.disconnect();
      io.disconnect();
      shared?.remove(s);
    };
  }, [tone]);

  useEffect(() => {
    if (surfaceRef.current) surfaceRef.current.tint = tint;
  }, [tint]);

  return (
    <div className={`air air--${tone}`} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
