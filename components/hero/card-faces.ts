/**
 * The two faces of the business card, "The Cutout".
 *
 * Front: a cream sheet with an opening cut along contour lines. Coloured sheets step down inside it to
 * a gold light, and the portrait stands in the opening. The sheets, their shadows and the portrait are
 * drawn in the shader, each at its own depth, so they part when the card tilts.
 * Back: the drawing it was cut from, contour lines on midnight.
 * The canvases only hold the type; distances are card millimetres, like card-textures.ts.
 *
 * public/card/front.webp and back.webp are pictures of these faces, shown when WebGL is unavailable:
 * retake them if the design or CARD_COPY changes.
 */

import { CARD_COPY, EMOJI, TEX_H, TEX_W, canvas, font, mm, paragraph, pill, pinIcon, type ButtonSkin, type Ctx } from "./card-textures";

const INK = "#0d1a4a";
const CORAL = "#f0563f";
const AMBER = "#ffb765";

/** The portrait and where it stands, in mm. It bleeds off the lower right corner. */
export const PORTRAIT = { src: "/anirudh-hero.webp", box: { x: 57.2, y: 19.62, w: 38, h: 35.58 } };

const SOLID: ButtonSkin = { base: INK, ink: "#fff6ea", flood: ["#ff8a55", "#f0563f"], over: "#ffffff", rim: "rgba(13,26,74,0)", glow: "240,86,63", sheen: "150,180,255" };
const WARM: ButtonSkin = { base: AMBER, ink: INK, flood: ["#ffffff", "#ffeed8"], over: INK, rim: "rgba(255,255,255,0.35)", glow: "255,183,101", sheen: "255,255,255" };

export function drawFront(family: string) {
  const c = canvas();
  const ctx = c.getContext("2d") as Ctx;
  const px = mm(6.4);

  const paper = ctx.createLinearGradient(0, 0, TEX_W * 0.7, TEX_H);
  paper.addColorStop(0, "#fffaf2");
  paper.addColorStop(0.6, "#fff3e4");
  paper.addColorStop(1, "#ffe6cf");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // ---- hello, then the name at full voice
  ctx.textBaseline = "alphabetic";
  const [hi, im, name] = CARD_COPY.hello;
  let y = mm(7.9);
  font(ctx, family, 550, 3.1, -0.015);
  ctx.fillStyle = "rgba(13,26,74,0.74)";
  ctx.fillText(hi, px + mm(0.2), y);
  const waveX = px + ctx.measureText(hi).width + mm(0.7);
  ctx.fillText(im, waveX + mm(5.1), y);
  ctx.font = `${mm(3.3)}px ${EMOJI}`;
  ctx.letterSpacing = "0px";
  ctx.fillStyle = "#000";
  ctx.fillText("👋", waveX, y + mm(0.1));

  const big = 8.5;
  const [first, last] = name.split(" ");
  font(ctx, family, 750, big, -0.058);
  ctx.fillStyle = INK;
  y += mm(8.1);
  ctx.fillText(first, px - mm(0.3), y);
  y += mm(big * 0.93);
  ctx.fillText(last, px - mm(0.3), y);
  const dot = mm(big * 0.088);
  ctx.beginPath();
  ctx.arc(px - mm(0.3) + ctx.measureText(last).width + dot * 1.7, y - dot, dot, 0, Math.PI * 2);
  ctx.fillStyle = CORAL;
  ctx.fill();

  const size = 2.5;
  const intro = paragraph(ctx, family, CARD_COPY.intro, mm(43.5), size, [480, 700]);
  intro.draw(px, y + mm(5.3), mm(size * 1.38), ["rgba(13,26,74,0.80)", INK]);

  // ---- foot: the way in, then where
  const cy = TEX_H - mm(6.1);
  const probe = pill(ctx, family, "Explore my work", 0, cy, 2.2, 1.25, 2.5, SOLID);
  const button = pill(ctx, family, "Explore my work", px + probe.px.w, cy, 2.2, 1.25, 2.5, SOLID);
  const placeX = px + probe.px.w + mm(2.1);
  pinIcon(ctx, placeX, cy, mm(2.3), CORAL);
  font(ctx, family, 600, 1.95, -0.005);
  ctx.fillStyle = INK;
  ctx.textBaseline = "middle";
  ctx.fillText("Bengaluru, Karnataka", placeX + mm(2.75), cy + mm(0.05));

  return { canvas: c, button };
}

export function drawBack(family: string) {
  const c = canvas(); // transparent: the shader draws what is behind the type
  const ctx = c.getContext("2d") as Ctx;
  const px = mm(6.4);
  ctx.textBaseline = "alphabetic";

  let y = mm(8.7);
  font(ctx, family, 700, 3.3, -0.025);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(CARD_COPY.name, px, y);
  const dot = mm(3.3 * 0.085);
  ctx.beginPath();
  ctx.arc(px + ctx.measureText(CARD_COPY.name).width + dot * 1.9, y - dot, dot, 0, Math.PI * 2);
  ctx.fillStyle = AMBER;
  ctx.fill();
  y += mm(4);
  font(ctx, family, 550, 2.4, -0.005);
  ctx.fillStyle = "#b9ceff";
  ctx.fillText(CARD_COPY.tag, px, y);

  // ---- the line people should remember
  const big = 7.4;
  y += mm(8.9);
  font(ctx, family, 730, big, -0.052);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(CARD_COPY.line[0], px - mm(0.2), y);
  y += mm(big * 1.02);
  const warm = ctx.createLinearGradient(px, 0, px + ctx.measureText(CARD_COPY.line[1]).width, 0);
  warm.addColorStop(0, "#ffd79c");
  warm.addColorStop(1, "#ff8a62");
  ctx.fillStyle = warm;
  ctx.fillText(CARD_COPY.line[1], px - mm(0.2), y);

  y += mm(4.9);
  font(ctx, family, 500, 2.5, -0.01);
  ctx.fillStyle = "rgba(227,236,255,0.86)";
  ctx.fillText(CARD_COPY.support, px, y);

  // ---- what I do, set as two running lines at the largest size that fits
  y += mm(5.1);
  const half = Math.ceil(CARD_COPY.skills.length / 2);
  const rows = [CARD_COPY.skills.slice(0, half), CARD_COPY.skills.slice(half)];
  const gap = mm(3);
  const width = (row: string[]) => row.reduce((sum, t) => sum + ctx.measureText(t).width + gap, -gap);
  let size = 2.4;
  for (; size > 1.6; size -= 0.02) {
    font(ctx, family, 550, size, -0.005);
    if (Math.max(...rows.map(width)) <= TEX_W - px * 2) break;
  }
  rows.forEach((row, r) => {
    let x = px;
    row.forEach((label, i) => {
      if (i) {
        ctx.beginPath();
        ctx.arc(x - gap / 2, y - mm(size * 0.34), mm(0.3), 0, Math.PI * 2);
        ctx.fillStyle = AMBER;
        ctx.fill();
      }
      ctx.fillStyle = "#e3ecff";
      ctx.fillText(label, x, y);
      x += ctx.measureText(label).width + gap;
    });
    if (!r) y += mm(size * 1.6);
  });

  // ---- foot
  const cy = TEX_H - mm(6.5);
  font(ctx, family, 550, 2.3);
  ctx.fillStyle = "#b9ceff";
  ctx.textBaseline = "middle";
  ctx.fillText("Have a project in mind?", px, cy);
  const button = pill(ctx, family, "Let’s connect", TEX_W - px, cy, 2.3, 1.25, 2.6, WARM);

  return { canvas: c, button };
}

// ------------------------------------------------------------ shaders (colours are written as displayed)
const NOISE = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
`;

/**
 * How far each sheet's edge wanders from a circle. It only depends on the place on the card, so it is painted
 * once into two small textures (sheets 0 to 3, then 4) instead of being worked out for every pixel of every frame.
 */
const WANDER = /* glsl */ `
  float wander(vec2 p, float i) {
    return (noise(p * 0.105 + 3.1 + i * 0.16) - 0.5) * 9.0 + (noise(p * 0.27 + 11.7 + i * 0.3) - 0.5) * 2.6;
  }
`;
/** What the textures cover, in mm: the card and a margin for the sheets' parallax. */
export const CUTS = { margin: 9, w: 109, h: 73, px: 8 };
const CUTS_AREA = `vec2(${CUTS.w.toFixed(1)}, ${CUTS.h.toFixed(1)})`;
export const cutsFrag = /* glsl */ `
  uniform float uFirst;
  varying vec2 vUv;
  ${NOISE}
  ${WANDER}
  void main() {
    vec2 p = vUv * ${CUTS_AREA} - ${CUTS.margin.toFixed(1)};
    gl_FragColor = vec4(wander(p, uFirst), wander(p, uFirst + 1.0), wander(p, uFirst + 2.0), wander(p, uFirst + 3.0));
  }
`;

/** With CUTS defined the edges are read from `cutsFrag`'s textures; without it (no float textures) they are computed. */
export const frontFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uPortrait;
  uniform vec4 uBox;   // portrait: left, top, width, height in mm
  uniform vec2 uTilt;  // how far the card is turned, radians
  uniform float uLight;
  varying vec2 vUv;
  ${NOISE}
  #ifdef CUTS
  uniform sampler2D uCuts;
  uniform sampler2D uCutsDeep;
  float wander(vec2 p, float i) {
    vec2 at = (p + ${CUTS.margin.toFixed(1)}) / ${CUTS_AREA};
    if (i > 3.5) return texture2D(uCutsDeep, at).r;
    vec4 c = texture2D(uCuts, at);
    return i < 0.5 ? c.r : i < 1.5 ? c.g : i < 2.5 ? c.b : c.a;
  }
  #else
  ${WANDER}
  #endif
  const vec2 SUN = vec2(0.66, -0.75); // toward the light, mm with y down

  // distance from the heart of the opening, bent so its edge runs like a contour line
  float field(vec2 p, float i) {
    float r = length((p - vec2(75.5, 28.5)) * vec2(1.0, 0.88));
    return r + wander(p, i);
  }
  float ring(float i) { return 22.6 - i * 2.15; }
  vec3 sheet(float i) {
    if (i < 1.5) return vec3(0.090, 0.225, 0.780);
    if (i < 2.5) return vec3(0.415, 0.235, 0.790);
    if (i < 3.5) return vec3(0.925, 0.300, 0.370);
    return vec3(1.000, 0.520, 0.255);
  }
  vec4 portrait(vec2 p, float bias) {
    vec2 q = (p - uBox.xy) / uBox.zw;
    vec4 c = texture2D(uPortrait, vec2(q.x, 1.0 - q.y), bias); // clamped, so it continues below and right
    // but ends above and to the left; its blurred shadow fades out there
    float soft = bias > 0.0 ? 0.09 : 0.004;
    c.a *= smoothstep(-soft, 0.0, q.x) * smoothstep(-soft, 0.0, q.y);
    return c;
  }
  void main() {
    vec2 p = vec2(vUv.x * 91.0, (1.0 - vUv.y) * 55.0);
    vec2 turn = clamp(uTilt, -0.6, 0.6);

    // each sheet's edge; whatever lies under a sheet that fully covers this pixel is skipped
    float edge[5];
    vec2 slopes[5];
    int cover = 5;
    for (int k = 4; k >= 0; k--) {
      float i = float(k);
      edge[k] = field(p + turn * 2.6 * i, i) - ring(i);
      slopes[k] = vec2(dFdx(edge[k]), dFdy(edge[k]));
      if (edge[k] >= (abs(slopes[k].x) + abs(slopes[k].y)) * 0.75 + 1e-4) cover = k;
    }
    vec3 print = texture2D(uMap, vUv, -0.85).rgb;
    float perPx = length(vec2(dFdx(p.x), dFdy(p.x)));

    // the light at the bottom of the cut
    vec2 pd = p + turn * 13.0;
    float d = length((pd - vec2(76.0, 26.0)) * vec2(1.0, 0.9));
    vec3 col = mix(vec3(1.0, 0.965, 0.780), vec3(1.0, 0.760, 0.330), smoothstep(3.0, 17.0, d));

    // sheets from the deepest up, each shaded by the one above it
    for (int k = 4; k >= 0; k--) {
      if (k > cover) continue;
      float i = float(k);
      vec2 q = p + turn * 2.6 * i;
      if (k < cover) {
      // shadow this sheet drops on what is already there
      float far = field(q + SUN * 1.7, i) - ring(i);
      float close = field(q + SUN * 0.4, i) - ring(i);
      // on the gold a shadow turns to deep orange, never to grey
      vec3 soft = k == 4 ? vec3(0.96, 0.62, 0.36) : vec3(0.52, 0.48, 0.62);
      vec3 hard = k == 4 ? vec3(0.92, 0.62, 0.50) : vec3(0.72, 0.70, 0.78);
      col *= mix(vec3(1.0), soft, smoothstep(-1.9, 1.5, far));
      col *= mix(vec3(1.0), hard, smoothstep(-0.55, 0.25, close));
      }

      float f = edge[k];
      float wide = abs(slopes[k].x) + abs(slopes[k].y);
      float aa = wide * 0.75 + 1e-4;
      vec3 top;
      if (k == 0) {
        top = print;
        // the lines it was cut along, pressed into the paper
        float g = f / 2.1;
        float w = wide / 2.1;
        float line = 1.0 - smoothstep(0.35, 1.35, abs(fract(g - 0.5) - 0.5) / w);
        top = mix(top, vec3(0.80, 0.52, 0.42), line * 0.30 * smoothstep(9.5, 1.0, f) * step(0.5, g));
      } else {
        top = sheet(i) * (0.93 + 0.14 * smoothstep(40.0, 5.0, q.y)) + (noise(q * 9.0) - 0.5) * 0.018;
      }
      // the cut edge catches light where it faces the sun
      vec2 slope = vec2(slopes[k].x, -slopes[k].y);
      float faces = 0.5 - 0.5 * dot(normalize(slope + 1e-6), normalize(SUN));
      float away = f * perPx / max(length(slope), 1e-5); // mm from the edge
      float lip = 1.0 - smoothstep(0.08, 0.30, away);
      top = mix(top, k == 0 ? vec3(1.0) : top + 0.24, lip * (0.35 + 0.65 * faces));
      col = mix(col, top, smoothstep(-aa, aa, f));
    }

    // the portrait stands in front of the opening
    vec2 pp = p - turn * 3.4;
    float dim = portrait(pp + SUN * 2.0, 4.2).a * 0.55 + portrait(pp + SUN * 0.7, 2.6).a * 0.25;
    col *= mix(vec3(1.0), vec3(0.74, 0.44, 0.34), dim * 0.75);
    vec4 a = portrait(pp, -0.5);
    vec3 face = pow(max(a.rgb, 0.0), vec3(0.96)) * 1.04;
    col = mix(col, face, smoothstep(0.02, 0.98, a.a));

    gl_FragColor = vec4(col * uLight, 1.0);
  }
`;

export const backFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uTilt;
  uniform vec2 uPointer;
  uniform float uLight;
  varying vec2 vUv;
  ${NOISE}
  void main() {
    vec2 p = vec2(vUv.x * 91.0, (1.0 - vUv.y) * 55.0);
    vec2 turn = vec2(-uTilt.x, uTilt.y);
    vec3 col = mix(vec3(0.035, 0.060, 0.200), vec3(0.075, 0.170, 0.560), smoothstep(-0.1, 1.15, vUv.x * 0.7 + (1.0 - vUv.y) * 0.5));
    float c = length((p - vec2(93.0, 5.0)) * vec2(0.8, 1.0));
    col = mix(col, vec3(0.520, 0.215, 0.680), exp(-c * c / 900.0) * 0.75);
    col = mix(col, vec3(1.000, 0.480, 0.330), exp(-c * c / 230.0) * 0.90);

    vec2 q = p + turn * 6.0;
    float h = noise(q * 0.052 + 4.3) * 0.68 + noise(q * 0.125 + 9.1) * 0.25 + noise(q * 0.27 + 2.2) * 0.07;
    float f = h * 15.0;
    float w = max(fwidth(f), 1e-4);
    float line = (1.0 - smoothstep(0.25, 1.3, abs(fract(f - 0.5) - 0.5) / w)) * smoothstep(0.002, 0.012, w);
    float lamp = exp(-dot(vUv - uPointer, (vUv - uPointer) * vec2(1.0, 0.37)) * 9.0);
    float calm = smoothstep(48.0, 88.0, p.x + (p.y - 27.0) * -0.7); // quiet under the type
    col = mix(col, vec3(0.72, 0.84, 1.0), line * (0.07 + 0.36 * calm + 0.14 * lamp));

    vec4 type = texture2D(uMap, vUv, -0.85);
    col = mix(col, type.rgb, type.a);
    gl_FragColor = vec4(col * uLight, 1.0);
  }
`;
