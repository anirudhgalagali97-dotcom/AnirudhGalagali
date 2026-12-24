"use client";

/**
 * "The opening": Home seen from inside the cut-out on the card. Sheets of paper frame the screen, each cut
 * a little wider than the one below it, down to clear air in the middle where the card and the words are.
 *
 * Until the card lands everything is plain white paper. The landing (dent.ts) springs the sheets open and
 * colour floods out from under the card. The sheets lie at real depths: they part as the pointer moves.
 * One full-screen shader draws all of it; without WebGL 2 the CSS gradient behind the canvas remains.
 */

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { introCovers, whenHeroReady } from "@/components/experience/lifecycle";
import { dent } from "./dent";

const LATEST = 3200; // ms after the hero starts by which the paper opens, card or no card

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes, uLook; // where the viewer leans, -1 to 1
uniform float uTime, uFlood; // how far the colour has run
uniform float uOpen[5]; // how far each sheet has sprung open, deepest first
uniform vec4 uCard; // centre and width in pixels, tilt
uniform vec4 uDent; // hole, sag, shock wave: how far out and how high

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float unit(){ return min(uRes.y, uRes.x * 1.5); } // pixels to one unit
const vec2 SUN = vec2(.62, .78); // toward the light

float outline(vec2 q, float r){ // distance to the card, in card widths
  vec2 p = (q - uCard.xy) / uCard.z;
  float c = cos(uCard.w), s = sin(uCard.w);
  p = abs(vec2(c * p.x + s * p.y, c * p.y - s * p.x)) - vec2(.5, .302) + r;
  return length(max(p, 0.)) + min(max(p.x, p.y), 0.) - r;
}

// How far out a point is, bent so that its level lines run like cut paper. A sheet covers all above its level
float field(vec2 p, float i){
  vec2 half_ = uRes / unit() * .5;
  float narrow = smoothstep(.75, .42, half_.x), t = uTime;
  vec2 v = p / half_ * vec2(mix(1.10, .84, narrow), mix(1., .98, narrow));
  float r = pow(pow(abs(v.x), 3.2) + pow(abs(v.y), 3.2), .3125);
  // it opens toward the light, off the upper right corner; the sheets gather upper left and lower right
  r -= dot(v, mix(vec2(.23, mix(-.035, .15, smoothstep(-.7, .7, v.y))), vec2(.10, .12), narrow)) + v.x * v.y * mix(.27, .20, narrow);
  float k = i * .55;
  float n = .50 * sin(p.x * 3.3 + p.y * 2.6 + 1.9 + k + t * .13)
          + .34 * sin(p.y * 5.1 - p.x * 3.3 + 2.2 - k * .9 - t * .11)
          + .16 * sin(p.x * 7.9 + p.y * 3.7 + .4 + k * 1.3 + t * .17);
  return r + n * mix(.150, .085, narrow);
}
float level(int i){
  float at = i == 0 ? .905 : i == 1 ? .950 : i == 2 ? 1.045 : i == 3 ? 1.165 : 1.300;
  return at - (1. - uOpen[i]) * (.30 - .02 * float(i));
}

void main(){
  vec2 q = gl_FragCoord.xy, uv = q / uRes;
  float d = outline(q, .05);
  float x = (d - uDent.z * 1.7) * 4.4, ring = exp(-x * x) * uDent.w;
  vec2 p = (q - uRes * .5) / unit(), from = p - (uCard.xy - uRes * .5) / unit();
  float px = 1. / unit();
  // the edge of the colour, a little ragged like ink in paper
  float reach = length(from) + .035 * sin(from.x * 9. + 1.) + .030 * sin(from.y * 11. - from.x * 4.) + (hash(q) - .5) * .02;
  vec3 blank = mix(vec3(.900, .930, .975), vec3(.985, .990, 1.), uv.y * .6 + uv.x * .4);

  // ---- clear air at the bottom of the cut
  vec2 deepP = p + uLook * .010;
  vec2 far_ = deepP - uRes / unit() * vec2(.40, .46);
  vec3 air = mix(vec3(.330, .745, 1.), vec3(.600, .890, 1.), smoothstep(-.45, .40, deepP.y + deepP.x * .40));
  air = mix(air, vec3(.940, .990, 1.), .92 * exp(-dot(far_, far_) * 2.6));
  air = mix(air, vec3(1., .930, .720), .95 * exp(-dot(far_, far_) * 6.));
  air = mix(air, vec3(1., .830, .560), .80 * exp(-dot(far_, far_) * 22.));
  // sunbeams, slow and very soft
  vec2 ray = deepP - uRes / unit() * vec2(.56, .62);
  float ang = atan(ray.y, ray.x);
  float beams = .5 + .5 * sin(ang * 17. + uTime * .10) * sin(ang * 7.3 - uTime * .07 + 1.);
  air += (vec3(1., .985, .93) - air) * smoothstep(.45, 1., beams) * .42 * exp(-length(ray) * .75);
  float wet = smoothstep(.10, -.10, reach - uFlood * 1.9);
  vec3 col = mix(blank, air, wet);

  // ---- the sheets, deepest first; each drops its shadow on what is already there
  for (int i = 0; i < 5; i++) {
    float k = float(i), up = k + 1.;
    vec2 at = p - uLook * .0085 * up + from * ring * .10; // nearer sheets move further
    float cut = level(i), f = field(at, k) - cut;
    if (f < -.32) continue; // too far from this sheet even for its shadow
    bool rim = f < .32; // well inside it, there is nothing but paper
    vec2 g = rim ? vec2(field(at + vec2(.004, 0.), k), field(at + vec2(0., .004), k)) - cut - f : vec2(.004);
    float slope = max(length(g) / .004, .4);
    float e = f / slope; // distance inside the sheet
    float wetHere = smoothstep(.10, -.10, reach - uFlood * 1.9 + .05 * up);

    if (rim) {
      float far = (field(at + SUN * .066, k) - cut) / slope, close = (field(at + SUN * .012, k) - cut) / slope;
      float soft = smoothstep(-.062, .050, far), hard = smoothstep(-.012, .010, close);
      // shadows keep the colour of the paper they fall on
      vec3 tone = mix(vec3(.45, .70, .96), vec3(.96, .58, .50), smoothstep(-.05, .25, col.r - col.b));
      tone = mix(vec3(.70, .78, .90), tone, wetHere);
      col = mix(col, col * tone, soft * .74);
      col = mix(col, col * tone, hard * .42);
    }

    vec3 a, b; // at the light, and away from it
    if (i == 0)      { a = vec3(1., .860, .470);    b = vec3(1., .500, .390); } // the one warm sheet: sunlight on the rim
    else if (i == 1) { a = vec3(.985, .995, 1.);    b = vec3(.800, .935, 1.); }
    else if (i == 2) { a = vec3(.660, .900, 1.);    b = vec3(.430, .790, 1.); }
    else if (i == 3) { a = vec3(.330, .730, 1.);    b = vec3(.150, .570, 1.); }
    else             { a = vec3(.130, .520, 1.);    b = vec3(.030, .330, .910); }
    vec3 it = mix(b, a, clamp(uv.y * .55 + uv.x * .45 + .05, 0., 1.));
    it = mix(blank * (1. - .012 * (4. - k)), it, wetHere);
    it *= 1. + .05 * smoothstep(.10, 0., e); // a touch brighter toward the cut
    it += (hash(floor(q * .8) + k * 7.) - .5) * .014; // paper has a tooth
    float faces = .5 - .5 * dot(normalize(g + 1e-6), SUN);
    it += (1. - it) * smoothstep(.0042, .0008, e) * (.30 + .70 * faces) * .9; // the cut edge catches the light
    col = mix(col, it, smoothstep(-px, px, e));
  }

  // ---- the card floats over it all: only a shadow, far below
  float high = uDent.x * (1. - smoothstep(-.14, .20, outline(q + vec2(.022, .060) * uCard.z, .12)));
  float near = uDent.x * (1. - smoothstep(-.03, .055, outline(q + vec2(.006, .014) * uCard.z, .06)));
  vec3 under = mix(vec3(.62, .72, .88), vec3(.16, .44, .86), wet);
  col = mix(col, col * under, 1. - (1. - high * .50) * (1. - near * .34));
  col += (1. - col) * ring * .55;
  col += (hash(q * .37 + .2) - .5) / 110.;
  o = vec4(col, 1.);
}`;

function build(gl: WebGL2RenderingContext) {
  const p = gl.createProgram();
  if (!p) return null;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(p, sh);
    gl.deleteShader(sh);
  }
  gl.bindAttribLocation(p, 0, "a");
  gl.linkProgram(p);
  if (gl.getProgramParameter(p, gl.LINK_STATUS)) return p;
  if (!gl.isContextLost()) console.warn("[opening]", gl.getProgramInfoLog(p));
  return null;
}

export function Opening({ className, paused = false }: { className?: string; paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const wakeRef = useRef<() => void>(() => {});
  const riseRef = useRef<() => void>(() => {});
  const doneRef = useRef(false); // the paper is open
  const [life, setLife] = useState(0); // one more each time the browser hands back a lost WebGL context

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) wakeRef.current();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onLost = (e: Event) => {
      e.preventDefault();
      canvas.style.opacity = "0";
    };
    const onRestored = () => setLife((n) => n + 1);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
    if (!canvas || !gl) return;
    const program = build(gl);
    if (!program) return;
    const reduced = document.documentElement.classList.contains("reduced");

    const tri = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tri);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);
    gl.enable(gl.SCISSOR_TEST);
    const at = (n: string) => gl.getUniformLocation(program, n);
    const loc = { res: at("uRes"), time: at("uTime"), flood: at("uFlood"), open: at("uOpen"), look: at("uLook"), card: at("uCard"), dent: at("uDent") };

    const done = reduced || doneRef.current;
    const s = { flood: done ? 1 : 0 };
    const up = Array.from({ length: 5 }, () => ({ v: done ? 1 : 0 }));
    const ups = new Float32Array(5);
    const aim = { x: 0, y: 0, on: 0 };
    const now = { x: 0, y: 0, on: 0 };
    let time = 12;
    let last = performance.now();
    let frame = 0;
    let running = true;
    let hidden = !done && introCovers(); // behind the loading paper one still picture is enough
    // everything here is soft, so a machine that can't keep up simply draws fewer pixels
    const phone = Math.min(screen.width, screen.height) < 768;
    let sharp = 1;
    let slow = 0;
    let counted = 0;
    let skipped = 0;

    const paint = () => {
      const px = canvas.width / Math.max(1, canvas.clientWidth);
      gl.viewport(0, 0, canvas.width, canvas.height);
      // About slides up over it: what that already covers isn't drawn
      const open = scrollY < innerHeight ? Math.max(innerHeight, 480) - scrollY + 220 : Infinity;
      const covered = Math.max(0, Math.round(canvas.height - open * px));
      gl.scissor(0, covered, canvas.width, canvas.height - covered);
      gl.uniform2f(loc.res, canvas.width, canvas.height);
      gl.uniform1f(loc.time, time);
      gl.uniform1f(loc.flood, s.flood);
      up.forEach((u, i) => (ups[i] = u.v));
      gl.uniform1fv(loc.open, ups);
      // without a pointer the view drifts a little by itself
      const drift = 1 - now.on;
      gl.uniform2f(
        loc.look,
        (now.x * 2 - 1) * now.on + Math.sin(time * 0.31) * 0.5 * drift,
        (1 - now.y * 2) * now.on + Math.cos(time * 0.23) * 0.4 * drift,
      );
      gl.uniform4f(loc.card, dent.x * px, canvas.height - dent.y * px, Math.max(1, dent.w * px), dent.tilt);
      const swell = dent.wave > 0 && dent.wave < 1 ? 0.55 * (1 - dent.wave) ** 1.5 : 0;
      gl.uniform4f(loc.dent, dent.press, dent.sag, dent.wave, swell);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75) * sharp;
      const w = Math.max(1, Math.min(3200, Math.round(canvas.clientWidth * dpr)));
      const h = Math.max(1, Math.min(3200, Math.round(canvas.clientHeight * dpr)));
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
    };
    const draw = (t: number) => {
      frame = 0;
      if (!running || document.hidden || pausedRef.current) return;
      const dt = Math.min(Math.max(0, t - last), 100) / 1000;
      last = t;
      time += dt;
      if (!doneRef.current && dent.press > 0.02) riseRef.current(); // the card has hit
      const k = 1 - Math.exp(-dt * 2.6);
      now.x += (aim.x - now.x) * k;
      now.y += (aim.y - now.y) * k;
      now.on += (aim.on - now.on) * k;
      // (a phone saving power runs at 30 frames a second: that costs one step, not two)
      if (sharp > 0.5) {
        if (dt > (sharp < 1 ? 0.04 : 0.024)) slow++;
        if (++counted === 45) {
          if (slow > 24) {
            sharp *= 0.7;
            resize();
          }
          slow = counted = 0;
        }
      }
      frame = requestAnimationFrame(draw);
      // once it is open it only drifts, so the slowest machines draw it every third frame and leave the rest to the card
      if (sharp < 0.5 && doneRef.current && ++skipped % 3) return;
      paint();
    };
    const wake = () => {
      if (frame || !running || reduced || hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    wakeRef.current = wake;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      aim.x = e.clientX / innerWidth;
      aim.y = e.clientY / innerHeight;
      if (!aim.on) [now.x, now.y] = [aim.x, aim.y];
      aim.on = 1;
    };
    if (!reduced) addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", wake);
    // resizing clears the canvas, so repaint in the same frame
    const ro = new ResizeObserver(() => {
      resize();
      paint();
    });
    ro.observe(canvas);
    resize();
    paint();
    wake();
    if (reduced) dent.changed = () => !pausedRef.current && paint();
    canvas.style.opacity = "1";

    let tl: gsap.core.Timeline | null = null;
    let late: ReturnType<typeof setTimeout> | undefined;
    /** The landing springs the sheets open, the deepest first, and lets the colour run. */
    const rise = () => {
      if (tl) return;
      clearTimeout(late);
      tl = gsap
        .timeline()
        .to(up, { v: 1, duration: 1.5, ease: "back.out(1.7)", stagger: 0.05 }, 0)
        .to(s, { flood: 1, duration: 1.9, ease: "power2.out" }, 0.04)
        .add(() => void (doneRef.current = true));
    };
    riseRef.current = rise;
    const stopWait = done
      ? () => {}
      : whenHeroReady(() => {
          hidden = false;
          wake();
          late = setTimeout(rise, LATEST); // no card to wait for (it is only a picture, or very slow)
        });

    return () => {
      running = false;
      dent.changed = null;
      cancelAnimationFrame(frame);
      stopWait();
      clearTimeout(late);
      tl?.kill();
      ro.disconnect();
      removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", wake);
      gl.deleteBuffer(tri);
      gl.deleteProgram(program);
    };
  }, [life]);

  return (
    <div className={className} style={{ background: "radial-gradient(70% 70% at 50% 50%, #dff5ff 40%, #8fd3ff 70%, #2f8cff)" }}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700" />
    </div>
  );
}
