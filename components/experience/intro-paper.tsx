import type { CSSProperties } from "react";

/**
 * The loading screen's paper: five sheets, each with an opening cut by hand, stacked so they step down to
 * the midnight the name stands on. CSS brings them in (`.intro-go` in globals.css) and intro.tsx flies
 * through them. Each is a still picture that only ever scales, so moving it costs almost nothing.
 */

// deepest first, and the colours of the work on Home (work-layers.tsx); `wide` and `tall` are the opening's half-size in % of a landscape or a portrait screen
export const SHEETS = [
  { from: "#ffc874", to: "#ff9d55", wide: [37, 34.5], tall: [43.5, 31], seed: 0.6 },
  { from: "#ff7d52", to: "#d9485a", wide: [38.3, 36.7], tall: [45, 32.6], seed: 0.95 },
  { from: "#7a3cc0", to: "#43259a", wide: [40.2, 39.6], tall: [46.8, 34.9], seed: 1.4 },
  { from: "#2f66f2", to: "#1a3dbd", wide: [42.8, 43], tall: [49, 37.8], seed: 1.95 },
  { from: "#17388f", to: "#0c1d57", wide: [46, 47], tall: [51.6, 41.4], seed: 2.6 },
] as const;

const N = 26;

/** A rounded opening with a slow wobble, in % of the screen. */
function opening(hw: number, hh: number, seed: number) {
  const pts = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const r = (Math.abs(c) ** 3.4 + Math.abs(s) ** 3.4) ** (-1 / 3.4); // between an ellipse and a rectangle
    const w = 1 + 0.03 * Math.sin(a * 3 + seed) + 0.022 * Math.sin(a * 5 - seed * 1.7);
    return [50 + c * r * hw * w, 50 + s * r * hh * w];
  });
  const f = (n: number) => n.toFixed(2);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < N; i++) {
    const [a, b, c, e] = [pts[(i + N - 1) % N], pts[i], pts[(i + 1) % N], pts[(i + 2) % N]];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return `${d}Z`;
}

const SHADE = Array.from({ length: 8 }, (_, i) => 3 + i * 5.6);

function Sheet({ sheet, i, shape }: { sheet: (typeof SHEETS)[number]; i: number; shape: "wide" | "tall" }) {
  const d = opening(sheet[shape][0], sheet[shape][1], sheet.seed);
  const id = `intro-${shape}-${i}`;
  return (
    <svg className={`intro__cut intro__cut--${shape}`} viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sheet.from} />
          <stop offset="1" stopColor={sheet.to} />
        </linearGradient>
      </defs>
      {/* its shadow on the sheet below: a few faint, widening strokes instead of a costly blur */}
      <g fill="none" stroke="#040a2a" strokeOpacity={0.095} transform="translate(-0.35 0.7)">
        {(shape === "tall" ? SHADE.slice(0, 5) : SHADE).map((w) => (
          <path key={w} d={d} strokeWidth={w} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <path d={`M0 0H100V100H0Z${d}`} fill={`url(#${id})`} fillRule="evenodd" />
      <path d={d} fill="none" stroke="#fff" strokeOpacity={0.28} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function IntroPaper() {
  return SHEETS.map((sheet, i) => (
    <div key={i} className="intro__sheet" style={{ "--s": SHEETS.length - 1 - i } as CSSProperties}>
      <Sheet sheet={sheet} i={i} shape="wide" />
      <Sheet sheet={sheet} i={i} shape="tall" />
    </div>
  ));
}

/** Contour lines on the midnight, echoing the opening around the name. */
export function IntroLines() {
  return (["wide", "tall"] as const).map((shape) => (
    <svg key={shape} className={`intro__cut intro__cut--${shape} intro__contours`} viewBox="0 0 100 100" preserveAspectRatio="none">
      {[0.92, 0.83, 0.73].map((k, i) => (
        <path
          key={k}
          d={opening(SHEETS[0][shape][0] * k, SHEETS[0][shape][1] * k, SHEETS[0].seed + i * 0.35)}
          fill="none"
          stroke="#9dbdff"
          strokeOpacity={0.24 - i * 0.07}
          strokeWidth={1.1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  ));
}
