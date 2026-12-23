"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const FLOOR = 82;
const REST = 9; // dot height at the start of its fall
const SAG = 9; // the arrow at rest
const TOUCH = FLOOR + SAG - 9; // dot centre when it meets the point of the arrow

const line = (bend: number) => `M9 ${FLOOR}L26 ${FLOOR + bend}L43 ${FLOOR}`;

/**
 * The way down: the dot falls onto an arrow, which gives like a string, bounces, then lands again
 * and slips through toward the next section. The markup is the resting state (dot over an arrow).
 */
export function ScrollCue() {
  const ref = useRef<HTMLAnchorElement>(null);
  const loop = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || document.documentElement.classList.contains("reduced")) return;
    const floor = root.querySelector("path")!;
    const trail = root.querySelector("line")!;
    const dot = root.querySelector("circle")!;

    // one state object, drawn once per frame
    const s = { y: REST, tail: REST, bend: SAG, size: 0, stretch: 1, ink: 1 };
    const draw = () => {
      floor.setAttribute("d", line(s.bend));
      trail.setAttribute("y1", String(Math.min(s.tail, s.y)));
      trail.setAttribute("y2", String(s.y));
      dot.setAttribute(
        "transform",
        `translate(26 ${s.y}) scale(${s.size / Math.sqrt(s.stretch)} ${s.size * Math.sqrt(s.stretch)})`,
      );
      dot.style.opacity = trail.style.opacity = String(s.ink);
    };
    draw();

    const tl = gsap
      .timeline({ repeat: -1, onUpdate: draw })
      .to(s, { size: 1, duration: 0.45, ease: "back.out(2.2)" })
      // the fall
      .to(s, { y: TOUCH, duration: 0.52, ease: "power2.in" }, 0.6)
      .to(s, { stretch: 1.5, duration: 0.52, ease: "power2.in" }, 0.6)
      .addLabel("hit", 1.12)
      .to(s, { tail: TOUCH, duration: 0.42, ease: "power3.out" }, "hit")
      .to(s, { y: TOUCH + 9, bend: SAG + 9, stretch: 0.72, duration: 0.11, ease: "sine.out" }, "hit")
      // the arrow throws it back up
      .to(s, { bend: SAG, duration: 0.6, ease: "elastic.out(1.2, 0.35)" }, "hit+=0.11")
      .to(s, { y: TOUCH - 27, stretch: 1.06, duration: 0.32, ease: "power2.out" }, "hit+=0.11")
      .to(s, { y: TOUCH, stretch: 1.25, duration: 0.3, ease: "power2.in" }, "hit+=0.43")
      // and lets it through
      .addLabel("through", "hit+=0.73")
      .to(s, { bend: SAG + 8, duration: 0.18, ease: "sine.out" }, "through")
      .to(s, { y: FLOOR + 30, duration: 0.42, ease: "sine.out" }, "through")
      .to(s, { ink: 0, size: 0.5, duration: 0.24, ease: "sine.in" }, "through+=0.16")
      .to(s, { bend: SAG, duration: 0.8, ease: "elastic.out(1.2, 0.32)" }, "through+=0.18");
    loop.current = tl;

    const io = new IntersectionObserver(([e]) => void tl.paused(!e.isIntersecting));
    io.observe(root);
    return () => {
      io.disconnect();
      tl.kill();
      loop.current = null;
    };
  }, []);

  const pace = (v: number) => loop.current && gsap.to(loop.current, { timeScale: v, duration: 0.3, overwrite: true });

  return (
    <a
      ref={ref}
      href="#about"
      aria-label="Scroll to About"
      onPointerEnter={() => pace(1.7)}
      onPointerLeave={() => pace(1)}
      className="scroll-cue"
    >
      <svg viewBox="0 0 52 116" fill="none" aria-hidden="true">
        <line x1="26" x2="26" y1="34" y2="60" />
        <path d={line(SAG)} />
        <circle r="7.5" transform="translate(26 60)" />
      </svg>
    </a>
  );
}
