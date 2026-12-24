"use client";

/**
 * "Idea to life": one landscape that is a contour drawing at the top of the screen and a solid model,
 * cut from stacked layers, at the bottom. It fills the screen behind Home (see experience.tsx).
 *
 * The height map is painted once on the GPU. A grid lifts itself by it, more the nearer it is, and the
 * fragment shader cuts the layers, casts their shadows and draws the lines. When the card lands,
 * `uBuild` runs outward from under it: the plan view tips into perspective and the drawing turns solid.
 * The whole picture is also a wall: the card presses its shape into it (dent.ts), and the surface around
 * the card is dragged in with it, lines and all.
 * Without WebGL 2 (or float targets) the CSS gradient behind the canvas remains.
 */

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { introCovers, whenHeroReady } from "@/components/experience/lifecycle";
import { dent } from "./dent";

const HALF_W = 13; // the map spans x -13 to 13
const Z0 = -16; // and z -16 (far) to 6 (near)
const Z1 = 6;
const IMPACT = 1.95; // seconds from the hero's start to the card landing (hero.tsx)
// for phones that can't keep up (see `draw`):
const ROUGH = 0.6; // share of the pixels' width and height drawn while something moves
const REST = 300; // ms between pictures while nothing does: only a slow breeze runs through the lines

const MAP_VERT = `#version 300 es
in vec2 a; out vec2 v; void main(){ v = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

const MAP_FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float land(vec2 p){
  vec2 q = p * .34 + vec2(3.7, 8.2);
  q += .55 * vec2(noise(q * .9 + 4.1), noise(q * .9 + 17.3));
  float h = noise(q) * .62 + noise(q * 2.03 + 9.1) * .27 + noise(q * 4.1 + 3.3) * .11;
  h = smoothstep(.16, .86, h);
  // hills gather at the sides, a valley runs through the middle under the words
  h *= mix(.62, 1.12, smoothstep(.6, 5.5, abs(p.x + .3)));
  return h;
}
void main(){
  vec2 p = vec2(mix(-${HALF_W}., ${HALF_W}., v.x), mix(${Z0}., ${Z1}., v.y));
  float e = .02;
  float h = land(p);
  float coarse = floor(h * 512.) / 512.; // height in two parts: half floats alone leave the lines jagged
  o = vec4(coarse, (land(p + vec2(e, 0.)) - land(p - vec2(e, 0.))) / (2.*e), (land(p + vec2(0., e)) - land(p - vec2(0., e))) / (2.*e), h - coarse);
}`;

const COMMON = `
const float H = 2.1; // height of the finished model
uniform highp sampler2D uMap; // phones read textures at low precision unless told otherwise
uniform float uBuild;
uniform vec2 uRes;
uniform vec4 uCard; // centre and width in pixels, tilt
uniform vec4 uDent; // hole, sag, shock wave: how far out and how high
vec2 uvOf(vec2 p){ return vec2((p.x + ${HALF_W}.) / ${HALF_W * 2}., (p.y - (${Z0}.)) / ${Z1 - Z0}.); }
float heightAt(vec2 p, float lod){ vec4 m = textureLod(uMap, uvOf(p), lod); return m.r + m.a; }
// 0 = still a drawing, 1 = built: solid toward the viewer, and only where the wave has passed
float front(vec2 p){ return uBuild * 15. - length((p - vec2(0., -.6)) * vec2(.8, 1.)); }
float solid(vec2 p){ return smoothstep(-3.9, .5, p.y + .35 * sin(p.x * .55 + 1.)) * smoothstep(0., 2.6, front(p)); }
// ---- the dent, on the screen itself; distances in card widths
vec2 cardSpace(vec2 q){
  vec2 p = (q - uCard.xy) / uCard.z;
  float c = cos(uCard.w), s = sin(uCard.w);
  return vec2(c * p.x + s * p.y, c * p.y - s * p.x);
}
float cardAt(vec2 q){ // distance to the card's outline
  vec2 p = abs(cardSpace(q)) - vec2(.5, .302) + .04;
  return length(max(p, 0.)) + min(max(p.x, p.y), 0.) - .04;
}
vec2 awayFromCard(vec2 q){ // the direction in which that distance grows
  vec2 p = cardSpace(q), e = abs(p) - vec2(.5, .302) + .04;
  vec2 g = min(e.x, e.y) > 0. ? normalize(e) : e.x > e.y ? vec2(1., 0.) : vec2(0., 1.);
  g *= vec2(p.x < 0. ? -1. : 1., p.y < 0. ? -1. : 1.);
  float c = cos(uCard.w), s = sin(uCard.w);
  return vec2(c * g.x - s * g.y, s * g.x + c * g.y);
}
vec2 sunk(float d){ // 0 on the flat wall, about 1 at the bottom of the hole; and how steeply that changes with d
  float t = clamp((d + .012) / .084, 0., 1.);
  float hole = 1. - t * t * (3. - 2. * t); // no edge: it eases out into the wall
  float sag = uDent.y * .5 * exp(-max(d, 0.) * 7.);
  vec2 s = vec2(uDent.x * hole * .5 + sag, -uDent.x * 3. * t * (1. - t) / .084 - (d > 0. ? 7. * sag : 0.));
  if (uDent.w > 0.) {
    float x = (d - uDent.z * 1.5) * 6.;
    float wave = exp(-x * x) * uDent.w;
    s += vec2(-wave, wave * 12. * x);
  }
  return s;
}`;

const VERT = `#version 300 es
precision highp float;
in vec2 a; // world x, z
uniform mat4 uCam;
out vec2 vP;
${COMMON}
void main(){
  vP = a;
  float h = heightAt(a, 0.);
  gl_Position = uCam * vec4(a.x, h * H * solid(a), a.y, 1.);
  // what sinks also shrinks toward the card, as anything further away does
  if (gl_Position.w > 0. && uDent.x + uDent.y > .001) {
    vec2 q = (gl_Position.xy / gl_Position.w * .5 + .5) * uRes;
    q = uCard.xy + (q - uCard.xy) * (1. - .34 * sunk(cardAt(q)).x);
    gl_Position.xy = (q / uRes * 2. - 1.) * gl_Position.w;
  }
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vP; out vec4 o;
uniform vec3 uLamp; // world x, z and strength
uniform float uTime;
uniform vec2 uSteps; // shadow samples, and how far apart
uniform float uFine; // pixels here per pixel at full sharpness, so lines keep their width when there are fewer
${COMMON}
const float LAYERS = 15.;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float stroke(float f, float w, float px){ // distance to the nearest whole number, in pixels
  float d = abs(fract(f - .5) - .5) / px;
  return 1. - smoothstep(w, w + 1.1, d);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec4 m = texture(uMap, uvOf(vP));
  float h = m.r + m.a, f = h * LAYERS, px = max(fwidth(f) * uFine, 1e-4);
  float s = solid(vP);
  vec2 g = m.yz;
  // most of the screen is only one of the two, so only that one is worked out
  float built = smoothstep(.02, .62, s);
  float lamp = exp(-dot(vP - uLamp.xy, vP - uLamp.xy) * .55) * uLamp.z;
  float steady = smoothstep(.003, .014, px); // on a plateau a line has no clear place, so it fades
  float fine = stroke(f, .15, px) * steady;
  vec3 drawing = vec3(0.), model = vec3(0.);

  // ------------------------------------------------ the drawing: ink on midnight, warm air at the right
  if (built < 1.) {
  float aspect = uRes.x / uRes.y;
  vec2 c = (uv - vec2(1.04, .74)) * vec2(clamp(aspect, 1.25, 1.8), 1.);
  vec3 paper = mix(vec3(.030, .055, .175), vec3(.050, .145, .440), smoothstep(-.1, 1.05, uv.x * .75 + (1. - uv.y) * .55));
  paper = mix(paper, vec3(.420, .160, .520), exp(-dot(c, c) * 3.2) * .55);
  paper = mix(paper, vec3(1., .470, .290), exp(-dot(c, c) * 13.) * .72);
  float wind = noise(vP * .55 + vec2(uTime * .10, -uTime * .04));
  float bold = stroke(f / 5., .55, px / 5.) * steady;
  float ink = fine * (.12 + .26 * wind * wind + .55 * lamp) + bold * (.16 + .2 * wind + .4 * lamp);
  drawing = paper + vec3(.10, .20, .46) * lamp * .35;
  drawing = mix(drawing, vec3(.62, .78, 1.), clamp(ink, 0., .9));
  }

  // ------------------------------------------------ the model: stacked layers in low light from the right
  if (built > 0.) {
  float sway = .16 * sin(uTime * .09);
  vec2 sun = normalize(vec2(.86 + sway * .3, -.50 + sway));
  float level = floor(f) / LAYERS;
  float shade = 0.;
  float jitter = hash(gl_FragCoord.xy * .71) * .5;
  for (float i = 0.; i < uSteps.x; i++) {
    float r = .035 + .052 * (i + jitter) * uSteps.y * (1. + i * uSteps.y * .34);
    if ((1.12 - level) * H < r * .92 - .015) break; // no hill is high enough to reach back from here
    float there = floor(heightAt(vP + sun * r, 0.) * LAYERS) / LAYERS;
    float over = (there - level) * H - r * .92;
    shade = max(shade, smoothstep(-.015, .060 + r * .16, over) * (1. - r * .30));
  }
  float open = h - heightAt(vP, 5.4); // ridges stand in the light, hollows do not
  vec3 n = normalize(vec3(-g.x * H * s, 1., -g.y * H * s));
  float face = clamp(dot(n, normalize(vec3(sun.x, .52, sun.y))), 0., 1.);
  float sunward = smoothstep(.74, 1.02, face) * (1. - shade);
  face = mix(face, .50, .30); // each layer is a flat sheet, so its tone stays even
  float light = clamp(face * 1.18 - .12 + open * .50, 0., 1.) * (1. - shade * .80);

  float t = clamp(level * 1.12, 0., 1.);
  vec3 deep = mix(vec3(.022, .050, .200), vec3(.060, .170, .560), t);
  vec3 lit = mix(vec3(.060, .220, .760), vec3(.180, .480, 1.), t);
  model = mix(deep, lit, smoothstep(.06, .74, light));
  // where the sun lands squarely it turns from blue to rose to amber
  float warm = sunward * smoothstep(-.35, .75, uv.x + t * .35);
  model = mix(model, vec3(.640, .340, .860), smoothstep(0., .45, warm) * .60);
  model = mix(model, vec3(1., .560, .400), smoothstep(.22, .85, warm) * .85);
  model *= 1. + .20 * (fract(f) - .5) * smoothstep(.30, .06, px); // each sheet lightens up to its own edge
  // cut edges: bright toward the sun, dark away from it
  float toward = dot(-normalize(g + 1e-5), sun);
  float cut = stroke(f, .5, px) * smoothstep(9., 1.5, px * 26.) * steady;
  model = mix(model, mix(vec3(.30, .56, 1.), vec3(1., .80, .56), smoothstep(.2, .9, light + .2 * uv.x)), cut * smoothstep(-.1, .9, toward) * (1. - shade * .8) * .75);
  model *= 1. - cut * smoothstep(.1, -.9, toward) * .45;
  model += vec3(.10, .24, .62) * lamp * (.25 + .75 * max(0., 1. - shade)) * .55;
  }

  // ------------------------------------------------ one becomes the other
  vec3 col = mix(drawing, model, built);
  float ring = front(vP);
  col += vec3(.55, .72, 1.) * exp(-ring * ring * 1.6) * (.10 + .75 * fine) * step(uBuild, .999) * smoothstep(0., .08, uBuild);
  // the near edge falls into shade, so the last line of the headline stays clear
  col *= mix(.62, 1., smoothstep(-.05, .34, uv.y));
  // ------------------------------------------------ the dent, lit from the upper right like everything else
  vec2 q = gl_FragCoord.xy;
  float d = uDent.x + uDent.y > .001 ? cardAt(q) : 9.;
  if (d < (uDent.w > 0. ? 9. : .85)) { // further out the wall lies flat
    vec2 fall = sunk(d);
    float D = fall.x;
    vec2 slope = awayFromCard(q) * fall.y;
    const vec3 key = vec3(.50, .62, .60);
    float face2 = dot(normalize(vec3(slope * .13, 1.)), key) / key.z; // 1 on the flat wall
    col *= clamp(face2, .44, 1.7);
    col += vec3(.30, .44, .80) * max(face2 - 1., 0.) * .30; // the side that faces the light
    col *= 1. - .34 * clamp(D, 0., 1.); // less sky reaches the bottom
    float inside = (1. - smoothstep(-.004, .050, d)) * min(uDent.x, 1.);
    float under = smoothstep(-.05, .05, cardAt(q + key.xy * uCard.z * .045)); // the rim's own shadow, down into the hole
    col *= 1. - inside * (.46 + .34 * under);
  }
  col += (hash(gl_FragCoord.xy * .37 + .2) - .5) / 140.;
  o = vec4(col, 1.);
}`;

function link(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const p = gl.createProgram();
  if (!p) return null;
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(p, sh);
    gl.deleteShader(sh);
  }
  gl.bindAttribLocation(p, 0, "a");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.warn("[landscape]", gl.getProgramInfoLog(p));
    return null;
  }
  return p;
}

type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Camera basis plus its view-projection matrix (column-major). */
function camera(eye: V3, at: V3, tan: number, aspect: number) {
  const f = unit(sub(at, eye));
  const r = unit(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const near = 0.5;
  const far = 40;
  const A = (far + near) / (near - far);
  const B = (2 * far * near) / (near - far);
  const sx = 1 / (tan * aspect);
  const sy = 1 / tan;
  const [er, eu, ef] = [dot(r, eye), dot(u, eye), dot(f, eye)];
  const m = new Float32Array([
    r[0] * sx, u[0] * sy, -f[0] * A, f[0],
    r[1] * sx, u[1] * sy, -f[1] * A, f[1],
    r[2] * sx, u[2] * sy, -f[2] * A, f[2],
    -er * sx, -eu * sy, ef * A + B, -ef,
  ]);
  return { m, f, r, u };
}

export function Landscape({ className, paused = false }: { className?: string; paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const wakeRef = useRef<() => void>(() => {});
  const builtRef = useRef(false);
  const slowRef = useRef(false); // a phone that can't draw every frame in full
  const [life, setLife] = useState(0); // one more each time the browser hands back a lost WebGL context

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) wakeRef.current();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // phones drop WebGL when memory runs short or the app is switched: show the gradient, then rebuild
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
    const gl = canvas?.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
    if (!canvas || !gl) return;
    if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return;

    const reduced = document.documentElement.classList.contains("reduced");
    const mapper = link(gl, MAP_VERT, MAP_FRAG);
    const program = link(gl, VERT, FRAG);
    if (!mapper || !program) return;

    // ------------------------------------------------ the height map, painted once
    const mw = 1664;
    const mh = 1408;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 8, gl.RGBA16F, mw, mh);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const tri = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tri);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, mw, mh);
    gl.useProgram(mapper);
    gl.disable(gl.DEPTH_TEST);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.deleteFramebuffer(fbo);
    gl.deleteBuffer(tri);
    gl.deleteProgram(mapper);

    // ------------------------------------------------ the grid, lighter on phones; in columns, nearest row first,
    // so a narrow screen draws only the columns it can see and hidden ground is skipped early
    const phone = Math.min(screen.width, screen.height) < 768;
    const COLS = phone ? 230 : 380;
    const ROWS = phone ? 220 : 320;
    const pts = new Float32Array((COLS + 1) * (ROWS + 1) * 2);
    const idx = new Uint32Array(COLS * ROWS * 6);
    const coarse = new Uint32Array(phone ? idx.length / 4 : 0); // every other line of it
    for (let j = 0, k = 0; j <= ROWS; j++)
      for (let i = 0; i <= COLS; i++) {
        pts[k++] = mix(-HALF_W, HALF_W, i / COLS);
        pts[k++] = mix(Z0, Z1, j / ROWS);
      }
    for (let i = 0, k = 0; i < COLS; i++)
      for (let j = ROWS - 1; j >= 0; j--) {
        const a = j * (COLS + 1) + i;
        const b = a + COLS + 1;
        idx[k++] = a; idx[k++] = b; idx[k++] = a + 1;
        idx[k++] = a + 1; idx[k++] = b; idx[k++] = b + 1;
      }
    for (let i = 0, k = 0; k < coarse.length; i += 2)
      for (let j = ROWS - 2; j >= 0; j -= 2) {
        const a = j * (COLS + 1) + i;
        const b = a + (COLS + 1) * 2;
        coarse[k++] = a; coarse[k++] = b; coarse[k++] = a + 2;
        coarse[k++] = a + 2; coarse[k++] = b; coarse[k++] = b + 2;
      }
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, (idx.length + coarse.length) * 4, gl.STATIC_DRAW);
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, idx);
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, idx.byteLength, coarse);

    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.SCISSOR_TEST);
    gl.clearColor(0.04, 0.08, 0.2, 1);
    const at = (n: string) => gl.getUniformLocation(program, n);
    const loc = { cam: at("uCam"), res: at("uRes"), lamp: at("uLamp"), time: at("uTime"), fine: at("uFine"), steps: at("uSteps"), build: at("uBuild"), card: at("uCard"), dent: at("uDent") };

    // ------------------------------------------------ state
    const done = reduced || builtRef.current ? 1 : 0;
    const s = { build: done, tip: done };
    const aim = { x: 0.25, y: 0.1, on: 0 };
    const now = { x: 0.25, y: 0.1, on: 0 };
    let time = 0;
    let last = performance.now();
    let frame = 0;
    let running = true;
    let hidden = !done && introCovers(); // behind the loading paper one still picture is enough
    // a phone that can't keep up gets fewer pixels, once or twice, rather than a slow page
    let sharp = 1;
    let slow = 0;
    let counted = 0;
    let rough = false;
    let odd = false;
    let mark = 0; // the dent as last seen
    let movedAt = performance.now();
    let paintedAt = 0;
    const flight: number[] = []; // frame times while the card flies in

    const paint = () => {
      const aspect = canvas.width / canvas.height;
      const tan = Math.tan(((aspect < 1 ? 46 : 40) * Math.PI) / 360);
      // from a plan seen from above to the model seen from the side
      const eye: V3 = [now.x * 0.35, mix(10.4, aspect < 1 ? 7.6 : 6.3, s.tip) + now.y * 0.18, mix(1.4, 6.4, s.tip)];
      const cam = camera(eye, [now.x * 0.08, 0.2, mix(-1.4, -1.0, s.tip)], tan, aspect);
      // the cursor's place on the ground
      const d: V3 = [0, 1, 2].map((i) => cam.f[i] + cam.r[i] * now.x * tan * aspect + cam.u[i] * now.y * tan) as V3;
      const reach = (0.4 - eye[1]) / Math.min(d[1], -0.05);
      gl.viewport(0, 0, canvas.width, canvas.height);
      // About slides up over it: what that already covers isn't drawn (its corners are round, and scrolling runs a little ahead)
      const open = scrollY < innerHeight ? Math.max(innerHeight, 480) - scrollY + 220 : Infinity;
      const covered = Math.max(0, Math.round(canvas.height - (open * canvas.width) / Math.max(1, canvas.clientWidth)));
      gl.scissor(0, covered, canvas.width, canvas.height - covered);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(loc.cam, false, cam.m);
      gl.uniform2f(loc.res, canvas.width, canvas.height);
      gl.uniform3f(loc.lamp, eye[0] + d[0] * reach, eye[2] + d[2] * reach, now.on);
      gl.uniform1f(loc.time, time);
      gl.uniform1f(loc.fine, canvas.width / Math.max(1, canvas.clientWidth * Math.min(devicePixelRatio || 1, 1.5)));
      gl.uniform1f(loc.build, s.build);
      const px = canvas.width / Math.max(1, canvas.clientWidth);
      gl.uniform4f(loc.card, dent.x * px, canvas.height - dent.y * px, Math.max(1, dent.w * px), dent.tilt);
      const swell = dent.wave > 0 && dent.wave < 1 ? 0.3 * (1 - dent.wave) ** 1.5 : 0;
      gl.uniform4f(loc.dent, dent.press, dent.sag, dent.wave, swell);
      gl.uniform2f(loc.steps, rough ? 5 : 9, rough ? 1.8 : 1);
      // the furthest corner sets how wide the view can reach; the dent pulls in a little from beyond it
      const deepest = cam.f[1] * -eye[1] + cam.f[2] * (Z0 - eye[2]);
      const reachX = Math.min(HALF_W, (deepest * tan * aspect + Math.abs(eye[0])) * 1.35 + 0.6);
      const step = rough ? 2 : 1;
      const [half, perCol] = [Math.floor(COLS / 2 / step), (ROWS / step) * 6];
      const cols = Math.min(half, Math.ceil((reachX / (HALF_W * 2 * step)) * COLS) + 1);
      gl.drawElements(gl.TRIANGLES, cols * 2 * perCol, gl.UNSIGNED_INT, ((half - cols) * perCol + (rough ? idx.length : 0)) * 4);
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5) * sharp * (rough ? ROUGH : 1);
      // never past any real screen, whatever a browser makes of the layout
      const w = Math.max(1, Math.min(4096, Math.round(canvas.clientWidth * dpr)));
      const h = Math.max(1, Math.min(4096, Math.round(canvas.clientHeight * dpr)));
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
      if (phone && !slowRef.current && s.build === 0 && t - movedAt > 250) flight.push(dt);
      if (sharp > 0.6 && s.build === 1 && !slowRef.current) {
        if (dt > 0.03) slow++;
        if (++counted === 60) {
          if (slow > 40 && phone) slowRef.current = true;
          else if (slow > 40) {
            sharp *= 0.75;
            resize();
          }
          slow = counted = 0;
        }
      }
      const k = 1 - Math.exp(-dt * 3.2);
      now.x += (aim.x - now.x) * k;
      now.y += (aim.y - now.y) * k;
      now.on += (aim.on - now.on) * k;
      frame = requestAnimationFrame(draw);
      if (slowRef.current) {
        const seen = dent.x + dent.y + (dent.w + dent.press + dent.sag + dent.wave) * 9;
        if (!builtRef.current || Math.abs(seen - mark) > 0.02) movedAt = t;
        mark = seen;
        const moving = t - movedAt < 350;
        if (!moving && !rough && t - paintedAt < REST) return;
        if (moving !== rough) {
          rough = moving;
          resize();
        } else if (builtRef.current && (odd = !odd)) return; // on a flip the card comes first, the wall every other frame
      }
      paintedAt = t;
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
      aim.x = (e.clientX / innerWidth) * 2 - 1;
      aim.y = 1 - (e.clientY / innerHeight) * 2;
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
    if (phone && !done) {
      // once the first picture is through (it also compiles), time one more: reading a pixel waits for it
      const first = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const time = () => {
        if (!running || !hidden || !first || gl.isContextLost()) return; // the flight tells instead
        if (gl.getSyncParameter(first, gl.SYNC_STATUS) !== gl.SIGNALED) return void setTimeout(time, 30);
        gl.deleteSync(first);
        const from = performance.now();
        paint();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        slowRef.current = performance.now() - from > 16;
      };
      setTimeout(time, 30);
    }
    wake();
    if (reduced) dent.changed = () => !pausedRef.current && paint();
    canvas.style.opacity = "1";

    let tl: gsap.core.Timeline | null = null;
    const stopWait = done
      ? () => {}
      : whenHeroReady(() => {
          hidden = false;
          movedAt = performance.now();
          wake();
          tl = gsap
            .timeline()
            .to(s, { tip: 1, duration: 3.1, ease: "power2.inOut" }, IMPACT - 1.3)
            .add(() => {
              // the landing is the heaviest moment, so by then it is decided how much this phone can do
              if (flight.length > 8 && flight.sort((a, b) => a - b)[flight.length >> 1] > 0.022) slowRef.current = true;
            }, IMPACT - 0.02)
            .to(s, { build: 1, duration: 2.6, ease: "power2.out" }, IMPACT)
            .add(() => void (builtRef.current = true));
        });

    return () => {
      running = false;
      dent.changed = null;
      cancelAnimationFrame(frame);
      stopWait();
      tl?.kill();
      ro.disconnect();
      removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", wake);
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteTexture(tex);
      gl.deleteProgram(program);
    };
  }, [life]);

  return (
    <div className={className} style={{ background: "linear-gradient(160deg, #0a1238, #12348c 60%, #3a2a5e)" }}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700" />
    </div>
  );
}
