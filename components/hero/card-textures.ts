/**
 * Paints the business card's two faces onto
 * canvases, measured in card millimetres (91 × 55 mm) so they match the DOM card 1:1.
 * The 3D card uses these as textures.
 */

export const CARD_MM = { w: 91, h: 55 };
export const TEX_W = 2048;
export const TEX_H = Math.round((TEX_W * CARD_MM.h) / CARD_MM.w);
const K = TEX_W / CARD_MM.w; // px per mm
const mm = (n: number) => n * K;

/** Clickable areas on each face, as fractions of the card (top-left origin). */
export type HitRect = { x: number; y: number; w: number; h: number };
export type CardArt = {
  front: HTMLCanvasElement;
  back: HTMLCanvasElement;
  frontLink: HitRect;
  backLink: HitRect;
};

const NAVY = "#0B1B33";
const BLUE = "#387FD9";
const MUTED = "#5B6B82";
const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';

function canvas() {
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

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };

function font(ctx: Ctx, family: string, weight: number, sizeMm: number, trackingEm = 0) {
  ctx.font = `${weight} ${mm(sizeMm)}px ${family}`;
  ctx.letterSpacing = `${(trackingEm * mm(sizeMm)).toFixed(2)}px`;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

/** A pill button like the card's "Explore my work ↗" (right edge, vertical centre). */
function pill(ctx: Ctx, family: string, label: string, right: number, cy: number, sizeMm: number, padY: number, padX: number, color: string) {
  font(ctx, family, 600, sizeMm);
  const tw = ctx.measureText(label).width;
  const w = tw + mm(padX) * 2;
  const h = mm(sizeMm) * 1.25 + mm(padY) * 2;
  const x = right - w;
  const y = cy - h / 2;
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = "#EFF6FF";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#C8DEF6";
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + mm(padX), cy + mm(sizeMm) * 0.04);
  return { x: x / TEX_W, y: y / TEX_H, w: w / TEX_W, h: h / TEX_H };
}

function pinIcon(ctx: CanvasRenderingContext2D, x: number, cy: number, size: number) {
  const s = size / 24;
  ctx.save();
  ctx.translate(x, cy - size / 2);
  ctx.scale(s, s);
  ctx.strokeStyle = "#2578dc";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke(new Path2D("M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"));
  ctx.beginPath();
  ctx.arc(12, 10, 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawFront(family: string, sky: HTMLImageElement, avatar: HTMLImageElement) {
  const c = canvas();
  const ctx = c.getContext("2d") as Ctx;
  const skyH = mm(55 - 9.8);

  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // sky panel + left-side blue wash
  ctx.drawImage(sky, 0, 0, TEX_W, skyH);
  const wash = ctx.createLinearGradient(0, 0, TEX_W, 0);
  wash.addColorStop(0, "rgba(18,103,196,0.35)");
  wash.addColorStop(0.5, "rgba(33,121,213,0.10)");
  wash.addColorStop(1, "rgba(33,121,213,0)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, TEX_W, skyH);

  const px = mm(6.5);
  const py = mm(5.2);

  // greeting
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "top";
  ctx.font = `${mm(2.75)}px ${EMOJI}`;
  ctx.fillText("👋", px, py);
  const ew = ctx.measureText("👋").width;
  font(ctx, family, 600, 2.75, -0.015);
  ctx.fillText("Hey, I'm Anirudh Galagali", px + ew + mm(1.1), py + mm(0.05));

  // avatar (object-contain, bottom-right, slight overhang like the DOM card)
  const boxW = mm(29);
  const ar = avatar.naturalWidth / avatar.naturalHeight || 0.86;
  const aw = boxW;
  const ah = aw / ar;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, TEX_W, skyH);
  ctx.clip();
  ctx.shadowColor = "rgba(16,51,110,0.18)";
  ctx.shadowBlur = mm(1.4);
  ctx.shadowOffsetY = mm(1.2);
  ctx.drawImage(avatar, TEX_W + mm(0.4) - aw, skyH + mm(0.4) - ah, aw, ah);
  ctx.restore();

  // headline + subtitle, anchored to the bottom of the sky
  ctx.save();
  ctx.shadowColor = "rgba(10,40,90,0.16)";
  ctx.shadowBlur = mm(1.4);
  ctx.shadowOffsetY = mm(0.2);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  const subBase = skyH - py - mm(2.8) - mm(0.75);
  font(ctx, family, 500, 3.1, -0.01);
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.fillText("AI · Apps · Digital Products", px, subBase);
  font(ctx, family, 600, 7.2, -0.045);
  ctx.fillStyle = "#fff";
  const lh = mm(7.2 * 1.08);
  const l2 = subBase - mm(3.1) - mm(1.4) - mm(0.4);
  ctx.fillText("reality.", px, l2);
  ctx.fillText("Ideas to", px, l2 - lh);
  ctx.restore();

  // soft fade into the bottom bar
  const fade = ctx.createLinearGradient(0, skyH - mm(4.5), 0, skyH);
  fade.addColorStop(0, "rgba(255,255,255,0)");
  fade.addColorStop(0.6, "rgba(255,255,255,0.55)");
  fade.addColorStop(1, "#fff");
  ctx.fillStyle = fade;
  ctx.fillRect(0, skyH - mm(4.5), TEX_W, mm(4.5) + 1);

  // bottom bar
  const barCy = skyH + mm(9.8) / 2;
  pinIcon(ctx, mm(5.5), barCy, mm(2.5));
  font(ctx, family, 600, 2.25, 0.015);
  ctx.fillStyle = "#163354";
  ctx.textBaseline = "middle";
  ctx.fillText("Bengaluru, Karnataka", mm(5.5) + mm(2.5) + mm(0.8), barCy + mm(0.05));
  const frontLink = pill(ctx, family, "Explore my work ↗", TEX_W - mm(5.5), barCy, 2.2, 1.2, 2.4, BLUE);

  return { canvas: c, frontLink };
}

export function drawBack(family: string) {
  const c = canvas();
  const ctx = c.getContext("2d") as Ctx;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  const stripe = ctx.createLinearGradient(0, 0, TEX_W, 0);
  stripe.addColorStop(0, "#387FD9");
  stripe.addColorStop(0.5, "#78B5ED");
  stripe.addColorStop(1, "#387FD9");
  ctx.fillStyle = stripe;
  ctx.fillRect(0, 0, TEX_W, mm(1.6));

  const px = mm(6.5);
  let y = mm(5.2);
  ctx.textBaseline = "top";

  font(ctx, family, 700, 5.4, -0.04);
  ctx.fillStyle = NAVY;
  ctx.fillText("Anirudh Galagali", px, y);
  y += mm(5.4 * 1.2) + mm(0.8);

  font(ctx, family, 600, 2.55);
  ctx.fillStyle = BLUE;
  ctx.fillText("Independent tech builder · AI & digital products", px, y);
  y += mm(2.55 * 1.3) + mm(2.2);

  font(ctx, family, 400, 2.4);
  ctx.fillStyle = MUTED;
  const para =
    "Have an idea for an app, a website, an AI-powered workflow or a custom tool? I help shape it, build it and make it work beautifully.";
  for (const line of wrap(ctx, para, TEX_W - px * 2)) {
    ctx.fillText(line, px, y);
    y += mm(2.4 * 1.55);
  }
  y += mm(2.5);

  // chips
  let x = px;
  font(ctx, family, 600, 2.05);
  for (const label of ["AI Systems", "Modern Web", "Automation", "Software QA"]) {
    const w = ctx.measureText(label).width + mm(1.8) * 2;
    const h = mm(2.05) * 1.25 + mm(0.8) * 2;
    rr(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = "#F0F6FD";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#C9DEF4";
    ctx.stroke();
    ctx.fillStyle = "#2F6EBB";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + mm(1.8), y + h / 2 + mm(0.05));
    x += w + mm(0.9);
  }

  // footer row
  const pillH = mm(2.2) * 1.25 + mm(1) * 2;
  const rowCy = TEX_H - mm(5.2) - pillH / 2;
  const lineY = rowCy - pillH / 2 - mm(1.8);
  ctx.fillStyle = "#E5EDF7";
  ctx.fillRect(px, lineY, TEX_W - px * 2, 3);
  font(ctx, family, 600, 2.2);
  ctx.fillStyle = MUTED;
  ctx.textBaseline = "middle";
  ctx.fillText("Have a project in mind?", px, rowCy);
  const backLink = pill(ctx, family, "Let's connect ↗", TEX_W - px, rowCy, 2.2, 1, 2.4, "#2578dc");

  return { canvas: c, backLink };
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
