"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Landscape } from "@/components/hero/landscape";
import { Nav } from "@/components/experience/nav";
import { Intro } from "@/components/experience/intro";
import { finishIntro, lowerCurtain, markReady, raiseCurtain, whenPageReady } from "@/components/experience/lifecycle";
import { Cursor } from "@/components/experience/cursor";
import { Dive } from "@/components/experience/dive";
import { DISCIPLINES } from "@/lib/projects";
import { useTouchLight } from "@/components/motion/use-touch-light";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/** The name the page transition writes. Work pages go by their discipline. */
function nameOf(pathname: string) {
  if (pathname === "/") return "anirudh"; // the landing dot completes the wordmark
  if (pathname === "/work") return "Work";
  if (pathname === "/contact") return "Contact";
  if (pathname === "/templates") return "Templates";
  return DISCIPLINES.find((d) => pathname === `/work/${d.id}`)?.title ?? "Lost";
}

type Ctx = { lenis: Lenis | null; navigate: (href: string, from?: { x: number; y: number }) => void };
const ExperienceContext = createContext<Ctx>({ lenis: null, navigate: () => {} });
export const useExperience = () => useContext(ExperienceContext);

export function Experience({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const diveCanvas = useRef<HTMLCanvasElement>(null);
  const dive = useRef<Dive | null>(null);
  const rescue = useRef<ReturnType<typeof setTimeout>>(undefined);
  const router = useRouter();
  const pathname = usePathname();
  const pending = useRef<string | null>(null);
  const popped = useRef(false);
  const reduced = useRef(false);
  const [covered, setCovered] = useState(false);

  // the loader lives in the home hero; any other first page has no intro
  useEffect(() => {
    markReady();
    if (location.pathname !== "/") finishIntro();
  }, []);

  // ------------------------------------------------------------ smooth scroll, synced to ScrollTrigger
  useEffect(() => {
    reduced.current = document.documentElement.classList.contains("reduced");
    const updateCovered = () => {
      // paper covers the landscape except at the top and through the Toolbox window: otherwise it rests
      const past = window.scrollY > window.innerHeight * 1.1;
      const w = past ? document.querySelector("[data-landscape-window]")?.getBoundingClientRect() : undefined;
      const open = !!w && w.top < innerHeight + 120 && w.bottom > -40;
      setCovered(past && !open);
    };
    updateCovered();
    window.addEventListener("scroll", updateCovered, { passive: true });
    window.addEventListener("resize", updateCovered, { passive: true });

    if (reduced.current) {
      return () => {
        window.removeEventListener("scroll", updateCovered);
        window.removeEventListener("resize", updateCovered);
      };
    }
    const l = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
    l.on("scroll", () => {
      ScrollTrigger.update();
      updateCovered();
    });
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    // scroll needs true time; the intro keeps GSAP's lag smoothing so a slow frame never skips letters
    if (!document.documentElement.classList.contains("intro-done")) l.stop();
    const stopWait = whenPageReady(() => {
      gsap.ticker.lagSmoothing(0);
      l.start();
    });
    setLenis(l);
    // keep trigger positions honest when the page grows (images, split text, route changes)
    let rt: ReturnType<typeof setTimeout> | undefined;
    let lastH = document.body.scrollHeight;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - lastH) < 2) return;
      lastH = h;
      clearTimeout(rt);
      rt = setTimeout(() => ScrollTrigger.refresh(), 150);
    });
    ro.observe(document.body);
    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
      updateCovered();
    });
    return () => {
      window.removeEventListener("scroll", updateCovered);
      window.removeEventListener("resize", updateCovered);
      stopWait();
      gsap.ticker.remove(tick);
      ro.disconnect();
      clearTimeout(rt);
      l.destroy();
    };
  }, []);

  // ------------------------------------------------------------ route transitions: through the full stop (see dive.ts)
  const navigate = useCallback(
    (href: string, from?: { x: number; y: number }) => {
      const url = new URL(href, location.href);
      if (url.pathname === location.pathname) {
        const target = url.hash ? document.querySelector<HTMLElement>(url.hash) : null;
        if (lenis) lenis.scrollTo(target ?? 0, { offset: target ? -20 : 0 });
        else window.scrollTo(0, target ? target.getBoundingClientRect().top + window.scrollY : 0);
        return;
      }
      if (pending.current) return; // already on the way
      if (reduced.current || !diveCanvas.current) {
        router.push(url.pathname + url.search + url.hash);
        return;
      }
      pending.current = url.pathname;
      popped.current = false;
      lowerCurtain();
      lenis?.stop();
      const to = url.pathname + url.search + url.hash;
      dive.current ??= new Dive(diveCanvas.current);
      dive.current.cover(from ?? { x: innerWidth / 2, y: innerHeight / 2 }, nameOf(url.pathname), () => {
        router.push(to);
        rescue.current = setTimeout(() => location.assign(to), 12000); // the route never arrived: load it the plain way
      });
    },
    [lenis, router],
  );

  // the transition's night is painted while nothing else is going on, and again when the screen changes size
  useEffect(() => {
    if (reduced.current) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const paint = () => {
      if (!diveCanvas.current || pending.current) return;
      dive.current ??= new Dive(diveCanvas.current);
      dive.current.prepare();
    };
    const soon = (wait: number) => {
      clearTimeout(timer);
      timer = setTimeout(() => ("requestIdleCallback" in window ? requestIdleCallback(paint, { timeout: 2500 }) : paint()), wait);
    };
    const onResize = () => soon(500);
    const stop = whenPageReady(() => soon(4200)); // after the card has landed
    addEventListener("resize", onResize);
    return () => {
      stop();
      clearTimeout(timer);
      removeEventListener("resize", onResize);
    };
  }, []);

  // intercept internal links everywhere, so every <Link>/<a> gets the transition
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(href, location.href);
      if (url.origin !== location.origin) return;
      e.preventDefault();
      // a keyboard press has no position of its own: start from the link
      const box = a.getBoundingClientRect();
      navigate(url.href, e.detail ? { x: e.clientX, y: e.clientY } : { x: box.left + box.width / 2, y: box.top + box.height / 2 });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);

  const cancelDive = useCallback(() => {
    pending.current = null;
    clearTimeout(rescue.current);
    dive.current?.stop();
    raiseCurtain();
    lenis?.start();
  }, [lenis]);

  // back/forward: no transition, and the browser's own scroll position is kept
  useEffect(() => {
    const onPop = () => {
      popped.current = true;
      if (pending.current) cancelDive();
    };
    window.addEventListener("popstate", onPop, true);
    return () => window.removeEventListener("popstate", onPop, true);
  }, [cancelDive]);

  // the new page is in: reset scroll, fly through to it
  useEffect(() => {
    // "Back" pressed mid-transition can arrive here first, with a page other than the one we left for
    const turnedBack = !!pending.current && pending.current !== pathname;
    const isPop = popped.current || turnedBack;
    popped.current = false;
    if (!isPop) {
      const target = location.hash ? document.querySelector<HTMLElement>(location.hash) : null;
      lenis?.scrollTo(target ?? 0, { immediate: true, force: true });
    }
    if (turnedBack) return cancelDive();
    if (!pending.current) return;
    pending.current = null;
    clearTimeout(rescue.current);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      // the page's own entrance starts as it comes into view, not behind the night
      dive.current?.open(() => {
        raiseCurtain();
        lenis?.start();
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const isHome = pathname === "/";
  useEffect(() => {
    document.documentElement.style.background = isHome ? "#0b1740" : "#0b1b33";
    document.body.style.background = isHome ? "" : "#f3f1ec";
  }, [isHome]);

  useTouchLight();

  const ctx = useMemo(() => ({ lenis, navigate }), [lenis, navigate]);

  return (
    <ExperienceContext.Provider value={ctx}>
      {isHome && (
        <>
          {/* sized to the largest mobile viewport, so the browser's collapsing toolbar never resizes the landscape */}
          <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[100lvh]" aria-hidden="true">
            <Landscape className="absolute inset-0" paused={covered} />
          </div>
          <div className="landscape-grain" aria-hidden="true" />
        </>
      )}
      <Nav />
      <div className="relative z-10">{children}</div>
      <canvas ref={diveCanvas} className="dive" aria-hidden="true" />
      {isHome && <Intro />}
      <Cursor />
    </ExperienceContext.Provider>
  );
}
