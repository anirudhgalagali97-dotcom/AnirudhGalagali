/**
 * The night behind the page transition: deep blue with a low aurora, a few stars and the contour lines
 * of the site's weather map. The travelling dot is the only lamp, so the lines light up around it.
 * The two pictures are painted once, ahead of time; a frame only places them.
 */
const NIGHT = "#0b1b33";
/** How far the picture reaches past each edge of the screen, as a share of its size. */
const SPILL = 0.16;
const GRID = 11; // px between the points the contour lines are traced through

const fract = (v: number) => v - Math.floor(v);
const hash = (x: number, y: number) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
const soft = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** Smooth noise, 0 to 1. */
function noise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const u = soft(x - ix);
  const v = soft(y - iy);
  const top = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * u;
  const low = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * u;
  return top + (low - top) * v;
}

const sheet = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

/** Where the camera is: a point `at` of the resting picture sits at `to` on screen, enlarged by `zoom`. */
export type View = { at: { x: number; y: number }; to: { x: number; y: number }; zoom: number };

export class DiveSky {
  private sky: HTMLCanvasElement | null = null;
  private lines: HTMLCanvasElement | null = null;
  private lamp = sheet(1, 1);
  private lampCtx = this.lamp.getContext("2d")!;
  private w = 0;
  private h = 0;

  /** Paints both pictures for this screen size; does nothing if they are already there. */
  prepare(w: number, h: number) {
    if (this.sky && this.w === w && this.h === h) return;
    this.w = w;
    this.h = h;
    const scale = Math.min(devicePixelRatio || 1, 1.5);
    const fw = w * (1 + SPILL * 2);
    const fh = h * (1 + SPILL * 2);

    // ---- contour lines, traced through a smooth pressure field
    const lines = sheet(fw * scale, fh * scale);
    const l = lines.getContext("2d")!;
    l.scale(scale, scale);
    const cols = Math.ceil(fw / GRID) + 1;
    const rows = Math.ceil(fh / GRID) + 1;
    const field = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = (i * GRID) / 430;
        const y = (j * GRID) / 430;
        const bend = noise(x * 0.8 + 9, y * 0.8);
        field[j * cols + i] = noise(x + bend * 1.3, y + bend * 0.9 + 4) + 0.22 * noise(x * 2.3 + 3, y * 2.3);
      }
    l.strokeStyle = "#8fc3ff";
    l.lineWidth = 1.15;
    l.lineCap = "round";
    l.beginPath();
    for (let level = 0.14; level < 1.16; level += 0.062)
      for (let j = 0; j < rows - 1; j++)
        for (let i = 0; i < cols - 1; i++) {
          const a = field[j * cols + i] - level;
          const b = field[j * cols + i + 1] - level;
          const c = field[(j + 1) * cols + i + 1] - level;
          const d = field[(j + 1) * cols + i] - level;
          // where the line crosses each side of this square
          const x = i * GRID;
          const y = j * GRID;
          const cut: number[] = [];
          if (a > 0 !== b > 0) cut.push(x + (a / (a - b)) * GRID, y);
          if (b > 0 !== c > 0) cut.push(x + GRID, y + (b / (b - c)) * GRID);
          if (d > 0 !== c > 0) cut.push(x + (d / (d - c)) * GRID, y + GRID);
          if (a > 0 !== d > 0) cut.push(x, y + (a / (a - d)) * GRID);
          for (let k = 0; k + 3 < cut.length; k += 4) {
            l.moveTo(cut[k], cut[k + 1]);
            l.lineTo(cut[k + 2], cut[k + 3]);
          }
        }
    l.stroke();

    // ---- the sky itself
    const sky = sheet(fw * scale, fh * scale);
    const s = sky.getContext("2d", { alpha: false })!;
    s.scale(scale, scale);
    const base = s.createLinearGradient(0, 0, fw * 0.35, fh);
    base.addColorStop(0, "#081428");
    base.addColorStop(0.5, NIGHT);
    base.addColorStop(1, "#0f2c58");
    s.fillStyle = base;
    s.fillRect(0, 0, fw, fh);
    const reach = Math.max(fw, fh);
    for (const [x, y, r, rgb, a] of [
      [0.86, 1.02, 0.62, "34,104,208", 0.5],
      [0.1, 1.06, 0.5, "28,128,150", 0.34],
      [0.92, -0.04, 0.46, "62,66,168", 0.32],
      [0.3, 0.3, 0.5, "24,66,132", 0.28],
    ] as const) {
      const g = s.createRadialGradient(fw * x, fh * y, 0, fw * x, fh * y, reach * r);
      for (let k = 0; k <= 6; k++) g.addColorStop(k / 6, `rgba(${rgb},${(a * (1 - soft(k / 6))).toFixed(3)})`);
      s.fillStyle = g;
      s.fillRect(0, 0, fw, fh);
    }
    s.globalAlpha = 0.17;
    s.drawImage(lines, 0, 0, fw, fh);
    s.fillStyle = "#dcebff";
    for (let i = 0; i < (fw * fh) / 15000; i++) {
      s.globalAlpha = 0.16 + 0.5 * hash(i, 5) ** 2;
      s.beginPath();
      s.arc(hash(i, 1) * fw, hash(i, 2) * fh, 0.5 + 0.75 * hash(i, 3) ** 3, 0, Math.PI * 2);
      s.fill();
    }
    // a little grain keeps the long gradients from showing bands
    const speck = sheet(128, 128);
    const sp = speck.getContext("2d")!;
    const px = sp.createImageData(128, 128);
    for (let i = 0; i < px.data.length; i += 4) {
      px.data[i] = px.data[i + 1] = px.data[i + 2] = Math.random() * 255;
      px.data[i + 3] = 255;
    }
    sp.putImageData(px, 0, 0);
    s.globalCompositeOperation = "soft-light";
    s.globalAlpha = 0.09;
    s.fillStyle = s.createPattern(speck, "repeat")!;
    s.fillRect(0, 0, fw, fh);

    this.lines = lines;
    this.sky = sky;
  }

  /** Draws the sky, then the lamp's light: `light` 0 to 1, a little more on a landing. */
  draw(ctx: CanvasRenderingContext2D, view: View, lamp: { x: number; y: number }, light: number) {
    const { sky, lines, w, h } = this;
    if (!sky || !lines) {
      ctx.fillStyle = NIGHT;
      ctx.fillRect(0, 0, w || innerWidth, h || innerHeight);
      return;
    }
    const left = view.to.x + (-w * SPILL - view.at.x) * view.zoom;
    const top = view.to.y + (-h * SPILL - view.at.y) * view.zoom;
    const fw = w * (1 + SPILL * 2) * view.zoom;
    const fh = h * (1 + SPILL * 2) * view.zoom;
    ctx.drawImage(sky, left, top, fw, fh);
    if (light <= 0) return;

    const r = Math.min(620, Math.max(w, h) * 0.42);
    const glow = ctx.createRadialGradient(lamp.x, lamp.y, 0, lamp.x, lamp.y, r);
    for (let k = 0; k <= 6; k++) glow.addColorStop(k / 6, `rgba(58,132,238,${(0.4 * light * (1 - soft(k / 6)) ** 1.6).toFixed(3)})`);
    ctx.fillStyle = glow;
    ctx.fillRect(lamp.x - r, lamp.y - r, r * 2, r * 2);

    // the lines within reach of the lamp, cut out by a soft circle
    const q = Math.min(devicePixelRatio || 1, 1.5);
    const size = Math.ceil(r * 2 * q);
    const c = this.lampCtx;
    if (this.lamp.width !== size) this.lamp.width = this.lamp.height = size;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "copy";
    c.drawImage(lines, (left - lamp.x + r) * q, (top - lamp.y + r) * q, fw * q, fh * q);
    c.globalCompositeOperation = "destination-in";
    const cut = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (let k = 0; k <= 6; k++) cut.addColorStop(k / 6, `rgba(0,0,0,${(Math.min(1, 0.62 * light) * (1 - soft(k / 6))).toFixed(3)})`);
    c.fillStyle = cut;
    c.fillRect(0, 0, size, size);
    ctx.drawImage(this.lamp, lamp.x - r, lamp.y - r, r * 2, r * 2);
  }
}
