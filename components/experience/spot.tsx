"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

/** A surface whose border and sheen follow the cursor (see `.spot` in globals.css). */
export const Spot = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function Spot(
  { className, children, ...rest },
  fwd,
) {
  const ref = useRef<HTMLDivElement>(null);
  useImperativeHandle(fwd, () => ref.current as HTMLDivElement);
  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--sx", `${e.clientX - r.left}px`);
      el.style.setProperty("--sy", `${e.clientY - r.top}px`);
      el.style.setProperty("--so", "1");
    };
    const leave = () => el.style.setProperty("--so", "0");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div ref={ref} className={`spot ${className ?? ""}`} {...rest}>
      {children}
    </div>
  );
});
