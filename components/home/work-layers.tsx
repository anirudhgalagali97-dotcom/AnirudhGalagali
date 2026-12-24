"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { SHEETS } from "@/components/experience/intro-paper";
import { ProjectVisual } from "@/components/project-visual";
import { ScrollText } from "@/components/ui/text-scroll-animation";
import { DISCIPLINES } from "@/lib/projects";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/** Sheets side by side from this width; stacked below it. Same number in globals.css. */
const WIDE = "(min-width: 1100px)";

/** Words on each sheet and the shade seen through its window, in the order of the intro's sheets. */
const INK = [
  { text: "#061022", deep: "#6d2b1c" },
  { text: "#061022", deep: "#4a1330" },
  { text: "#fff", deep: "#1d0f52" },
  { text: "#fff", deep: "#0b1f6e" },
  { text: "#fff", deep: "#060f35" },
];

type Point = [number, number];
const f = (n: number) => n.toFixed(2);

/** A smooth line through the points. */
function curve(p: Point[], closed = false) {
  const at = (i: number) => (closed ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))]);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < (closed ? p.length : p.length - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
}

/** The cut edge of a sheet, running down its side (wide) or along its top (tall), in % of the stack. */
function edge(seed: number, wide: boolean) {
  const pts = Array.from({ length: 13 }, (_, k): Point => {
    const along = -4 + k * 9;
    const off = 0.8 * Math.sin(k * 0.62 + seed * 3) + 0.5 * Math.sin(k * 1.15 - seed * 2);
    return wide ? [off, along] : [along, off];
  });
  return curve(pts);
}

/** The window: a rounded rectangle cut by hand, in % of its own box. */
function opening(seed: number) {
  const n = 26;
  const pts = Array.from({ length: n }, (_, i): Point => {
    const a = (i / n) * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const r = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** (-1 / 5);
    const w = 1 + 0.016 * Math.sin(a * 3 + seed) + 0.011 * Math.sin(a * 5 - seed * 1.7);
    return [50 + c * r * 48 * w, 50 + s * r * 47.5 * w];
  });
  return `${curve(pts, true)}Z`;
}

/** A soft shadow made of a few faint, widening strokes: cheaper to move than a blur. */
const Shade = ({ d, move }: { d: string; move?: string }) => (
  <g fill="none" stroke="#040a2a" strokeOpacity={0.042} transform={move}>
    {Array.from({ length: 13 }, (_, i) => (
      <path key={i} d={d} strokeWidth={2 + i * 2.9} vectorEffect="non-scaling-stroke" />
    ))}
  </g>
);
const Rim = ({ d }: { d: string }) => <path d={d} fill="none" stroke="#fff" strokeOpacity={0.34} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />;

function Paper({ i, shape }: { i: number; shape: "wide" | "tall" }) {
  const id = `layer-${shape}-${i}`;
  const wide = shape === "wide";
  // the deepest sheet has nothing under it, so its first edge is simply out of sight
  const d = i ? edge(SHEETS[i].seed, wide) : wide ? "M-3 -4V104" : "M-4 -3H104";
  return (
    <svg className={`layer__paper layer__paper--${shape}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1={wide ? 0.55 : 1} y1="0" x2="0" y2={wide ? 1 : 0.6}>
          <stop offset="0" stopColor={SHEETS[i].from} />
          <stop offset="1" stopColor={SHEETS[i].to} />
        </linearGradient>
      </defs>
      {i > 0 && <Shade d={d} />}
      <path d={`${d}${wide ? "H104V-4Z" : "V104H-4Z"}`} fill={`url(#${id})`} />
      <Rim d={d} />
    </svg>
  );
}

/**
 * The last word before the footer's invitation: the work itself. The intro's five sheets of paper come back,
 * one for each kind of work. They lie on top of each other, and opening one slides the sheets above it aside,
 * so its window is uncovered rather than drawn. Only transforms and opacity ever move.
 */
export function WorkLayers() {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(2);
  const [near, setNear] = useState(false);
  const aim = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // the pictures are only drawn shortly before they are needed
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setNear(true);
      },
      { rootMargin: "420px 0px" },
    );
    io.observe(el);
    const mm = gsap.matchMedia(el);
    if (!document.documentElement.classList.contains("reduced")) {
      // the sheets close in one over the other, as they do in the intro
      const closeIn = (axis: "xPercent" | "yPercent", start: string, end: string) => () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: ".layers", start, end, scrub: 0.6 } });
        gsap.utils.toArray<HTMLElement>(".layer__sheet").forEach((sheet, i) => {
          if (i) tl.fromTo(sheet, { [axis]: i * 11 }, { [axis]: 0, ease: "power2.out", duration: 1 }, 0);
        });
      };
      mm.add(WIDE, closeIn("xPercent", "top 92%", "top 34%"));
      mm.add(`not all and ${WIDE}`, closeIn("yPercent", "top 90%", "top 30%"));
    }
    return () => {
      io.disconnect();
      clearTimeout(aim.current);
      mm.revert();
    };
  }, []);

  // a short pause, so crossing the stack doesn't open every sheet on the way
  const onEnter = (e: PointerEvent, i: number) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(aim.current);
    aim.current = setTimeout(() => setOpen(i), 70);
  };

  // by touch, the first tap opens the sheet and the next one opens the page; keys and screen readers go straight there.
  // Heard on the window, before the page transition takes over every link (experience.tsx).
  useEffect(() => {
    const onClick = (e: globalThis.MouseEvent) => {
      if (e.detail === 0 || e.metaKey || e.ctrlKey || e.shiftKey || (e as globalThis.PointerEvent).pointerType === "mouse") return;
      const stack = ref.current?.querySelector(".layers");
      const layer = (e.target as Element).closest?.<HTMLElement>(".layer");
      if (!stack || !layer || !stack.contains(layer) || layer.dataset.open === "true") return;
      e.preventDefault();
      const i = [...stack.children].indexOf(layer);
      setOpen(i);
      if (matchMedia(WIDE).matches) return;
      // the sheets above it close: keep the opened one in view
      const strip = parseFloat(getComputedStyle(stack).getPropertyValue("--strip"));
      const top = stack.getBoundingClientRect().top + i * strip - 96;
      if (top < 0) window.scrollBy({ top, behavior: document.documentElement.classList.contains("reduced") ? "auto" : "smooth" });
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  return (
    <div ref={ref}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
        <h2 className="display text-[clamp(2.6rem,7vw,6.5rem)]">
          <ScrollText text="See what I’ve built" />
        </h2>
        <Link href="/work" className="btn-night mb-2">
          All projects <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="layers-frame">
        <ul className="layers" onPointerLeave={() => clearTimeout(aim.current)}>
          {DISCIPLINES.map((d, i) => {
            const hole = opening(SHEETS[i].seed);
            return (
              <li
                key={d.id}
                className="layer"
                data-open={i === open}
                style={{ "--i": i, "--past": i > open ? 1 : 0, "--deep": INK[i].deep, color: INK[i].text } as CSSProperties}
              >
                <Link
                  href={`/work/${d.id}`}
                  className="layer__sheet"
                  data-cursor-label="Open"
                  onPointerEnter={(e) => onEnter(e, i)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOpen(i)}
                >
                  <Paper i={i} shape="wide" />
                  <Paper i={i} shape="tall" />
                  <span className="layer__kind">{d.title}</span>
                  <span className="layer__line">{d.line}</span>
                  <span className="layer__go" aria-hidden="true">
                    <ArrowUpRight size={19} strokeWidth={1.8} />
                  </span>
                  <span className="layer__window" aria-hidden="true">
                    <svg className="layer__cut" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <clipPath id={`layer-hole-${i}`} clipPathUnits="objectBoundingBox">
                        <path d={hole} transform="scale(0.01)" />
                      </clipPath>
                    </svg>
                    <span className="layer__view" style={{ clipPath: `url(#layer-hole-${i})` }}>
                      {near && <ProjectVisual id={d.cover ?? d.projects[0].id} compact />}
                      <svg className="layer__cut" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <Shade d={hole} move="translate(0 0.8)" />
                      </svg>
                    </span>
                    <svg className="layer__cut" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <Rim d={hole} />
                    </svg>
                  </span>
                  <span className="layer__tools">
                    {d.tools.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
