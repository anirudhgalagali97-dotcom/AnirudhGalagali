/**
 * The motion behind /templates: every design is a floating card on one fixed screen.
 *  - A slow current carries the cards around the title; they nudge and bounce off one another.
 *  - Now and then one swells for a few seconds, so each gets a turn at being seen.
 *  - A quick sweep of the mouse blows nearby cards along; any card can be dragged and thrown.
 *  - Resting on a card (or tapping, or tabbing to it) opens it: it stops, grows, and the others make room
 *    for it and its note.
 * All of it runs from one frame loop that only writes transforms. Units are px and seconds.
 */

const SHAPE = 0.625; // every capture is 16:10
const EDGE = 14;
const GAP = 12;
const NOTE_GAP = 14;
const HOLD = { open: 70, close: 130 }; // ms the pointer must mean it
const SWELL = { every: 3.4, last: 4.5, by: 1.5 };
const BUMP = 90; // px/s: gentler meetings slide past each other, harder ones bounce

type Box = { x: number; y: number; w: number; h: number }; // centre and size
type Card = Box & {
  el: HTMLElement;
  size: number;
  vx: number;
  vy: number;
  base: number;
  lean: number;
  phase: number;
  /** How far out it circles (0 is the middle, 0.5 the edge), and how briskly. */
  lane: number;
  pace: number;
  delay: number;
  swell: number;
};
type Grab = { i: number; id: number; dx: number; dy: number; x: number; y: number; fromX: number; fromY: number; moving: boolean };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

export class Drift {
  private cards: Card[];
  private W = 0;
  private H = 0;
  private top = EDGE;
  private wide = true;
  private openW = 400;
  private walls: Box[] = [];
  private note: { el: HTMLElement; w: number; h: number; box: Box; block: Box } | null = null;
  private open = -1;
  private pinned = false;
  /** Closed by hand while the pointer is still on it: stays closed until the pointer leaves. */
  private dismissed = -1;
  private intent: { i: number; timer: ReturnType<typeof setTimeout> } | null = null;
  private grab: Grab | null = null;
  private threw = false;
  private pointer = { x: 0, y: 0, t: 0 };
  private time = 0;
  private entered = 0;
  private nextSwell = 5;
  private raf = 0;
  private last = 0;
  private off = new AbortController();
  private ro: ResizeObserver;

  constructor(
    private stage: HTMLElement,
    private title: HTMLElement,
    els: HTMLElement[],
    sizes: number[],
    private reduced: boolean,
    private onOpen: (i: number) => void,
  ) {
    this.cards = els.map((el, i) => ({
      el, size: sizes[i], x: 0, y: 0, w: 1, h: 1, vx: 0, vy: 0, base: 1, lean: 0,
      phase: Math.random() * 6.28, delay: Math.random() * 0.55, swell: 0, lane: 0, pace: 1 + Math.random() * 0.15,
    }));
    this.measure();
    this.scatter();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(stage);
    this.ro.observe(title);
    this.listen();
    if (reduced) this.entered = 9;
    this.draw();
    if (!reduced) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.intent?.timer);
    this.ro.disconnect();
    this.off.abort();
  }

  // ---------------------------------------------------------------- layout

  private measure() {
    const s = this.stage.getBoundingClientRect();
    const t = this.title.getBoundingClientRect();
    this.W = s.width;
    this.H = s.height;
    this.wide = s.width >= 768;
    this.openW = Math.round(this.wide ? clamp(Math.min(s.width * 0.31, s.height * 0.62), Math.min(s.width * 0.46, s.height * 0.55, 400), 560) : Math.min(s.width * 0.74, s.height * 0.5));
    // wide screens: the cards flow around the title; phones: the title sits above them
    this.top = this.wide ? EDGE : t.bottom - s.top + 18;
    this.walls = this.wide
      ? [{ x: t.left - s.left + t.width / 2, y: t.top - s.top + t.height / 2, w: t.width + 12, h: t.height + 8 }]
      : [];
    const free = this.W * (this.H - this.top) - this.walls.reduce((sum, b) => sum + b.w * b.h, 0);
    const unit = Math.sqrt((free * (this.W >= 1024 ? 0.39 : 0.35)) / this.cards.reduce((sum, c) => sum + c.size * c.size * SHAPE, 0));
    this.cards.forEach((c, i) => {
      c.base = Math.min(unit * c.size, this.openW * 0.8);
      const inner = this.wide ? 0.27 : 0.1;
      c.lane = inner + (0.41 - inner) * Math.sqrt(((i * 7) % this.cards.length) / this.cards.length); // more room further out
    });
    this.stage.style.setProperty("--card", `${this.openW}px`);
  }

  /** A fresh random arrangement each visit: shuffled over a loose grid, then settled so nothing overlaps. */
  private scatter() {
    const n = this.cards.length;
    const h = this.H - this.top;
    const cols = Math.max(2, Math.round(Math.sqrt((n * this.W * SHAPE) / h)));
    const rows = Math.ceil(n / cols);
    const seats = Array.from({ length: cols * rows }, (_, i) => i);
    for (let i = seats.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [seats[i], seats[j]] = [seats[j], seats[i]];
    }
    this.cards.forEach((c, i) => {
      c.x = ((seats[i] % cols) + 0.5 + (Math.random() - 0.5) * 0.7) * (this.W / cols);
      c.y = this.top + (Math.floor(seats[i] / cols) + 0.5 + (Math.random() - 0.5) * 0.7) * (h / rows);
      this.setWidth(c, c.base);
    });
    this.settle();
  }

  private settle() {
    for (let k = 0; k < 420; k++) this.separate(1 / 30);
    for (const c of this.cards) c.vx = c.vy = 0;
  }

  private resize() {
    const { W, H, top } = this;
    this.measure();
    if (W === this.W && H === this.H && top === this.top) return;
    for (const c of this.cards) {
      c.x *= this.W / W;
      c.y = this.top + ((c.y - top) / (H - top)) * (this.H - this.top);
      if (this.reduced) this.setWidth(c, c.base);
    }
    if (this.reduced) {
      this.settle();
      this.draw();
    }
  }

  private setWidth(c: Card, w: number) {
    c.w = w;
    c.h = w * SHAPE;
  }

  // ---------------------------------------------------------------- motion

  private frame = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 1 / 20);
    this.last = now;
    this.time += dt;
    this.entered += dt;
    this.step(dt);
    this.draw();
    this.raf = requestAnimationFrame(this.frame);
  };

  private step(dt: number) {
    const t = this.time;
    const cx = this.W / 2;
    const cy = (this.top + this.H) / 2;
    const cruise = clamp(Math.min(this.W, this.H) * 0.055, 36, 50) * (this.open >= 0 ? 0.5 : 1); // calmer while you read

    if (this.open < 0 && !this.grab?.moving && t > this.nextSwell) {
      this.nextSwell = t + SWELL.every;
      this.cards[Math.floor(Math.random() * this.cards.length)].swell = SWELL.last;
    }

    this.cards.forEach((c, i) => {
      const held = this.grab?.moving && this.grab.i === i;
      c.swell = Math.max(0, c.swell - dt);
      const want = i === this.open ? this.openW : held ? c.base * 1.25 : this.open >= 0 ? c.base * (this.wide ? 0.88 : 0.74) : c.swell ? c.base * SWELL.by : c.base;
      this.setWidth(c, c.w + (want - c.w) * ease(i === this.open || held ? 9 : 3.2, dt));

      if (held && this.grab) {
        const nx = c.x + (this.grab.x + this.grab.dx - c.x) * ease(26, dt);
        const ny = c.y + (this.grab.y + this.grab.dy - c.y) * ease(26, dt);
        c.vx += ((nx - c.x) / dt - c.vx) * ease(18, dt);
        c.vy += ((ny - c.y) / dt - c.vy) * ease(18, dt);
        c.x = nx;
        c.y = ny;
      } else if (i === this.open) {
        c.vx = c.vy = 0;
      } else {
        // the current: round the screen in a lane of its own (lanes are rounded rectangles, so the corners
        // stay in play), with slow eddies that keep any two cards from travelling in step
        const ex = (c.x - cx) / this.W;
        const ey = (c.y - cy) / (this.H - this.top);
        const at = Math.pow(ex ** 4 + ey ** 4, 0.25) || 0.01;
        const gx = ex ** 3 / this.W;
        const gy = ey ** 3 / (this.H - this.top);
        const g = Math.hypot(gx, gy) || 1;
        const pull = clamp((c.lane - at) * 7, -0.9, 0.9);
        const flowX = (-gy / g) * c.pace + (gx / g) * pull + Math.sin(c.y * 0.006 + t * 0.21 + c.phase) * 0.4;
        const flowY = (gx / g) * c.pace + (gy / g) * pull + Math.cos(c.x * 0.005 - t * 0.17 + c.phase * 2) * 0.4;
        const k = ease(1.25, dt);
        c.vx += (flowX * cruise - c.vx) * k;
        c.vy += (flowY * cruise - c.vy) * k;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
      }
      c.lean += (clamp(c.vx * 0.011, -9, 9) * (i === this.open ? 0 : 1) - c.lean) * ease(6, dt);
    });
    this.placeNote();
    this.separate(dt);
  }

  /** Pushes overlapping cards apart and trades their speed; open and held cards don't give way. */
  private separate(dt: number) {
    const { cards } = this;
    const give = ease(22, dt);
    const solid = (i: number) => i === this.open || (this.grab?.moving && this.grab.i === i);
    for (let i = 0; i < cards.length; i++) {
      const a = cards[i];
      const fixedA = solid(i);
      for (let j = i + 1; j < cards.length; j++) {
        const b = cards[j];
        const fixedB = solid(j);
        if (fixedA && fixedB) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const ox = (a.w + b.w) / 2 + GAP - Math.abs(dx);
        const oy = (a.h + b.h) / 2 + GAP - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        const shareA = fixedA ? 0 : fixedB ? 1 : b.w / (a.w + b.w); // the smaller one moves more
        if (ox < oy) {
          const s = dx < 0 ? -1 : 1;
          a.x -= s * ox * give * shareA;
          b.x += s * ox * give * (1 - shareA);
          const hit = (a.vx - b.vx) * s;
          if (hit > BUMP) {
            a.vx -= s * hit * 1.5 * shareA;
            b.vx += s * hit * 1.5 * (1 - shareA);
          }
        } else {
          const s = dy < 0 ? -1 : 1;
          a.y -= s * oy * give * shareA;
          b.y += s * oy * give * (1 - shareA);
          const hit = (a.vy - b.vy) * s;
          if (hit > BUMP) {
            a.vy -= s * hit * 1.5 * shareA;
            b.vy += s * hit * 1.5 * (1 - shareA);
          }
        }
      }
    }
    // the open card and its note count as one block, so nothing gets caught between them or against the title
    const block = this.note && this.open >= 0 ? this.note.block : null;
    const walls = block ? [block, ...this.walls.filter((b) => Math.abs(b.x - block.x) > (b.w + block.w) / 2 || Math.abs(b.y - block.y) > (b.h + block.h) / 2)] : this.walls;
    cards.forEach((c, i) => {
      if (!solid(i)) {
        for (const b of walls) {
          const dx = c.x - b.x;
          const dy = c.y - b.y;
          const ox = (c.w + b.w) / 2 + GAP * 0.5 - Math.abs(dx);
          const oy = (c.h + b.h) / 2 + GAP * 0.5 - Math.abs(dy);
          if (ox <= 0 || oy <= 0) continue;
          if (ox < oy) {
            const s = dx < 0 ? -1 : 1;
            c.x += s * ox * give;
            if (c.vx * s < 0) c.vx *= -0.6;
          } else {
            const s = dy < 0 ? -1 : 1;
            c.y += s * oy * give;
            if (c.vy * s < 0) c.vy *= -0.6;
          }
        }
      }
      this.contain(c);
    });
  }

  private contain(c: Card) {
    const x = clamp(c.x, EDGE + c.w / 2, this.W - EDGE - c.w / 2);
    const y = clamp(c.y, this.top + c.h / 2, this.H - EDGE - c.h / 2);
    if (x !== c.x && (x - c.x) * c.vx < 0) c.vx *= -0.6;
    if (y !== c.y && (y - c.y) * c.vy < 0) c.vy *= -0.6;
    c.x = x;
    c.y = y;
  }

  private draw() {
    const cx = this.W / 2;
    const cy = (this.top + this.H) / 2;
    this.cards.forEach((c, i) => {
      // arriving: every card flies out from behind the title
      const p = clamp((this.entered - c.delay) / 1.5, 0, 1);
      const e = 1 - Math.pow(1 - p, 4);
      const x = cx + (c.x - cx) * e;
      const y = cy + (c.y - cy) * e;
      c.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${c.lean.toFixed(2)}deg) scale(${((c.w / this.openW) * (0.3 + 0.7 * e)).toFixed(4)})`;
      c.el.style.opacity = String(Math.min(1, p * 5));
      c.el.style.zIndex = i === this.open ? "3" : this.grab?.moving && this.grab.i === i ? "4" : "1";
    });
    if (this.note) this.note.el.style.transform = `translate3d(${this.note.box.x - this.note.w / 2}px, ${this.note.box.y - this.note.h / 2}px, 0)`;
  }

  // ---------------------------------------------------------------- the open card and its note

  setNote(el: HTMLElement | null) {
    this.note = el && { el, w: el.offsetWidth, h: el.offsetHeight, box: { x: 0, y: 0, w: el.offsetWidth, h: el.offsetHeight }, block: { x: 0, y: 0, w: 0, h: 0 } };
    this.placeNote();
    this.draw();
  }

  /** Beside the open card where there is room, otherwise under or over it. */
  private placeNote() {
    const c = this.cards[this.open];
    if (!c || !this.note) return;
    const { w, h, box } = this.note;
    const fullH = this.openW * SHAPE;
    // where the card will rest once it has finished growing
    const x = clamp(c.x, EDGE + this.openW / 2, this.W - EDGE - this.openW / 2);
    const y = clamp(c.y, this.top + fullH / 2, this.H - EDGE - fullH / 2);
    const side = this.openW / 2 + NOTE_GAP + w;
    if (x + side <= this.W - EDGE || x - side >= EDGE) {
      box.x = x + (x + side <= this.W - EDGE ? 1 : -1) * (side - w / 2);
      box.y = clamp(y, EDGE + h / 2, this.H - EDGE - h / 2);
    } else {
      const reach = fullH / 2 + NOTE_GAP + h;
      box.x = clamp(x, EDGE + w / 2, this.W - EDGE - w / 2);
      box.y = clamp(y + (y + reach <= this.H - EDGE ? 1 : -1) * (reach - h / 2), EDGE + h / 2, this.H - EDGE - h / 2);
    }
    const l = Math.min(x - this.openW / 2, box.x - w / 2);
    const r = Math.max(x + this.openW / 2, box.x + w / 2);
    const t = Math.min(y - fullH / 2, box.y - h / 2);
    const b = Math.max(y + fullH / 2, box.y + h / 2);
    this.note.block = { x: (l + r) / 2, y: (t + b) / 2, w: r - l, h: b - t };
  }

  private show(i: number, pinned = false) {
    clearTimeout(this.intent?.timer);
    this.intent = null;
    this.pinned = i >= 0 && pinned;
    if (i === this.open) return;
    const before = this.cards[this.open];
    this.open = i;
    if (i >= 0) this.dismissed = -1;
    this.stage.dataset.open = String(i >= 0);
    if (this.reduced) {
      if (before) this.setWidth(before, before.base);
      if (i >= 0) {
        const c = this.cards[i];
        this.setWidth(c, this.openW);
        this.contain(c);
      } else this.settle();
      this.draw();
    }
    this.onOpen(i);
  }

  private consider(i: number) {
    const now = this.intent ? this.intent.i : this.open;
    if (i === now) return;
    clearTimeout(this.intent?.timer);
    this.intent = null;
    if (i === this.open || (i < 0 && this.pinned)) return;
    this.intent = { i, timer: setTimeout(() => this.show(i), i < 0 ? HOLD.close : HOLD.open) };
  }

  // ---------------------------------------------------------------- pointer and keyboard

  private listen() {
    const at = (e: Event) => this.cards.findIndex((c) => c.el.contains(e.target as Node));
    const opts = { signal: this.off.signal };
    const { stage } = this;

    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const g = this.grab;
      if (g && g.id === e.pointerId) {
        g.x = x;
        g.y = y;
        if (!g.moving && Math.hypot(x - g.fromX, y - g.fromY) > 7 && !this.reduced) {
          this.show(-1);
          g.moving = true;
          this.cards[g.i].el.setPointerCapture(e.pointerId);
          stage.dataset.held = "true";
        }
        return;
      }
      if (e.pointerType !== "mouse") return;
      const i = at(e);
      if (i !== this.dismissed) this.dismissed = -1;
      this.consider(i === this.dismissed ? -1 : i);
      this.gust(x, y, e.timeStamp);
    }, opts);
    stage.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && !this.grab && this.consider(-1), opts);

    stage.addEventListener("pointerdown", (e) => {
      this.threw = false;
      const i = at(e);
      if (i < 0) return this.show(-1);
      if (e.button || this.grab) return;
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const c = this.cards[i];
      this.grab = { i, id: e.pointerId, x, y, fromX: x, fromY: y, dx: c.x - x, dy: c.y - y, moving: false };
    }, opts);
    const release = (e: PointerEvent) => {
      const g = this.grab;
      if (!g || g.id !== e.pointerId) return;
      this.grab = null;
      delete stage.dataset.held;
      if (!g.moving) return;
      this.threw = true;
      const c = this.cards[g.i];
      const k = Math.min(1, 1700 / (Math.hypot(c.vx, c.vy) || 1));
      c.vx *= k;
      c.vy *= k;
    };
    addEventListener("pointerup", release, opts);
    addEventListener("pointercancel", release, opts);

    stage.addEventListener("click", (e) => {
      const i = at(e);
      if (i < 0 || this.threw) return void (this.threw = false);
      if (i === this.open && this.pinned) {
        this.show(-1);
        this.dismissed = i;
      } else this.show(i, true);
    }, opts);
    stage.addEventListener("focusin", (e) => (e.target as Element).matches(":focus-visible") && this.show(at(e)), opts);
    stage.addEventListener("focusout", (e) => at(e) === this.open && this.show(-1), opts);
    addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || this.open < 0) return;
      const i = this.open;
      this.show(-1);
      this.dismissed = i;
    }, opts);
  }

  /** A quick sweep of the mouse is a gust; slow, aimed movement leaves the cards alone. */
  private gust(x: number, y: number, now: number) {
    const p = this.pointer;
    const dt = Math.max(now - p.t, 1) / 1000;
    const vx = (x - p.x) / dt;
    const vy = (y - p.y) / dt;
    this.pointer = { x, y, t: now };
    const v = Math.hypot(vx, vy);
    if (dt > 0.1 || v < 900 || this.open >= 0) return;
    const push = Math.min(v, 3200) * 0.05;
    for (const c of this.cards) {
      const near = Math.exp(-((c.x - x) ** 2 + (c.y - y) ** 2) / 34000);
      c.vx += (vx / v) * push * near;
      c.vy += (vy / v) * push * near;
    }
  }
}
