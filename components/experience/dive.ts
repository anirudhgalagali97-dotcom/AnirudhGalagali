/**
 * Page transition: through the full stop.
 *  1. leap:  the blue dot jumps off the cursor while night spreads from the click
 *  2. bounce: it lands once, which knocks the destination's name up from below
 *  3. stop:  it comes to rest as the name's full stop (and keeps hopping there if the page is slow)
 *  4. dive:  the camera flies into the dot, which opens onto the new page
 * The dot is also the lamp that lights the night around it (see `dive-sky.ts`).
 * Everything is drawn on one canvas, so nothing on either page has to be laid out or moved.
 */
import { DiveSky } from "./dive-sky";

const PAPER = "#f3f1ec";
const BLUE = "#4b9bff";

const LEAP = 0.42;
const BOUNCE = 0.4;
const DIVE = 0.74;
const STOP = LEAP + BOUNCE;

type Point = { x: number; y: number };
type Glyph = { ch: string; x: number; line: number; near: number };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const backOut = (t: number) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;

export class Dive {
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private w = 0;
  private h = 0;
  private from: Point = { x: 0, y: 0 };
  private size = 0;
  private lines: { y: number; x: number }[] = [];
  private glyphs: Glyph[] = [];
  private hit: Point = { x: 0, y: 0 };
  private end: Point = { x: 0, y: 0 };
  private r = 0;
  private font = "";
  private sky = new DiveSky();
  private opened = false;
  private onOpen = () => {};

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
  }

  /** Paints the night for this screen ahead of time, so the click has nothing to wait for. */
  prepare() {
    this.fit();
    this.sky.prepare(this.w, this.h);
    // drawn once unseen, so the pictures are already on the graphics card when the click comes
    const middle = { x: this.w / 2, y: this.h / 2 };
    this.sky.draw(this.ctx, { at: middle, to: middle, zoom: 1 }, middle, 1);
  }

  private fit() {
    const { canvas, ctx } = this;
    this.w = innerWidth;
    this.h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, this.w < 768 ? 1.75 : 2);
    const width = Math.round(this.w * dpr);
    const height = Math.round(this.h * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Covers the page. `onCovered` runs once the dot is at rest, so the route change can't make it stutter. */
  cover(from: Point, word: string, onCovered: () => void) {
    this.stop();
    this.opened = false;
    this.from = from;
    this.measure(word);
    this.sky.prepare(this.w, this.h); // only does work if the click came before the quiet moment did
    document.documentElement.classList.add("diving");
    this.canvas.style.visibility = "visible";

    let t = 0;
    let last = performance.now();
    let covered = false;
    let dive = -1;
    let revealed = false;
    let calm = 0;
    let waited = 0;
    const frame = (now: number) => {
      const real = (now - last) / 1000;
      last = now;
      const dt = Math.min(real, 1 / 30); // a busy frame pauses the motion instead of skipping it
      t += dt;
      if (t >= STOP + 0.06 && !covered) {
        covered = true;
        onCovered();
      }
      if (this.opened && dive < 0) {
        // leave once the new page has finished its heavy first frames
        waited += real;
        calm = real < 0.026 ? calm + 1 : 0;
        const resting = this.hop(t) < 0.02;
        if ((calm >= 3 && resting) || waited > 0.9) dive = 0;
      } else if (dive >= 0) dive += dt / DIVE;

      if (dive > 0.36 && !revealed) {
        revealed = true;
        this.onOpen();
      }
      this.draw(t, Math.max(0, dive));
      if (dive >= 1) return this.stop();
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  /** The new page is in place: fly through as soon as it is ready. */
  open(onOpen: () => void) {
    this.onOpen = onOpen;
    this.opened = true;
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.canvas.style.visibility = "hidden";
    document.documentElement.classList.remove("diving");
  }

  private measure(word: string) {
    const { ctx } = this;
    this.fit();

    // one line on wide screens; on phones each word gets its own ("&" stays with the word before)
    const rows = this.w < this.h ? word.replace(" &", "\u00a0&").split(" ") : [word];
    const family = getComputedStyle(document.body).fontFamily;
    const track = -0.055;
    const at = (size: number) => (this.font = `700 ${size}px ${family}`);
    ctx.font = at(100);
    const width = (s: string) => ctx.measureText(s).width / 100 + track * s.length;
    const widest = Math.max(...rows.map(width)) + 0.24;
    const size = Math.min((this.w * 0.86) / widest, this.h * 0.34, 300);
    this.size = size;
    this.r = Math.max(4, size * 0.088);
    at(size);

    const gap = size * 0.98;
    const top = this.h / 2 - ((rows.length - 1) * gap) / 2 + size * 0.34;
    this.glyphs = [];
    this.lines = rows.map((row, line) => {
      const x = (this.w - (width(row) + (line === rows.length - 1 ? 0.2 : 0)) * size) / 2;
      Array.from(row).forEach((ch, i) => this.glyphs.push({ ch, x: x + width(row.slice(0, i)) * size, line, near: 0 }));
      return { x, y: top + line * gap };
    });
    const lastLine = this.lines[rows.length - 1];
    this.end = { x: lastLine.x + width(rows[rows.length - 1]) * size + this.r * 1.55, y: lastLine.y - this.r };
    this.hit = { x: this.lines[0].x + (width(rows[0]) * size) / 2, y: this.lines[0].y - size * 0.8 };
    this.glyphs.forEach((g) => (g.near = Math.abs(g.x + size * 0.25 - this.hit.x) / this.w + g.line * 0.16));
  }

  /** Height of the waiting hop (0 = resting on the line), in dot sizes. */
  private hop(t: number) {
    const w = t - STOP - 0.42;
    if (w < 0) return 0;
    const u = (w % 0.62) / 0.62;
    return u < 0.74 ? 4 * (u / 0.74) * (1 - u / 0.74) : 0;
  }

  private ball(t: number) {
    const { from, hit, end, r, h } = this;
    const arc = (a: Point, b: Point, u: number, lift: number) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) - 4 * lift * u * (1 - u) });
    const rest = { x: hit.x, y: hit.y - r };
    // squash for a moment around each landing
    const near = Math.min(Math.abs(t - LEAP), Math.abs(t - STOP));
    const squash = Math.max(0, 1 - near / 0.075) * 0.38;
    if (t < LEAP) {
      const u = clamp(t / LEAP);
      return { ...arc(from, rest, u, h * 0.13), r: mix(6, r, clamp(u * 1.4)), squash };
    }
    if (t < STOP) {
      // sideways first, then down: it clears the last letter before dropping in beside it
      const u = (t - LEAP) / BOUNCE;
      return { x: mix(rest.x, end.x, 1 - (1 - u) ** 2.6), y: arc(rest, end, u, Math.max(h * 0.17, this.size * 0.55)).y, r, squash };
    }
    const hop = this.hop(t);
    return { x: end.x, y: end.y - hop * r * 5, r, squash };
  }

  private draw(t: number, dive: number) {
    const { ctx, w, h, size, end } = this;
    ctx.clearRect(0, 0, w, h);

    // ---- camera: straight into the dot (even zoom = exponential scale)
    const e = dive ** 1.7 * (1.7 - 0.7 * dive);
    const full = (Math.hypot(w, h) / 2 / this.r) * 1.16;
    const zoom = full ** e;
    const pan = inOut(clamp(dive * 1.5));
    const cx = mix(end.x, w / 2, pan);
    const cy = mix(end.y, h / 2, pan);

    // ---- night spreads from the click; the sky is far away, so it passes slower than the name
    const b = this.ball(t);
    const reach = Math.hypot(Math.max(this.from.x, w - this.from.x), Math.max(this.from.y, h - this.from.y));
    const night = inOut(clamp(t / (LEAP + 0.04)));
    const flare = Math.max(0, 1 - Math.abs(t - LEAP - 0.05) / 0.2, 1 - Math.abs(t - STOP - 0.05) / 0.26);
    const view = {
      at: end,
      to: { x: mix(end.x, cx, 0.32), y: mix(end.y, cy, 0.32) },
      zoom: 1 + 1.5 * e,
    };
    ctx.save();
    if (night < 1) {
      ctx.beginPath();
      ctx.arc(this.from.x, this.from.y, reach * night, 0, Math.PI * 2);
      ctx.clip();
    }
    this.sky.draw(ctx, view, dive > 0 ? { x: cx, y: cy } : b, clamp(t / LEAP) * (0.86 + 0.34 * flare));
    ctx.restore();

    // ---- the name
    const since = t - LEAP + 0.02;
    if (since > 0) {
      ctx.font = this.font;
      ctx.fillStyle = PAPER;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(zoom, zoom);
      ctx.translate(-end.x, -end.y);
      const landed = t - STOP;
      this.lines.forEach((line, li) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-w, line.y - size * 1.3, w * 3, size * 1.56);
        ctx.clip();
        for (const g of this.glyphs) {
          if (g.line !== li) continue;
          const up = clamp((since - g.near * 0.42) / 0.4);
          if (up <= 0) continue;
          const sx = cx + (g.x - end.x) * zoom;
          if (dive > 0 && (sx > w || sx + size * zoom < 0)) continue; // already flown past
          // the last landing sends a small dip back through the letters
          const wave = landed - (end.x - g.x) / w / 3.2;
          const dip = wave > 0 && wave < 0.3 ? Math.sin((wave / 0.3) * Math.PI) * size * 0.045 : 0;
          ctx.fillText(g.ch, g.x, line.y + (1 - backOut(up)) * size * 1.25 + dip);
        }
        ctx.restore();
      });
      ctx.restore();
    }

    // ---- the dot, and the new page through it
    const radius = b.r * zoom;
    ctx.fillStyle = BLUE;
    ctx.beginPath();
    if (dive > 0) ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    else ctx.ellipse(b.x, b.y + b.r * b.squash, b.r * (1 + b.squash * 0.7), b.r * (1 - b.squash), 0, 0, Math.PI * 2);
    ctx.fill();
    if (dive > 0) {
      const iris = inOut(clamp(dive / 0.62)) * 0.95;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(cx, cy, radius * iris, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }
  }
}
