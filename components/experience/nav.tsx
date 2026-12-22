"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const LINKS = [
  { href: "/work", label: "Work" },
  { href: "/contact", label: "Contact" },
];

/**
 * Dynamic Sky Capsule navbar:
 * - At rest: collapses cleanly to a single minimal frosted pill showing only `anirudh.`.
 * - On hover / focus-within (or tap toggle on touch devices): smoothly expands to reveal
 *   a tiny `● Available` tag tucked right beside `anirudh.`, a hairline divider, and compact
 *   `Work` / `Contact` links with subtle sliding pill hover & active states.
 * - Preserves `[data-nav-brand-text]` at the exact left anchor for the intro wordmark handoff.
 */
export function Nav() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [isTouch, setIsTouch] = useState(false);
  const lastY = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsTouch(matchMedia("(hover: none), (pointer: coarse)").matches);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - lastY.current) > 6) {
        setHidden(y > lastY.current && y > 260 && !open);
        lastY.current = y;
      }
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [open]);

  // Close & unhide on route change
  useEffect(() => {
    setHidden(false);
    setOpen(false);
    setHoveredHref(null);
  }, [pathname]);

  // Dismiss on outside tap (touch) or Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDocDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDocDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDocDown);
    };
  }, [open]);

  const handleEnter = () => {
    if (isTouch) return;
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(true);
  };

  const handleLeave = () => {
    if (isTouch) return;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      setOpen(false);
      setHoveredHref(null);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const surface =
    open || scrolled
      ? "bg-white/84 border-white/95 shadow-[0_18px_40px_-16px_rgba(11,27,51,0.36),0_4px_12px_-6px_rgba(11,27,51,0.12),inset_0_1px_0_#fff]"
      : "bg-white/60 border-white/85 shadow-[0_10px_28px_-14px_rgba(11,27,51,0.26),inset_0_1px_0_rgba(255,255,255,0.92)]";

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? "-125%" : "0%" }}
      transition={{ type: "spring", stiffness: 260, damping: 32 }}
      className="nav-shell pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 sm:pt-5"
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-start">
        <div
          ref={containerRef}
          onPointerEnter={handleEnter}
          onPointerLeave={handleLeave}
          onFocusCapture={() => {
            if (!isTouch) setOpen(true);
          }}
          onBlurCapture={(e) => {
            if (!isTouch && !containerRef.current?.contains(e.relatedTarget as Node | null)) {
              setOpen(false);
              setHoveredHref(null);
            }
          }}
          className={`nav-capsule nav-brand-pill pointer-events-auto relative inline-flex h-[46px] items-center overflow-hidden rounded-full border backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${surface}`}
        >
          {/* Ambient top specular shimmer when expanded */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent transition-opacity duration-500 ${
              open ? "opacity-100" : "opacity-55"
            }`}
          />

          {/* Primary `anirudh.` homepage button (exact landing anchor for intro morph) */}
          <Link
            href="/"
            aria-label="Anirudh Galagali, home"
            data-nav-brand
            className="relative z-10 inline-flex h-full shrink-0 items-center rounded-full px-5 outline-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#086bd9]"
          >
            <span
              data-nav-brand-text
              className="nav-brand-gate relative inline-flex items-baseline whitespace-nowrap text-[21px] font-bold leading-none tracking-[-0.055em] text-[#0b1b33]"
            >
              <span>anirudh</span>
              <span className="text-[#086bd9]">.</span>
            </span>
          </Link>

          {/* Expanding drawer: `● Available` tag (hover-only) + divider + small `Work` / `Contact` links */}
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key="nav-drawer"
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "auto", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{
                  width: { duration: 0.44, ease: [0.16, 1, 0.3, 1] },
                  opacity: { duration: 0.26, ease: "easeOut" },
                }}
                className="flex h-full shrink-0 items-center overflow-hidden"
              >
                <div className="flex items-center gap-2 pr-2 sm:gap-2.5 sm:pr-2.5">
                  {/* Small Available tag tucked right beside `anirudh.` — visible only on hover */}
                  <motion.span
                    initial={{ opacity: 0, x: -6, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -4, scale: 0.92 }}
                    transition={{ duration: 0.3, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#1fbf6a]/28 bg-[#ecfdf4]/90 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#147a44]"
                  >
                    <span className="live-dot !h-[5.5px] !w-[5.5px]" aria-hidden="true" />
                    Available
                  </motion.span>

                  {/* Hairline divider */}
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleY: 0, opacity: 0 }}
                    animate={{ scaleY: 1, opacity: 1 }}
                    exit={{ scaleY: 0, opacity: 0 }}
                    transition={{ duration: 0.28, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="h-4 w-px shrink-0 origin-center bg-[#0b1b33]/14"
                  />

                  {/* Compact Work & Contact links with subtle sliding pill */}
                  <nav
                    aria-label="Primary"
                    onPointerLeave={() => setHoveredHref(null)}
                    className="flex items-center gap-0.5"
                  >
                    {LINKS.map((l, idx) => {
                      const active = pathname.startsWith(l.href);
                      const isHover = hoveredHref === l.href && !active;
                      return (
                        <motion.div
                          key={l.href}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -6 }}
                          transition={{
                            duration: 0.3,
                            delay: 0.09 + idx * 0.045,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <Link
                            href={l.href}
                            aria-current={active ? "page" : undefined}
                            onPointerEnter={() => setHoveredHref(l.href)}
                            className="relative inline-flex items-center whitespace-nowrap rounded-full px-3 py-1.5 text-[12.5px] font-semibold tracking-[-0.01em] text-[#1f3b61] outline-none transition-all duration-250 hover:text-[#0b1b33] active:scale-[0.95] focus-visible:ring-2 focus-visible:ring-[#086bd9]"
                          >
                            {active && (
                              <motion.span
                                layoutId="nav-active"
                                className="absolute inset-0 rounded-full bg-gradient-to-b from-[#173f6f] to-[#0b1b33] shadow-[0_4px_12px_-4px_rgba(11,27,51,0.5)]"
                                transition={{ type: "spring", stiffness: 400, damping: 32 }}
                              />
                            )}
                            {isHover && (
                              <motion.span
                                layoutId="nav-hover"
                                className="absolute inset-0 rounded-full bg-[#0b1b33]/[0.07]"
                                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                              />
                            )}
                            <span
                              className={`relative z-10 transition-colors duration-250 ${
                                active ? "text-[#f3f1ec]" : ""
                              }`}
                            >
                              {l.label}
                            </span>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </nav>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact tap toggle shown ONLY on touch devices so mobile users can expand cleanly */}
          {isTouch && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              className="relative z-10 mr-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#0b1b33]/10 bg-white/60 text-[#0b1b33] outline-none transition-colors active:scale-95 focus-visible:ring-2 focus-visible:ring-[#086bd9]"
            >
              <span
                className={`block text-[16px] font-medium leading-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  open ? "rotate-45" : ""
                }`}
              >
                +
              </span>
            </button>
          )}
        </div>
      </div>
    </motion.header>
  );
}
