"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * The cursor is the blue full stop from `anirudh.`, let loose on the page (mouse only).
 *  - dot:   always exactly at the pointer; leans into fast movement like a drop of ink
 *  - wrap:  over small links and buttons, the dot melts into a soft outline that hugs their shape
 *  - tag:   over large targets with `data-cursor-label`, the dot opens into a pill with the word inside
 *  - text:  over fields, it stands up into a text bar
 *  - trail: a quick movement draws a hair-thin contrail that thins out within a moment;
 *           slow movement, reading and typing leave nothing
 *  - tools: only inside `data-cursor-tools` (the Toolbox), in place of the contrail: moving shakes
 *           loose mini tiles of AI tools, a click throws a handful, resting gathers them into orbit
 *  - quiet: over things that already answer the pointer themselves (`data-cursor="quiet"`)
 */
type Mode = "dot" | "wrap" | "tag" | "text" | "quiet";

const TOOLS = [
  "claude", "claude-code", "codex", "cursor", "gemini", "openai",
  "mcp", "copilot", "n8n", "langchain", "antigravity", "ollama",
];
const POOL = 16;
const STRIDE = 105; // px of travel between tiles
const ORBIT = { count: 7, radius: 58, after: 800 };

/** One tile: flying free (`life` counts down), or held in orbit (`seat` ≥ 0). */
type Tile = { x: number; y: number; vx: number; vy: number; rot: number; spin: number; age: number; life: number; seat: number; size: number };

/** The contrail: how long a point lasts (ms), its longest reach and thickest width (px), and the speeds (px/s) it fades in over. */
const TRAIL = { life: 340, reach: 230, width: 2.4, from: 350, full: 1500 };

const GAP = 6; // space between a wrapped element and its outline
const MAX_WRAP = { w: 380, h: 84 };

/** The dot at rest, and the pill it opens into: its height and the space beside the word (px). */
const DOT = 13;
const PILL = { h: 34, side: 15 };

export function Cursor() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const skinRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<SVGSVGElement>(null);
  const refresh = useRef<() => void>(() => {});

  // a new page can put something else under a still pointer
  useEffect(() => refresh.current(), [pathname]);

  useEffect(() => {
    const root = rootRef.current;
    const dot = dotRef.current;
    const skin = skinRef.current;
    const tag = tagRef.current;
    const pop = popRef.current;
    const tray = tilesRef.current;
    const vapour = trailRef.current?.querySelector("path");
    const fade = trailRef.current?.querySelector("linearGradient");
    const html = document.documentElement;
    if (!root || !dot || !skin || !tag || !pop || !tray || !vapour || !fade) return;
    if (html.classList.contains("reduced") || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let mode: Mode = "dot";
    let target: Element | null = null;
    let radius = 0;
    let shown = false;
    let down = 0;
    let press = 0;
    let raf = 0;
    let last = 0;
    let stale = false; // the page moved under the pointer
    const at = { x: 0, y: 0 };
    const prev = { x: 0, y: 0 };
    const vel = { x: 0, y: 0 };
    // the outline: centre, size and corner, each on its own spring
    const box = { x: 0, y: 0, w: 0, h: 0, r: 0, a: 0 };
    const speed = { x: 0, y: 0, w: 0, h: 0, r: 0, a: 0 };
    // the pill: how far the dot has opened (0 to 1), and the width its word asks for
    const pill = { open: 0, v: 0, w: 60, wv: 0, to: 60 };
    /** Writes the word; if one is already showing, the new one rises into its place. */
    const say = (word: string) => {
      if (tag.textContent === word) return;
      tag.textContent = word;
      pill.to = tag.offsetWidth + PILL.side * 2;
      if (pill.open < 0.2) Object.assign(pill, { w: pill.to, wv: 0 });
      else tag.animate([{ opacity: 0, translate: "0 7px" }, { opacity: 1, translate: "0 0" }], { duration: 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    };

    // ---- the contrail
    let trail: { x: number; y: number; t: number }[] = [];
    let strength = 0;
    /** Redraws the contrail as one tapered shape; returns whether any of it is left. */
    const stream = (now: number, v: number, dt: number) => {
      const free = shown && !tools && (mode === "dot" || mode === "tag");
      const want = free ? Math.min(1, Math.max(0, (v - TRAIL.from) / (TRAIL.full - TRAIL.from))) : 0;
      strength += (want - strength) * (1 - Math.exp(-(want > strength ? 12 : 7) * dt));
      const tip = trail[trail.length - 1];
      if (!tip || Math.hypot(at.x - tip.x, at.y - tip.y) > 3) trail.push({ x: at.x, y: at.y, t: now });
      trail = trail.filter((p) => now - p.t < TRAIL.life);

      // walk back from the dot, keeping only as much as the longest reach
      const line = [{ x: at.x, y: at.y }];
      let length = 0;
      for (let i = trail.length - 1; i >= 0 && length < TRAIL.reach; i--) {
        const a = line[line.length - 1];
        const step = Math.hypot(trail[i].x - a.x, trail[i].y - a.y);
        if (step < 2) continue;
        const k = Math.min(1, (TRAIL.reach - length) / step);
        line.push({ x: a.x + (trail[i].x - a.x) * k, y: a.y + (trail[i].y - a.y) * k });
        length += step * k;
      }
      if (line.length < 3 || strength < 0.02) {
        vapour.style.opacity = "0";
        return trail.length > 0 && strength >= 0.02;
      }
      // both edges of the taper, rounded through the midpoints
      const n = line.length - 1;
      const edge = (side: 1 | -1) =>
        line.map((p, i) => {
          const a = line[Math.max(0, i - 1)];
          const b = line[Math.min(n, i + 1)];
          const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const w = (TRAIL.width / 2) * (1 - i / n) * side;
          return [p.x - ((b.y - a.y) / l) * w, p.y + ((b.x - a.x) / l) * w];
        });
      const curve = (pts: number[][]) =>
        pts
          .slice(1)
          .map((p, i) => `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${((pts[i][0] + p[0]) / 2).toFixed(1)} ${((pts[i][1] + p[1]) / 2).toFixed(1)}`)
          .join("");
      const l = edge(1);
      const r = edge(-1).reverse();
      vapour.setAttribute("d", `M${l[0]}${curve(l)}L${line[n].x} ${line[n].y}L${r[0]}${curve(r)}L${r[n]}Z`);
      fade.setAttribute("x1", String(line[n].x));
      fade.setAttribute("y1", String(line[n].y));
      fade.setAttribute("x2", String(at.x));
      fade.setAttribute("y2", String(at.y));
      vapour.style.opacity = String(strength);
      return true;
    };

    // ---- the tiles
    let tools = false; // inside the Toolbox
    const els = Array.from(tray.children) as HTMLElement[];
    els.forEach((el, i) => ((el.firstElementChild as HTMLImageElement).src = `/tools/${TOOLS[i % TOOLS.length]}.svg`));
    const tiles: Tile[] = els.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, rot: 0, spin: 0, age: 0, life: 0, seat: -1, size: 1 }));
    let nextTile = 0;
    let travelled = 0;
    let turn = 0;
    let orbiting = false;
    let still: ReturnType<typeof setTimeout> | undefined;
    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const toss = (vx: number, vy: number, life = rand(0.95, 1.3)) => {
      const t = tiles[nextTile];
      nextTile = (nextTile + 1) % POOL;
      Object.assign(t, { x: at.x, y: at.y, vx, vy, rot: rand(-14, 14), spin: rand(-190, 190), age: 0, life, seat: -1, size: rand(0.86, 1.08) });
    };
    const gather = () => {
      if (!shown || !tools || mode !== "dot") return;
      orbiting = true;
      for (let i = 0; i < ORBIT.count; i++) {
        toss(0, 0, Infinity);
        tiles[(nextTile + POOL - 1) % POOL].seat = i;
      }
      wake();
    };
    const scatter = () => {
      if (!orbiting) return;
      orbiting = false;
      for (const t of tiles) {
        if (t.seat < 0) continue;
        const a = Math.atan2(t.y - at.y, t.x - at.x);
        Object.assign(t, { seat: -1, age: 0.3, life: rand(0.9, 1.2), vx: Math.cos(a) * 190 + rand(-50, 50), vy: Math.sin(a) * 190 - 90, spin: rand(-220, 220) });
      }
    };
    /** Moves every tile; returns whether any is still in the air. */
    const fly = (dt: number) => {
      turn += dt * 0.7;
      let busy = false;
      tiles.forEach((t, i) => {
        const el = els[i];
        if (t.life <= 0) return;
        busy = true;
        t.age += dt;
        let out = 1;
        if (t.seat >= 0) {
          const a = turn + (t.seat / ORBIT.count) * Math.PI * 2;
          const pull = 1 - Math.exp(-7 * dt);
          t.x += (at.x + Math.cos(a) * ORBIT.radius - t.x) * pull;
          t.y += (at.y + Math.sin(a) * ORBIT.radius - t.y) * pull;
          t.rot += (Math.sin(turn * 2 + t.seat) * 7 - t.rot) * pull;
        } else {
          const drag = Math.exp(-1.7 * dt);
          t.vx *= drag;
          t.vy = t.vy * drag + 620 * dt;
          t.x += t.vx * dt;
          t.y += t.vy * dt;
          t.rot += t.spin * dt;
          out = Math.min(1, (t.life - t.age) / 0.35);
          if (t.age >= t.life) {
            t.life = 0;
            el.style.opacity = "0";
            return;
          }
        }
        // pops out of the dot with a small overshoot
        const p = Math.min(1, t.age / 0.32) - 1;
        const grow = 1 + 2.2 * p * p * p + 1.2 * p * p;
        el.style.opacity = String(Math.max(0, Math.min(1, t.age / 0.1, out * 1.4)));
        el.style.transform = `translate3d(${t.x}px, ${t.y}px, 0) translate(-50%, -50%) rotate(${t.rot}deg) scale(${Math.max(0, grow) * t.size * (0.6 + 0.4 * Math.max(0, out))})`;
      });
      return busy;
    };

    const look = (el: Element | null): [Mode, Element | null] => {
      if (!el) return ["dot", null];
      if (el.closest('input, textarea, [contenteditable="true"]')) return ["text", null];
      if (el.closest('[data-cursor="quiet"]')) return ["quiet", null];
      const hit = el.closest("a, button, [role='button'], summary");
      // a button stretched over a whole row (`data-cursor="label"`) shows the row's word instead of an outline
      if (hit && !hit.matches('[data-cursor="label"]')) {
        const r = hit.getBoundingClientRect();
        if (r.width <= MAX_WRAP.w && r.height <= MAX_WRAP.h) return ["wrap", hit];
      }
      const labelled = el.closest<HTMLElement>("[data-cursor-label]");
      if (labelled) return ["tag", labelled];
      return [hit ? "quiet" : "dot", null];
    };

    const resolve = (el: Element | null) => {
      const [m, t] = look(el);
      root.dataset.dark = String(!!el?.closest(".night"));
      root.dataset.landscape = String(!!el?.closest("#home, [data-cursor-tools]"));
      const inside = !!el?.closest("[data-cursor-tools]");
      if (tools && !inside) {
        // leaving the Toolbox: whatever is in the air fades out right away
        scatter();
        clearTimeout(still);
        for (const t of tiles) if (t.life > 0) t.life = Math.min(t.life, t.age + 0.25);
      }
      tools = inside;
      if (m === "tag") say((t as HTMLElement).dataset.cursorLabel ?? ""); // it can change in place, as Open and Close do
      if (m === mode && t === target) return;
      if (m === "wrap" && t) {
        const cs = getComputedStyle(t);
        radius = parseFloat(cs.borderTopLeftRadius) || 6;
        if (box.a < 0.05) Object.assign(box, { x: at.x, y: at.y, w: 10, h: 10, r: 5 }); // grows out of the dot
      }
      mode = m;
      target = t;
      root.dataset.mode = m;
    };

    const spring = (k: keyof typeof box, to: number, stiff: number, damp: number, dt: number) => {
      speed[k] += (stiff * (to - box[k]) - damp * speed[k]) * dt;
      box[k] += speed[k] * dt;
      return Math.abs(to - box[k]) + Math.abs(speed[k]) * 0.02;
    };

    const frame = (now: number) => {
      const dt = Math.min(Math.max(now - last, 1), 32) / 1000;
      last = now;
      if (stale) {
        stale = false;
        resolve(document.elementFromPoint(at.x, at.y));
      }

      // ---- the dot: no lag, only a little lean
      const ease = 1 - Math.exp(-16 * dt);
      vel.x += ((at.x - prev.x) / dt - vel.x) * ease;
      vel.y += ((at.y - prev.y) / dt - vel.y) * ease;
      prev.x = at.x;
      prev.y = at.y;
      const v = Math.hypot(vel.x, vel.y);
      // ---- opening into the pill, with a touch of overshoot; closing without
      const wide = mode === "tag" ? 1 : 0;
      pill.v += ((wide ? 170 : 240) * (wide - pill.open) - (wide ? 21 : 31) * pill.v) * dt;
      pill.open += pill.v * dt;
      pill.wv += (420 * (pill.to - pill.w) - 38 * pill.wv) * dt;
      pill.w += pill.wv * dt;
      const settling = Math.abs(wide - pill.open) + Math.abs(pill.v) * 0.02 + Math.abs(pill.to - pill.w) * 0.02;
      if (!wide && pill.open < 0.004) pill.open = pill.v = 0;
      const o = Math.max(0, pill.open);
      const opened = o > 0;
      let dx = 0;
      let dy = 0;
      if (opened) {
        // it swells first, then stretches to the word
        const h = DOT + (PILL.h - DOT) * Math.min(1.04, o * 1.35);
        const w = Math.max(h, DOT + (pill.w - DOT) * o);
        dot.style.width = `${w}px`;
        dot.style.height = `${h}px`;
        // near the edge of the window it slides inwards, so the word is never cut
        dx = Math.max(w / 2 + 5 - at.x, 0) - Math.max(at.x + w / 2 + 5 - innerWidth, 0);
        dy = Math.max(h / 2 + 5 - at.y, 0) - Math.max(at.y + h / 2 + 5 - innerHeight, 0);
      } else if (dot.dataset.open) {
        dot.style.width = dot.style.height = "";
      }
      if (opened !== !!dot.dataset.open) {
        if (opened) dot.dataset.open = "true";
        else delete dot.dataset.open;
      }
      const seen = Math.min(1, Math.max(0, (o - 0.42) / 0.45));
      tag.style.opacity = String(seen);
      tag.style.scale = String(0.72 + 0.28 * seen);

      // a drop leans along its path; a pill keeps its word level, with only a slight tilt
      const lean = mode === "text" ? 0 : Math.min(v / 5200, 0.55) * Math.max(0, 1 - o * 12);
      const angle = o > 0.08 ? Math.max(-0.09, Math.min(0.09, vel.x / 14000)) * Math.min(1, o) : lean > 0.01 ? Math.atan2(vel.y, vel.x) : 0;
      press += (down - press) * (1 - Math.exp(-(down ? 40 : 14) * dt));
      const s = 1 - press * (0.34 - 0.24 * Math.min(1, o));
      dot.style.transform =
        `translate3d(${at.x + dx}px, ${at.y + dy}px, 0) translate(-50%, -50%) rotate(${angle}rad) ` +
        `scale(${s * (1 + lean)}, ${s * (1 - lean * 0.5)})`;

      // ---- outline
      let rest = 0;
      const wrap = mode === "wrap" && target?.isConnected;
      if (wrap) {
        const r = target!.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const w = r.width + GAP * 2 - press * 5;
        const h = r.height + GAP * 2 - press * 5;
        rest += spring("x", cx + (at.x - cx) * 0.05, 520, 38, dt);
        rest += spring("y", cy + (at.y - cy) * 0.08, 520, 38, dt);
        rest += spring("w", w, 420, 30, dt);
        rest += spring("h", h, 420, 30, dt);
        rest += spring("r", Math.min(radius + GAP, h / 2), 420, 38, dt);
      } else if (box.a > 0.01) {
        // pours back into the dot
        rest += spring("x", at.x, 620, 44, dt) + spring("y", at.y, 620, 44, dt);
        rest += spring("w", 10, 520, 44, dt) + spring("h", 10, 520, 44, dt) + spring("r", 5, 520, 44, dt);
      }
      rest += spring("a", wrap ? 1 : 0, wrap ? 260 : 420, wrap ? 32 : 41, dt) * 20;
      skin.style.opacity = String(Math.min(1, Math.max(0, box.a)));
      skin.style.width = `${Math.max(0, box.w)}px`;
      skin.style.height = `${Math.max(0, box.h)}px`;
      skin.style.borderRadius = `${Math.max(0, box.r)}px`;
      skin.style.transform = `translate3d(${box.x - box.w / 2}px, ${box.y - box.h / 2}px, 0)`;

      // rest when nothing is moving
      const airborne = fly(dt);
      const streaming = stream(now, v, dt);
      const moving = airborne || streaming || settling > 0.004 || rest > 0.12 || v > 2 || Math.abs(down - press) > 0.004;
      raf = moving ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => {
      if (raf || !shown) return;
      last = performance.now() - 16;
      raf = requestAnimationFrame(frame);
    };

    const show = (x: number, y: number) => {
      at.x = x;
      at.y = y;
      if (shown) return;
      shown = true;
      prev.x = x;
      prev.y = y;
      root.dataset.visible = "true";
      html.classList.add("has-cursor");
    };
    const hide = () => {
      shown = false;
      down = 0;
      root.dataset.visible = "false";
      clearTimeout(still);
      scatter();
      html.classList.remove("has-cursor");
    };
    const mouse = (e: PointerEvent) => e.pointerType !== "touch";

    const onMove = (e: PointerEvent) => {
      if (!mouse(e)) return hide();
      const step = shown ? Math.hypot(e.clientX - at.x, e.clientY - at.y) : 0;
      const dir = Math.atan2(e.clientY - at.y, e.clientX - at.x);
      show(e.clientX, e.clientY);
      resolve(e.target as Element);
      if (step > 3) scatter();
      clearTimeout(still);
      if (tools) still = setTimeout(gather, ORBIT.after);
      if (tools && mode === "dot") {
        travelled += Math.min(step, STRIDE);
        if (travelled >= STRIDE) {
          travelled = 0;
          const side = dir + rand(-1.1, 1.1);
          const push = rand(60, 170);
          toss(Math.cos(side) * push, Math.sin(side) * push - rand(120, 210));
        }
      }
      wake();
    };
    const onDown = (e: PointerEvent) => {
      if (!mouse(e)) return;
      down = 1;
      pop.style.left = `${e.clientX}px`;
      pop.style.top = `${e.clientY}px`;
      pop.classList.remove("is-popping");
      void pop.offsetWidth; // restart the ripple
      pop.classList.add("is-popping");
      scatter();
      if (tools)
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + (i - 2.5) * 0.42 + rand(-0.1, 0.1);
          const push = rand(300, 430);
          toss(Math.cos(a) * push, Math.sin(a) * push);
        }
      wake();
    };
    const onUp = () => {
      down = 0;
      stale = true;
      wake();
    };
    const onScroll = () => {
      stale = true;
      wake();
    };
    refresh.current = onScroll;

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("pointerup", onUp, { passive: true });
    addEventListener("pointercancel", onUp, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("blur", hide);
    document.addEventListener("mouseleave", hide);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(still);
      refresh.current = () => {};
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      removeEventListener("scroll", onScroll);
      removeEventListener("blur", hide);
      document.removeEventListener("mouseleave", hide);
      html.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor" data-mode="dot" data-visible="false" aria-hidden="true">
      <svg ref={trailRef} className="cursor__trail">
        <linearGradient id="cursor-trail" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
        <path fill="url(#cursor-trail)" opacity="0" />
      </svg>
      <div ref={skinRef} className="cursor__skin" />
      <div ref={tilesRef}>
        {Array.from({ length: POOL }, (_, i) => (
          <div key={i} className="cursor__tile">
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVGs, loaded only with a mouse */}
            <img alt="" width={20} height={20} />
          </div>
        ))}
      </div>
      <div ref={popRef} className="cursor__pop" />
      <div ref={dotRef} className="cursor__dot">
        <span ref={tagRef} className="cursor__word" />
      </div>
    </div>
  );
}
