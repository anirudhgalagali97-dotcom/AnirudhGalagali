/**
 * What the business card is made of: its words, the type setting, and its live buttons.
 * Everything is measured in card millimetres (91 × 55 mm). The two faces are in card-faces.ts.
 */

export const CARD_MM = { w: 91, h: 55 };
/** Sharper screens get a finer texture; phones stay lighter on memory. */
export const TEX_W = typeof window !== "undefined" && window.innerWidth >= 768 && window.devicePixelRatio > 1.2 ? 3072 : 2048;
export const TEX_H = Math.round((TEX_W * CARD_MM.h) / CARD_MM.w);
const K = TEX_W / CARD_MM.w; // px per mm
export const mm = (n: number) => n * K;

/** Clickable areas on each face, as fractions of the card (top-left origin). */
export type HitRect = { x: number; y: number; w: number; h: number };
export type CardButton = {
  rect: HitRect;
  px: { w: number; h: number; size: number; padX: number; arrow: number };
  label: string;
  family: string;
  skin: ButtonSkin;
};
/** Colours: at rest (`base`, `ink`), flooded on hover (`flood`, `over`), and the light around it. */
export type ButtonSkin = { base: string; ink: string; flood: [string, string]; over: string; rim: string; glow: string; sheen: string };
export type CardArt = {
  portrait: { image: HTMLImageElement; box: { x: number; y: number; w: number; h: number } }; // box in mm
  front: HTMLCanvasElement;
  back: HTMLCanvasElement;
  frontButton: CardButton;
  backButton: CardButton;
};

/** The words on the card. `**` marks the parts that carry the most weight. */
export const CARD_COPY = {
  hello: ["Hi", "I’m", "Anirudh Galagali"],
  intro:
    "I help startups, entrepreneurs and businesses turn complex problems into **simple, intelligent digital products,** designed and engineered end to end.",
  name: "Anirudh Galagali",
  tag: "Full-Stack Developer · AI Engineer",
  line: ["Built on curiosity.", "Driven by solutions."],
  support: "Creating solutions that grow as your ambitions do.",
  skills: [
    "AI Systems",
    "Full-Stack Development",
    "Modern Web",
    "AI Integration",
    "Workflow Automation",
    "Software Engineering",
    "API Development",
    "Software QA",
  ],
};
export const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';

export function canvas() {
  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  return c;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };

export function font(ctx: Ctx, family: string, weight: number, sizeMm: number, trackingEm = 0) {
  ctx.font = `${weight} ${mm(sizeMm)}px ${family}`;
  ctx.letterSpacing = `${(trackingEm * mm(sizeMm)).toFixed(2)}px`;
}

type Word = { text: string; strong: boolean };

/**
 * Lays out a paragraph with `**strong**` runs, then narrows the measure as far as it can without
 * adding a line, so every line is about the same length and no word is left alone at the end.
 */
export function paragraph(ctx: Ctx, family: string, text: string, maxW: number, sizeMm: number, weights: [number, number]) {
  const words: Word[] = text.split("**").flatMap((run, i) =>
    run
      .split(" ")
      .filter(Boolean)
      .map((t) => ({ text: t, strong: i % 2 === 1 })),
  );
  const set = (w: Word) => font(ctx, family, w.strong ? weights[1] : weights[0], sizeMm, -0.012);
  const widths = words.map((w) => (set(w), ctx.measureText(w.text).width));
  set({ text: "", strong: false });
  const space = ctx.measureText(" ").width;
  const fit = (limit: number) => {
    const lines: number[][] = [[]];
    let x = 0;
    widths.forEach((w, i) => {
      if (x > 0 && x + w > limit) {
        lines.push([]);
        x = 0;
      }
      lines[lines.length - 1].push(i);
      x += w + space;
    });
    return lines;
  };
  let lines = fit(maxW);
  const count = lines.length;
  for (let limit = maxW; limit > maxW * 0.7; limit -= maxW * 0.01) {
    const next = fit(limit);
    if (next.length > count) break;
    lines = next;
  }
  return {
    height: count,
    draw(x0: number, y0: number, leading: number, colors: [string, string]) {
      lines.forEach((line, l) => {
        let x = x0;
        for (const i of line) {
          set(words[i]);
          ctx.fillStyle = colors[words[i].strong ? 1 : 0];
          ctx.fillText(words[i].text, x, y0 + l * leading);
          x += widths[i] + space;
        }
      });
    },
  };
}

/** Measures a pill button (right edge, vertical centre). The stage draws it, as its own live surface. */
export function pill(ctx: Ctx, family: string, label: string, right: number, cy: number, sizeMm: number, padY: number, padX: number, skin: ButtonSkin): CardButton {
  font(ctx, family, 600, sizeMm);
  const size = mm(sizeMm);
  const arrow = size * 0.62;
  const gap = size * 0.42;
  const w = ctx.measureText(label).width + gap + arrow + mm(padX) * 2;
  const h = size * 1.25 + mm(padY) * 2;
  return {
    rect: { x: (right - w) / TEX_W, y: (cy - h / 2) / TEX_H, w: w / TEX_W, h: h / TEX_H },
    px: { w, h, size, padX: mm(padX), arrow },
    label,
    family,
    skin,
  };
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 4);

/** Space around the pill for its glow, as a fraction of its height. */
export const BUTTON_BLEED = 0.7;

/**
 * Paints a card button at one moment of its life.
 * hover 0→1: ink floods in from where the cursor entered, the label and arrow roll over.
 * idle 0→1: a quiet invitation, a sheen crossing while the arrow steps out and back.
 */
export function paintButton(c: HTMLCanvasElement, b: CardButton, s: { hover: number; idle: number; ox: number; oy: number }) {
  const ctx = c.getContext("2d") as Ctx;
  const { w, h, size, padX, arrow } = b.px;
  const m = h * BUTTON_BLEED;
  ctx.setTransform(c.width / (w + m * 2), 0, 0, c.height / (h + m * 2), 0, 0);
  ctx.clearRect(0, 0, w + m * 2, h + m * 2);
  ctx.translate(m, m);
  const t = s.hover;
  const { skin } = b;
  const flood = easeOut(t * 1.1);

  // body, with a glow that gathers as it lifts
  ctx.save();
  ctx.shadowColor = `rgba(${skin.glow},${0.42 * flood})`;
  ctx.shadowBlur = m * 0.8 * (c.width / (w + m * 2));
  ctx.shadowOffsetY = m * 0.32 * (c.height / (h + m * 2));
  rr(ctx, 0, 0, w, h, h / 2);
  ctx.fillStyle = skin.base;
  ctx.fill();
  ctx.restore();

  ctx.save();
  rr(ctx, 0, 0, w, h, h / 2);
  ctx.clip();
  if (flood > 0) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, skin.flood[0]);
    g.addColorStop(1, skin.flood[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.ox * w, s.oy * h, flood * Math.hypot(w, h) * 1.02, 0, Math.PI * 2);
    ctx.fill();
  }
  const sweep = s.idle > 0 && s.idle < 1 ? s.idle : 0;
  if (sweep) {
    const x = -h + (w + h * 2) * easeOut(sweep * 0.9);
    const g = ctx.createLinearGradient(x - h, 0, x + h, h * 0.6);
    g.addColorStop(0, `rgba(${skin.sheen},0)`);
    g.addColorStop(0.5, `rgba(${skin.sheen},${0.42 * (1 - sweep)})`);
    g.addColorStop(1, `rgba(${skin.sheen},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // label: each letter rolls up and its twin in the hover colour follows
  ctx.font = `600 ${size}px ${b.family}`;
  ctx.letterSpacing = "0px";
  ctx.textBaseline = "middle";
  const cy = h / 2 + size * 0.04;
  const n = b.label.length;
  for (let i = 0; i < n; i++) {
    const x = padX + ctx.measureText(b.label.slice(0, i + 1)).width - ctx.measureText(b.label[i]).width;
    const p = easeOut((t - (i / n) * 0.34) / 0.66);
    if (p < 1) {
      ctx.fillStyle = skin.ink;
      ctx.fillText(b.label[i], x, cy - p * h * 0.95);
    }
    if (p > 0) {
      ctx.fillStyle = skin.over;
      ctx.fillText(b.label[i], x, cy + (1 - p) * h * 0.95);
    }
  }

  // arrow: leaves through the corner, its twin arrives from the opposite one
  const p = easeOut((t - 0.22) / 0.78);
  const step = Math.sin(clamp01(sweep * 1.5) * Math.PI) * arrow * 0.26;
  const ax = w - padX - arrow;
  const ay = h / 2 - arrow / 2;
  const drawArrow = (d: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = size * 0.105;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(ax + d, ay + arrow - d);
    ctx.lineTo(ax + arrow + d, ay - d);
    ctx.moveTo(ax + arrow * 0.24 + d, ay - d);
    ctx.lineTo(ax + arrow + d, ay - d);
    ctx.lineTo(ax + arrow + d, ay + arrow * 0.76 - d);
    ctx.stroke();
  };
  if (p < 1) drawArrow(step + p * h, skin.ink);
  if (p > 0) drawArrow(-(1 - p) * h, skin.over);
  ctx.restore();

  // rim
  rr(ctx, 0, 0, w, h, h / 2);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = flood > 0.5 ? "rgba(255,255,255,0.35)" : skin.rim;
  ctx.stroke();
}

export function pinIcon(ctx: CanvasRenderingContext2D, x: number, cy: number, size: number, color: string) {
  const s = size / 24;
  ctx.save();
  ctx.translate(x, cy - size / 2);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D("M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"));
  ctx.beginPath();
  ctx.arc(12, 10, 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
