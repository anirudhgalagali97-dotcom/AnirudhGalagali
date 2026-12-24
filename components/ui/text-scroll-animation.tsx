"use client";

/**
 * Text and icons that start scattered and lock together as you scroll.
 * Adapted from Skiper 31 (Skiper UI): the three Character variants are the original motion;
 * ScrollText and ScrollIcons fit them to this site's type, smooth scroll and page transitions.
 */

import { Fragment, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { whenBelowReady } from "@/components/experience/lifecycle";
import { cn } from "@/lib/utils";

type CharacterProps = {
  children: React.ReactNode;
  /** Signed distance from the middle of the line: 0 stays put, the ends travel furthest. */
  distance: number;
  /** 0 = scattered, 0.5 = assembled (the original's scale). */
  scrollYProgress: MotionValue<number>;
  /** Travel per step of distance, in em. */
  spread?: number;
  className?: string;
};

const RANGE = [0, 0.5];

/** Letters slide in from both sides while turning over. */
export function CharacterV1({ children, distance, scrollYProgress, spread = 0.7, className }: CharacterProps) {
  const x = useTransform(scrollYProgress, RANGE, [`${distance * spread}em`, "0em"]);
  const rotateX = useTransform(scrollYProgress, RANGE, [distance * 50, 0]);
  return (
    <motion.span className={cn("inline-block will-change-transform", className)} style={{ x, rotateX, transformPerspective: 500 }}>
      {children}
    </motion.span>
  );
}

/** Items rise in a V, the outer ones from furthest below. */
export function CharacterV2({ children, distance, scrollYProgress, spread = 3, className }: CharacterProps) {
  const x = useTransform(scrollYProgress, RANGE, [`${distance * spread}em`, "0em"]);
  const y = useTransform(scrollYProgress, RANGE, [`${Math.abs(distance) * spread}em`, "0em"]);
  const scale = useTransform(scrollYProgress, RANGE, [0.75, 1]);
  return (
    <motion.span className={cn("inline-block", className)} style={{ x, y, scale }}>
      {children}
    </motion.span>
  );
}

/** Items tumble in along an arc. */
export function CharacterV3({ children, distance, scrollYProgress, spread = 5.6, className }: CharacterProps) {
  const x = useTransform(scrollYProgress, RANGE, [`${distance * spread}em`, "0em"]);
  const y = useTransform(scrollYProgress, RANGE, [`${-Math.abs(distance) * spread * 0.22}em`, "0em"]);
  const rotate = useTransform(scrollYProgress, RANGE, [distance * 50, 0]);
  const scale = useTransform(scrollYProgress, RANGE, [0.75, 1]);
  return (
    <motion.span className={cn("inline-block", className)} style={{ x, y, rotate, scale }}>
      {children}
    </motion.span>
  );
}

const isStill = () => document.documentElement.classList.contains("reduced");

/**
 * Where each `[data-piece]` sits relative to the middle of its own line, in steps.
 * Stays all zeros (fully assembled) on the server and with reduced motion.
 */
function useDistances(ref: RefObject<HTMLElement | null>, count: number) {
  const [distances, setDistances] = useState<number[]>(() => Array(count).fill(0));
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || isStill()) return;
    const measure = () => {
      const lines = new Map<number, number[]>();
      const pieces = Array.from(el.querySelectorAll<HTMLElement>("[data-piece]"));
      pieces.forEach((p, i) => {
        const line = p.offsetTop; // layout position: unaffected by the animation's transforms
        lines.set(line, [...(lines.get(line) ?? []), i]);
      });
      const next = Array(pieces.length).fill(0);
      lines.forEach((ids) => ids.forEach((id, k) => (next[id] = k - (ids.length - 1) / 2)));
      setDistances((old) => (old.length === next.length && old.every((v, i) => v === next[i]) ? old : next));
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, count]);
  return distances;
}

/** Progress of `ref` through the screen: 0 when its top is at `from`, 0.5 once it reaches `to` (screen heights). */
function useAssembly(ref: RefObject<HTMLElement | null>, { from, to, onLoad }: { from: number; to: number; onLoad?: boolean }) {
  const progress = useMotionValue(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (isStill()) {
      progress.set(0.5);
      return;
    }
    let entered = onLoad ? 0 : 1; // page titles assemble once by themselves, when the page is revealed
    const update = () => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) return;
      const p = onLoad
        ? Math.min(entered, 1 - Math.max(0, (innerHeight * 0.06 - r.top) / innerHeight) * 0.55) // loosens again as it scrolls away
        : (from - r.top / innerHeight) / (from - to);
      progress.set(Math.min(1, Math.max(0, p)) / 2);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    let run: { stop: () => void } | undefined;
    const stop = whenBelowReady(() => {
      setReady(true);
      if (!onLoad) return;
      run = animate(0, 1, {
        duration: 1.35,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (v) => {
          entered = v;
          update();
        },
      });
    });
    return () => {
      stop();
      run?.stop();
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [ref, progress, from, to, onLoad]);
  return { progress, ready };
}

/**
 * A heading whose letters assemble as it scrolls into view (or, with `onLoad`, as the page opens).
 * `accent` colours one phrase; `\n` breaks the line.
 */
export function ScrollText({
  text,
  accent,
  accentClass = "text-[var(--blue)]",
  onLoad,
  tail,
  className,
}: {
  text: string;
  accent?: string;
  accentClass?: string;
  onLoad?: boolean;
  /** Sits right after the last word and never wraps away from it. */
  tail?: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const count = text.replace(/\s/g, "").length;
  const distances = useDistances(ref, count);
  const { progress, ready } = useAssembly(ref, { from: 1.02, to: 0.6, onLoad });
  // long lines travel less per letter, so they arrive from just past the edges rather than far outside
  const widest = Math.max(1, ...distances.map(Math.abs));
  const spread = Math.min(0.7, 6 / widest);
  const turn = Math.min(1, 7 / widest);
  const accentAt = accent ? text.indexOf(accent) : -1;

  let at = 0;
  let id = 0;
  return (
    <span ref={ref} data-assemble={ready} className={cn("relative block", className)}>
      <span className="sr-only">{text.replace(/\n/g, " ")}</span>
      <span aria-hidden="true">
        {text.split(/(\s)/).map((word, w) => {
          const start = at;
          at += word.length;
          if (word === "\n") return <br key={w} />;
          if (!word.trim()) return <Fragment key={w}> </Fragment>;
          const lit = accent && start >= accentAt && start < accentAt + accent.length;
          return (
            <span key={w} className={cn("inline-block whitespace-nowrap", lit && accentClass)}>
              {Array.from(word).map((c) => {
                const d = distances[id] ?? 0;
                return (
                  <span key={id++} data-piece className="inline-block">
                    <CharacterV1 distance={d * turn} spread={spread / turn} scrollYProgress={progress}>
                      {c}
                    </CharacterV1>
                  </span>
                );
              })}
              {start + word.length === text.length && tail}
            </span>
          );
        })}
      </span>
    </span>
  );
}

/** A row (or wrapped rows) of items that fly together: `arc` tumbles them in, `rise` lifts them in a V. */
export function ScrollItems({
  items,
  variant = "arc",
  spread,
  from = 0.98,
  to = 0.5,
  track,
  className,
}: {
  items: { key: string; node: React.ReactNode }[];
  variant?: "arc" | "rise";
  spread?: number;
  from?: number;
  to?: number;
  /** Follow this element's position instead of the list's own (for pinned sections). */
  track?: RefObject<HTMLElement | null>;
  className?: string;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const distances = useDistances(ref, items.length);
  const { progress, ready } = useAssembly(track ?? ref, { from, to });
  const Piece = variant === "arc" ? CharacterV3 : CharacterV2;
  return (
    <ul ref={ref} data-assemble={ready} className={cn("relative", className)}>
      {items.map((it, i) => (
        <li key={it.key} data-piece>
          <Piece distance={distances[i] ?? 0} spread={spread} scrollYProgress={progress} className="block will-change-transform">
            {it.node}
          </Piece>
        </li>
      ))}
    </ul>
  );
}

/** The curly brackets that frame a pinned moment. */
export function Bracket({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 27 78" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M26.52 77.21h-5.75c-6.83 0-12.38-5.56-12.38-12.38V48.38C8.39 43.76 4.63 40 .01 40v-4c4.62 0 8.38-3.76 8.38-8.38V12.4C8.38 5.56 13.94 0 20.77 0h5.75v4h-5.75c-4.62 0-8.38 3.76-8.38 8.38V27.6c0 4.34-2.25 8.17-5.64 10.38 3.39 2.21 5.64 6.04 5.64 10.38v16.45c0 4.62 3.76 8.38 8.38 8.38h5.75v4.02Z"
      />
    </svg>
  );
}
