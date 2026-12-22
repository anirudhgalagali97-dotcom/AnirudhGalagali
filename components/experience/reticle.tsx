"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

type ReticleMode = "default" | "link" | "label" | "text";

/**
 * Optical Glass Reticle (desktop `pointer: fine` only, respects reduced motion).
 * - Crisp 5px core dot tracks the pointer with zero lag.
 * - Trailing hairline frosted glass ring follows with damped inertia and stretches
 *   subtly along fast velocity vectors like an airfoil.
 * - Morphs cleanly into context micro-pills (`FLIP`, `WORK ↗`, `CONNECT ↗`, `INSPECT ↗`)
 *   over interactive stages, tightens with blue rim over links/buttons, and yields
 *   to the native I-beam cursor over text inputs.
 */
export function Reticle() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const modeRef = useRef<ReticleMode>("default");
  const currentLabelRef = useRef("");

  useEffect(() => {
    modeRef.current = "default";
    currentLabelRef.current = "";
    if (rootRef.current) rootRef.current.dataset.mode = "default";
    if (labelRef.current) labelRef.current.textContent = "";
  }, [pathname]);

  useEffect(() => {
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const labelEl = labelRef.current;
    if (!root || !dot || !ring || !labelEl) return;

    const html = document.documentElement;
    if (html.classList.contains("reduced") || !matchMedia("(pointer: fine)").matches) {
      return;
    }

    let active = false;
    let pressed = false;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let rx = tx;
    let ry = ty;
    let raf = 0;

    const setMode = (nextMode: ReticleMode, nextLabel = "") => {
      if (nextMode === modeRef.current && nextLabel === currentLabelRef.current) return;
      modeRef.current = nextMode;
      currentLabelRef.current = nextLabel;
      root.dataset.mode = nextMode;
      if (nextMode === "label") {
        labelEl.textContent = nextLabel;
      }
      if (nextMode === "text") {
        html.classList.remove("has-reticle");
      } else if (active) {
        html.classList.add("has-reticle");
      }
    };

    const resolveTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setMode("default");
        return;
      }
      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        setMode("text");
        return;
      }
      const labeled = target.closest<HTMLElement>("[data-cursor-label]");
      if (labeled) {
        const text = labeled.getAttribute("data-cursor-label") ?? "";
        if (text) {
          setMode("label", text);
          return;
        }
      }
      if (target.closest('a, button, [role="button"], label[for], summary')) {
        setMode("link");
        return;
      }
      setMode("default");
    };

    const render = () => {
      const dx = tx - rx;
      const dy = ty - ry;
      rx += dx * 0.2;
      ry += dy * 0.2;

      // Keep dot locked straight to the live pointer (0 lag)
      dot.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%) scale(${pressed ? 0.72 : 1})`;

      // Subtle velocity stretch only in free-flight default mode so rings/pills stay crisp
      const speed = Math.hypot(dx, dy);
      let sx = 1;
      let sy = 1;
      let angle = 0;
      if (modeRef.current === "default" && speed > 0.6) {
        const stretch = Math.min(speed * 0.011, 0.38);
        sx = 1 + stretch;
        sy = 1 - stretch * 0.44;
        angle = Math.atan2(dy, dx);
      } else if (pressed) {
        sx = 0.86;
        sy = 0.86;
      }

      ring.style.transform =
        `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) rotate(${angle}rad) scale(${sx}, ${sy})`;

      raf = requestAnimationFrame(render);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!active) {
        active = true;
        rx = tx;
        ry = ty;
        root.dataset.visible = "true";
      }
      resolveTarget(e.target);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      pressed = true;
      root.dataset.pressed = "true";
    };

    const onUp = () => {
      pressed = false;
      root.dataset.pressed = "false";
    };

    const onLeave = () => {
      active = false;
      root.dataset.visible = "false";
      html.classList.remove("has-reticle");
    };

    const onEnter = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      rx = tx;
      ry = ty;
      active = true;
      root.dataset.visible = "true";
      if (modeRef.current !== "text") html.classList.add("has-reticle");
    };

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown, { passive: true });
    addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      html.classList.remove("has-reticle");
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="reticle"
      data-mode="default"
      data-visible="false"
      data-pressed="false"
      aria-hidden="true"
    >
      <div ref={ringRef} className="reticle__ring">
        <span ref={labelRef} className="reticle__label" />
      </div>
      <div ref={dotRef} className="reticle__dot" />
    </div>
  );
}
