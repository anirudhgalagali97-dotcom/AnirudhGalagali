import { TEMPLATES, templateFilm, templateShot } from "@/lib/templates";

/**
 * The motion behind /templates: one design in the light, the next ones waiting at its sides.
 *  - `pos` glides towards `aim`; whole numbers are designs, and it goes round for ever.
 *  - Drag, scroll, arrow keys, or a click on a waiting design move it along; it always comes to rest on one.
 *  - At rest, the design plays its loading screen once and leans a little towards the pointer.
 * Side by side on wide screens, one above the other on tall ones.
 */

const N = TEMPLATES.length;
const SIDE = 3; // designs kept ready on each side
const RATIO = 1.6;
const LEAN = 2.6; // degrees towards the pointer
const NUDGE = 0.07; // how far a drag or scroll must go to count as "next"

const mod = (a: number, n: number) => ((a % n) + n) % n;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

type Card = { el: HTMLElement; img: HTMLImageElement; n: number };

export class Reel {
  private cards: Card[];
  private film = document.createElement("video");
  private filmTimer?: ReturnType<typeof setTimeout>;
  private snapTimer?: ReturnType<typeof setTimeout>;
  private pos = 0;
  private aim = 0;
  /** The design it last came to rest on. */
  private home = 0;
  private told = -1;
  private playing = false;
  private w = 1;
  private gap = 1;
  private small = 0.74;
  private upright = false;
  private lean = { x: 0, y: 0, toX: 0, toY: 0 };
  private grab: { id: number; x: number; y: number; from: number; moved: boolean; v: number; t: number } | null = null;
  private raf = 0;
  private last = 0;
  private off = new AbortController();
  private ro: ResizeObserver;

  constructor(
    private stage: HTMLElement,
    private reduced: boolean,
    private onChange: (design: number) => void,
  ) {
    this.cards = Array.from({ length: SIDE * 2 + 1 }, () => {
      const el = document.createElement("div");
      const img = document.createElement("img");
      el.className = "reel__card";
      img.alt = "";
      img.draggable = false;
      el.append(img);
      return { el, img, n: -1 };
    });
    stage.replaceChildren(...this.cards.map((c) => c.el));
    this.film.className = "reel__film";
    this.film.muted = this.film.playsInline = true;
    this.film.addEventListener("playing", () => (this.film.dataset.playing = "true"));
    this.measure();
    this.ro = new ResizeObserver(() => this.measure());
    this.ro.observe(stage);
    this.listen();
    this.draw();
    stage.dataset.ready = "true";
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.snapTimer);
    this.stopFilm();
    this.ro.disconnect();
    this.off.abort();
    this.stage.replaceChildren();
  }

  /** Moves on by whole designs. */
  step(by: number) {
    clearTimeout(this.snapTimer);
    this.home = this.aim = Math.round(this.aim) + by;
  }

  /** Goes to a design by the shortest way; a long way is cut short behind a quick fade. */
  goTo(n: number) {
    const by = mod(n - this.home + N / 2, N) - N / 2;
    if (!by) return;
    clearTimeout(this.snapTimer);
    this.home += by;
    this.aim = this.home;
    if (Math.abs(by) <= SIDE) return;
    this.pos = this.aim - Math.sign(by) * 0.6;
    if (!this.reduced) this.stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease-out" });
  }

  // ---------------------------------------------------------------- layout and motion

  private measure() {
    const W = this.stage.clientWidth || 1;
    const H = this.stage.clientHeight || 1;
    this.upright = W < 520 || H > W * 0.9;
    this.small = this.upright ? 0.84 : 0.74;
    this.w = Math.round(this.upright ? Math.min(W - 40, H * 0.86 * RATIO, Math.max(H * 0.5 * RATIO, 320)) : Math.min(H * RATIO, W * 0.66));
    this.gap = this.upright ? 18 : clamp(W * 0.045, 24, 84);
    this.stage.style.setProperty("--w", `${this.w}px`);
    // the words below line up with the design
    const page = this.stage.parentElement;
    page?.style.setProperty("--reel", `${this.w}px`);
    if (page) page.dataset.upright = String(this.upright);
  }

  private frame = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 1 / 20);
    this.last = now;
    this.pos += (this.aim - this.pos) * (this.reduced ? 1 : ease(this.grab?.moved ? 22 : 6.5, dt));
    const still = Math.abs(this.aim - this.pos) < 0.004 && this.aim === this.home && !this.grab?.moved;
    if (still) this.pos = this.aim;
    if (still && !this.playing) this.startFilm();
    if (Math.abs(this.pos - this.home) > 0.25) this.stopFilm();
    for (const k of ["x", "y"] as const) this.lean[k] += (this.lean[k === "x" ? "toX" : "toY"] - this.lean[k]) * ease(5, dt);
    this.draw();
    this.raf = requestAnimationFrame(this.frame);
  };

  private draw() {
    const middle = Math.round(this.pos);
    const now = mod(middle, N);
    if (now !== this.told) this.onChange((this.told = now));
    const length = this.upright ? this.w / RATIO : this.w;
    for (let k = middle - SIDE; k <= middle + SIDE; k++) {
      const c = this.cards[mod(k, this.cards.length)];
      const n = mod(k, N);
      if (c.n !== n) {
        c.n = n;
        c.img.src = templateShot(TEMPLATES[n].slug);
      }
      const d = k - this.pos;
      const far = Math.min(Math.abs(d), 1);
      const scale = 1 - (1 - this.small) * far;
      // edge to edge with the same gap, whatever the size
      const next = length / 2 + this.gap + (length * this.small) / 2;
      const along = Math.sign(d) * (far * next + Math.max(0, Math.abs(d) - 1) * (length * this.small + this.gap));
      const turn = clamp(d, -1, 1) * 13;
      const near = 1 - far;
      const rx = (this.upright ? turn * 0.8 : 0) - this.lean.y * LEAN * near;
      const ry = (this.upright ? 0 : -turn) + this.lean.x * LEAN * near;
      const s = c.el.style;
      s.transform = `translate(-50%, -50%) translate3d(${this.upright ? 0 : along.toFixed(2)}px, ${this.upright ? along.toFixed(2) : 0}px, 0) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
      s.opacity = (1 - clamp(Math.abs(d) - 1.6, 0, 1)).toFixed(3);
      s.zIndex = String(10 - Math.round(Math.abs(d)));
      s.setProperty("--near", near.toFixed(3));
      const label = Math.abs(d) < 0.5 ? undefined : d > 0 ? "Next" : "Back";
      if (c.el.dataset.cursorLabel !== label) {
        if (label) c.el.dataset.cursorLabel = label;
        else delete c.el.dataset.cursorLabel;
      }
    }
  }

  // ---------------------------------------------------------------- the loading screen

  private startFilm() {
    this.playing = true;
    if (this.reduced) return;
    const c = this.cards[mod(this.home, this.cards.length)];
    this.filmTimer = setTimeout(() => {
      c.el.append(this.film);
      this.film.src = templateFilm(TEMPLATES[c.n].slug);
      this.film.play().catch(() => {});
    }, 260);
  }

  private stopFilm() {
    if (!this.playing) return;
    this.playing = false;
    clearTimeout(this.filmTimer);
    delete this.film.dataset.playing;
    if (!this.film.hasAttribute("src")) return;
    this.film.removeAttribute("src");
    this.film.load(); // stops the download
    this.film.remove();
  }

  // ---------------------------------------------------------------- pointer, wheel and keyboard

  /** Comes to rest on the design being moved towards, even after a short push. */
  private snap() {
    const by = this.aim - this.home;
    this.home = Math.abs(by) < NUDGE ? this.home : by > 0 ? Math.max(this.home + 1, Math.round(this.aim)) : Math.min(this.home - 1, Math.round(this.aim));
    this.aim = this.home;
  }

  private listen() {
    const { stage } = this;
    const opts = { signal: this.off.signal };
    const size = () => (this.upright ? (this.w / RATIO) * 0.9 : this.w * 0.8);

    stage.addEventListener("pointermove", (e) => {
      const g = this.grab;
      if (g && g.id === e.pointerId) {
        const dx = e.clientX - g.x;
        const dy = e.clientY - g.y;
        const d = this.upright && Math.abs(dy) > Math.abs(dx) ? dy : dx;
        if (!g.moved && Math.abs(d) > 7) {
          g.moved = true;
          clearTimeout(this.snapTimer);
          stage.setPointerCapture(e.pointerId);
          stage.dataset.held = "true";
        }
        if (!g.moved) return;
        const aim = g.from - d / size();
        const dt = Math.max(e.timeStamp - g.t, 1) / 1000;
        g.v += ((aim - this.aim) / dt - g.v) * 0.4;
        g.t = e.timeStamp;
        this.aim = aim;
        return;
      }
      if (e.pointerType !== "mouse" || this.reduced) return;
      const r = stage.getBoundingClientRect();
      this.lean.toX = clamp((e.clientX - r.left - r.width / 2) / (this.w / 2), -1, 1);
      this.lean.toY = clamp((e.clientY - r.top - r.height / 2) / (r.height / 2), -1, 1);
    }, opts);
    stage.addEventListener("pointerleave", () => (this.lean.toX = this.lean.toY = 0), opts);

    stage.addEventListener("pointerdown", (e) => {
      if (e.button || this.grab) return;
      this.grab = { id: e.pointerId, x: e.clientX, y: e.clientY, from: this.aim, moved: false, v: 0, t: e.timeStamp };
    }, opts);
    const release = (e: PointerEvent) => {
      const g = this.grab;
      if (!g || g.id !== e.pointerId) return;
      this.grab = null;
      delete stage.dataset.held;
      if (g.moved) {
        if (e.timeStamp - g.t < 80) this.aim += clamp(g.v * 0.12, -1.4, 1.4); // a flick carries on
        return this.snap();
      }
      if (e.type !== "pointerup") return;
      const at = this.cards.find((c) => c.el.contains(e.target as Node));
      if (!at) return;
      if (at.n !== mod(this.home, N)) return this.goTo(at.n);
      this.stopFilm(); // clicked: play it again
    };
    addEventListener("pointerup", release, opts);
    addEventListener("pointercancel", release, opts);

    stage.addEventListener("wheel", (e) => {
      if (e.ctrlKey) return; // zooming the page
      e.preventDefault();
      const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 32 : 1);
      this.aim += clamp(d, -160, 160) / 620;
      clearTimeout(this.snapTimer);
      this.snapTimer = setTimeout(() => this.snap(), 110);
    }, { ...opts, passive: false });

    stage.addEventListener("keydown", (e) => {
      const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
      if (!by) return;
      e.preventDefault();
      this.step(by);
    }, opts);
  }
}
