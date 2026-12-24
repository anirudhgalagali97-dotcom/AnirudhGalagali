"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Magnetic } from "@/components/experience/magnetic";
import { DISCIPLINES } from "@/lib/projects";

const EASE = [0.16, 1, 0.3, 1] as const;
type Crumb = { text: string; href?: string };

/** Where the visitor is, by page. On Home it comes from the `data-nav-section` in view. */
function crumbsFor(pathname: string, section: string): Crumb[] {
  if (pathname === "/") return section ? [{ text: section }] : [];
  if (pathname === "/work") return [{ text: "Work" }];
  if (pathname === "/contact") return [{ text: "Contact" }];
  if (pathname === "/templates") return [{ text: "Work", href: "/work" }, { text: "Website Development", href: "/work/website-development" }, { text: "Templates" }];
  const discipline = DISCIPLINES.find((d) => pathname === `/work/${d.id}`);
  return discipline ? [{ text: "Work", href: "/work" }, { text: discipline.title }] : [{ text: "Not found" }];
}

/**
 * One small capsule that says where you are; the business card holds the doors to Work and Contact.
 *  - At the top of Home it is just `anirudh.` (where the intro's wordmark lands).
 *  - Anywhere else it folds to `a.` followed by the current place, rolling as that changes.
 *  - Its outline draws itself with the scroll, and the dot hops whenever you arrive somewhere new.
 */
export function Nav() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [section, setSection] = useState("");
  const [lit, setLit] = useState(false);
  const pillRef = useRef<HTMLDivElement>(null);
  const traceRef = useRef<SVGRectElement>(null);

  useEffect(() => {
    const read = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      if (traceRef.current) {
        traceRef.current.style.strokeDashoffset = String(1 - p);
        traceRef.current.style.opacity = p > 0.004 ? "1" : "0";
      }
      let current = "";
      document.querySelectorAll<HTMLElement>("[data-nav-section]").forEach((el) => {
        if (el.getBoundingClientRect().top < innerHeight * 0.45) current = el.dataset.navSection ?? "";
      });
      setSection(current);
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read, { passive: true });
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, [pathname]);

  const crumbs = crumbsFor(pathname, home ? section : "");
  const place = crumbs.map((c) => c.text).join(" / ");
  const folded = crumbs.length > 0 && !lit;

  const onMove = (e: React.PointerEvent) => {
    const el = pillRef.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-4 sm:pt-5">
      <Magnetic strength={0.16} className="pointer-events-auto">
        <div
          ref={pillRef}
          data-cursor="quiet"
          data-folded={folded}
          data-lit={lit}
          onPointerMove={onMove}
          onPointerEnter={(e) => e.pointerType !== "touch" && setLit(true)}
          onPointerLeave={() => setLit(false)}
          className="nav-pill nav-brand-pill"
        >
          <svg className="nav-trace" aria-hidden="true">
            <rect ref={traceRef} x="0.75" y="0.75" rx="17.75" pathLength={1} />
          </svg>

          <Link
            href="/"
            aria-label={home ? "Anirudh Galagali, back to top" : "Anirudh Galagali, home"}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && setLit(true)}
            onBlur={() => setLit(false)}
            className="nav-brand"
          >
            <span data-nav-brand-text className="nav-brand-gate nav-word" aria-hidden="true">
              <span className="nav-letters">
                <Letter c="a" i={0} />
                <span className="nav-tail">
                  <span>
                    {"nirudh".split("").map((c, i) => (
                      <Letter key={i} c={c} i={i + 1} />
                    ))}
                  </span>
                </span>
              </span>
              {/* remounts on arrival, which replays the hop */}
              <span key={place} className={`nav-dot ${place ? "nav-dot--hop" : ""}`}>
                .
              </span>
            </span>
          </Link>

          <AnimatePresence initial={false} mode="popLayout">
            {crumbs.map((c, i) => (
              <motion.span
                key={i}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="nav-crumb"
              >
                {i > 0 && <span className="nav-slash">/</span>}
                <Roll crumb={c} current={i === crumbs.length - 1} />
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
      </Magnetic>
      <span className="sr-only" aria-live="polite">
        {place}
      </span>
    </header>
  );
}

/** A letter with its blue twin waiting underneath; hovering the capsule rolls one up over the other. */
function Letter({ c, i }: { c: string; i: number }) {
  return (
    <span className="nav-letter" style={{ "--i": i } as CSSProperties}>
      {c}
      <i>{c}</i>
    </span>
  );
}

/** Text that rolls letter by letter to its next value while the space around it springs to fit. */
function Roll({ crumb, current }: { crumb: Crumb; current: boolean }) {
  const sizer = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const measure = () => sizer.current && setWidth(Math.ceil(sizer.current.getBoundingClientRect().width) + 1);
    measure();
    document.fonts?.ready.then(measure);
  }, [crumb.text]);

  const body = (
    <motion.span
      className="nav-roll"
      initial={{ width: 0 }}
      animate={{ width: width ?? 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 30 }}
    >
      <span ref={sizer} className="nav-roll__sizer">
        {/* measured letter by letter, exactly as it is drawn below */}
        {Array.from(crumb.text).map((ch, i) => (
          <span key={i}>{ch}</span>
        ))}
      </span>
      <AnimatePresence initial={false}>
        <motion.span key={crumb.text} className="nav-roll__line" initial="below" animate="in" exit="above">
          {Array.from(crumb.text).map((ch, i) => (
            <motion.span
              key={i}
              variants={{ below: { y: "115%", opacity: 0 }, in: { y: "0%", opacity: 1 }, above: { y: "-115%", opacity: 0 } }}
              transition={{ duration: 0.55, delay: i * 0.012, ease: EASE }}
            >
              {ch}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );

  return crumb.href && !current ? (
    <Link href={crumb.href} className="nav-place nav-place--link" aria-label={crumb.text}>
      {body}
    </Link>
  ) : (
    <span className="nav-place" aria-hidden="true">
      {body}
    </span>
  );
}
