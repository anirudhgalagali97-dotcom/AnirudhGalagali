"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/** Pulls its child a few pixels toward the cursor (desktop only). */
export function Magnetic({ children, strength = 0.28, className }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(pointer: fine)").matches || document.documentElement.classList.contains("reduced")) return;
    // glides toward the cursor, springs only when let go
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      // measure from the resting centre, so the pull never chases its own offset
      const cx = r.left + r.width / 2 - Number(gsap.getProperty(el, "x"));
      const cy = r.top + r.height / 2 - Number(gsap.getProperty(el, "y"));
      gsap.to(el, { x: (e.clientX - cx) * strength, y: (e.clientY - cy) * strength, duration: 0.5, ease: "power3.out", overwrite: true });
    };
    const leave = () => void gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.5)", overwrite: true });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { gsap.killTweensOf(el); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [strength]);
  return (
    <span ref={ref} className={`inline-block will-change-transform ${className ?? ""}`}>
      {children}
    </span>
  );
}
