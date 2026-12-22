"use client";

import React, { memo, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import useMeasure from "react-use-measure";

export type Logo = { src: string; alt: string; width?: number; height?: number };
type InfiniteSliderProps = { children: React.ReactNode; gap?: number; duration?: number; durationOnHover?: number; direction?: "horizontal" | "vertical"; reverse?: boolean; className?: string };

const InfiniteSlider = memo(function InfiniteSlider({ children, gap = 16, duration = 25, durationOnHover, direction = "horizontal", reverse = false, className }: InfiniteSliderProps) {
  const [currentDuration, setCurrentDuration] = useState(duration);
  const [ref, { width, height }] = useMeasure();
  const translation = useMotionValue(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [key, setKey] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const size = direction === "horizontal" ? width : height;
    const contentSize = size + gap;
    if (!size || !Number.isFinite(contentSize)) return;
    const from = reverse ? -contentSize / 2 : 0;
    const to = reverse ? 0 : -contentSize / 2;
    let controls;
    if (isTransitioning) {
      controls = animate(translation, [translation.get(), to], { ease: "linear", duration: currentDuration * Math.abs((translation.get() - to) / contentSize), onComplete: () => { setIsTransitioning(false); setKey((prev) => prev + 1); } });
    } else {
      controls = animate(translation, [from, to], { ease: "linear", duration: currentDuration, repeat: Infinity, repeatType: "loop", repeatDelay: 0, onRepeat: () => translation.set(from) });
    }
    return () => controls?.stop();
  }, [key, translation, currentDuration, width, height, gap, isTransitioning, direction, reverse]);
  const hoverProps = durationOnHover ? {
    onHoverStart: () => { setIsTransitioning(true); setCurrentDuration(durationOnHover); },
    onHoverEnd: () => { setIsTransitioning(true); setCurrentDuration(duration); },
  } : {};
  return <div className={cn("overflow-hidden", className)}><motion.div ref={ref} className="flex w-max" style={{ ...(direction === "horizontal" ? { x: translation } : { y: translation }), gap: `${gap}px`, flexDirection: direction === "horizontal" ? "row" : "column" }} {...hoverProps}>{children}{children}</motion.div></div>;
});

const LogoImage = memo(function LogoImage({ logo }: { logo: Logo }) {
  return <img alt={logo.alt} src={logo.src} width={logo.width ?? 105} height={logo.height ?? 28} loading="lazy" className="pointer-events-none h-6 w-auto max-w-[130px] select-none object-contain opacity-80" />;
});

export const LogoMarquee = memo(function LogoMarquee({ logos, className }: { logos: Logo[]; className?: string }) {
  return <div className={cn("mx-auto max-w-7xl overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]", className)}><InfiniteSlider gap={42} reverse duration={80} durationOnHover={25}>{[...logos, ...logos].map((logo, i) => <LogoImage key={`${logo.alt}-${i}`} logo={logo}/>)}</InfiniteSlider></div>;
});
LogoMarquee.displayName = "LogoMarquee";
export default LogoMarquee;
