"use client";

import { useEffect } from "react";

/**
 * One listener for every surface that answers the cursor:
 *  .glow  a pool of light follows the cursor (--gx, --gy)
 *  .tilt  the surface leans toward it (--rx, --ry)
 */
export function useTouchLight() {
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || document.documentElement.classList.contains("reduced")) return;
    let leaning: HTMLElement | null = null;
    const rest = () => {
      leaning?.style.removeProperty("--rx");
      leaning?.style.removeProperty("--ry");
      leaning = null;
    };
    const move = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const glow = target?.closest?.<HTMLElement>(".glow");
      if (glow) {
        const r = glow.getBoundingClientRect();
        glow.style.setProperty("--gx", `${e.clientX - r.left}px`);
        glow.style.setProperty("--gy", `${e.clientY - r.top}px`);
      }
      const tilt = target?.closest?.<HTMLElement>(".tilt") ?? null;
      if (tilt !== leaning) rest();
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        tilt.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) * 2 - 1) * 5}deg`);
        tilt.style.setProperty("--rx", `${-(((e.clientY - r.top) / r.height) * 2 - 1) * 4}deg`);
        leaning = tilt;
      }
    };
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    return () => {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", rest);
    };
  }, []);
}
