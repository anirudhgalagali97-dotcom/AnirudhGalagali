"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { CAREER } from "@/lib/career";

const W = 456;
const H = 420;

/** An arch cut by hand: straight-ish legs, a round top, and a slow wobble that differs per sheet. */
function arch(rx: number, top: number, seed: number, wobble: number) {
  const cx = W / 2;
  const cy = top + rx * 0.98;
  const pts: [number, number][] = [];
  const push = (x: number, y: number, t: number) => {
    const w = wobble * (Math.sin(t * 9 + seed) * 0.6 + Math.sin(t * 17 + seed * 2.3) * 0.4);
    const a = Math.atan2(y - cy, x - cx);
    pts.push([x + Math.cos(a) * w, y + Math.sin(a) * w]);
  };
  for (let i = 0; i <= 4; i++) push(cx - rx, H + 40 - ((H + 40 - cy) * i) / 5, i / 5);
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI + (Math.PI * i) / 14;
    push(cx + Math.cos(a) * rx, cy + Math.sin(a) * (cy - top), 1 + i / 7);
  }
  for (let i = 1; i <= 5; i++) push(cx + rx, cy + ((H + 40 - cy) * i) / 5, 3 + i / 5);
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return `${d}Z`;
}

// the hero card's sheets, outermost first
const SHEETS = [
  { d: arch(188, 14, 0.4, 6), fill: "#1d45cf" },
  { d: arch(169, 33, 2.1, 6.5), fill: "#4a2a9e" },
  { d: arch(151, 52, 4.4, 6.5), fill: "#e4573f" },
  { d: arch(133, 71, 1.2, 6), fill: "#ff9550" },
  { d: arch(116, 91, 3.3, 5.5), fill: "#ffd487" },
];

/** The opening cut through the card, sheet by sheet, with me standing in it. */
function Cutout() {
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <svg className="career-cutout" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet" role="img" aria-label="Portrait of Anirudh Galagali">
      <defs>
        <filter id={`${id}soft`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        {SHEETS.map((s, i) => (
          <clipPath key={i} id={`${id}c${i}`}>
            <path d={s.d} />
          </clipPath>
        ))}
      </defs>
      {SHEETS.map((s, i) => (
        <g key={i} className="career-sheet" style={{ "--i": i } as CSSProperties}>
          <path d={s.d} fill={s.fill} />
          {/* the sheet above throws its shadow in from the upper right */}
          <g clipPath={`url(#${id}c${i})`}>
            <path d={s.d} fill="none" stroke="#0a0f3c" strokeOpacity={0.5} strokeWidth={13} transform="translate(-3 4)" filter={`url(#${id}soft)`} />
          </g>
        </g>
      ))}
      <g clipPath={`url(#${id}c0)`}>
        <image className="career-me" href="/anirudh-portrait.webp" x={24} y={42} width={404} height={378.3} />
      </g>
    </svg>
  );
}

/**
 * Who I am on one quiet card: the portrait, the name, and a line for each chapter. Pointing at a line (or
 * tapping it) opens it; the portrait steps back to make room, so the card never changes size.
 */
export function Career() {
  const ref = useRef<HTMLElement>(null);
  const hovering = useRef(false);
  const [open, setOpen] = useState<number | null>(null);
  const [seen, setSeen] = useState(false);
  const id = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // the sheets part a little as the pointer moves over the card
  const look = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    ref.current.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const leave = () => {
    hovering.current = false;
    setOpen(null);
    ref.current?.style.setProperty("--px", "0");
    ref.current?.style.setProperty("--py", "0");
  };

  return (
    <section
      ref={ref}
      className={`career ${seen ? "is-in" : ""} ${open !== null ? "has-open" : ""}`}
      aria-label="My history"
      onPointerMove={look}
      onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
    >
      <div className="career-window">
        <Cutout />
      </div>

      <header className="career-head">
        <p className="career-name">Anirudh Galagali</p>
        <p className="career-open">
          <span className="live-dot" aria-hidden="true" />
          Open to new projects
        </p>
      </header>

      <ul className="career-list">
        {CAREER.map((e, i) => (
          <li
            key={e.title}
            className={`career-entry ${open === i ? "is-open" : ""}`}
            style={{ "--i": i } as CSSProperties}
            onPointerEnter={(ev) => {
              if (ev.pointerType !== "mouse") return;
              hovering.current = true;
              setOpen(i);
            }}
          >
            <button
              type="button"
              aria-expanded={open === i}
              aria-controls={`${id}${i}`}
              onClick={() => setOpen((o) => (o === i && !hovering.current ? null : i))}
            >
              <span className="career-title">{e.title}</span>
              <span className="career-meta">{e.place}</span>
            </button>
            <div id={`${id}${i}`} className="career-more" aria-hidden={open !== i}>
              <div>
                {e.dates && <p className="career-dates">{e.dates}</p>}
                <p>{e.text}</p>
                {e.names && <p className="career-names">{e.names.join("\u00a0· ")}</p>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
