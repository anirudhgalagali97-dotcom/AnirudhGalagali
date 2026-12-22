"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CloudShader from "@/components/ui/cloud-shader";
import { Nav } from "@/components/experience/nav";
import { Intro } from "@/components/experience/intro";
import { Reticle } from "@/components/experience/reticle";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

type Ctx = { lenis: Lenis | null; navigate: (href: string) => void };
const ExperienceContext = createContext<Ctx>({ lenis: null, navigate: () => {} });
export const useExperience = () => useContext(ExperienceContext);

/** Marks the intro as finished: reveals the nav and lets pages start their entrances. */
export function finishIntro() {
  if (typeof window === "undefined") return;
  const w = window as Window & { __agIntroDone?: boolean };
  if (w.__agIntroDone) return;
  w.__agIntroDone = true;
  document.documentElement.classList.add("intro-done");
  try {
    sessionStorage.setItem("ag-intro", "1");
  } catch {}
  window.dispatchEvent(new Event("ag:intro-done"));
}

/** Resolves once the first-visit intro has lifted (immediately on repeat visits). */
export function whenIntroDone(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const w = window as Window & { __agIntroDone?: boolean };
  if (w.__agIntroDone || document.documentElement.classList.contains("intro-seen")) {
    const id = requestAnimationFrame(() => cb());
    return () => cancelAnimationFrame(id);
  }
  const on = () => cb();
  window.addEventListener("ag:intro-done", on, { once: true });
  return () => window.removeEventListener("ag:intro-done", on);
}

export function Experience({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const pending = useRef<string | null>(null);
  const reduced = useRef(false);

  // the loader lives in the home hero; any other first page has no intro
  useEffect(() => {
    if (location.pathname !== "/") finishIntro();
  }, []);

  // ------------------------------------------------------------ smooth scroll, synced to ScrollTrigger
  useEffect(() => {
    reduced.current = document.documentElement.classList.contains("reduced");
    const updateProgress = () => {
      const bar = progressRef.current;
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${p})`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    if (reduced.current) {
      return () => {
        window.removeEventListener("scroll", updateProgress);
        window.removeEventListener("resize", updateProgress);
      };
    }
    const l = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, anchors: { offset: -20 } });
    l.on("scroll", () => {
      ScrollTrigger.update();
      updateProgress();
    });
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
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
      updateProgress();
    });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      gsap.ticker.remove(tick);
      ro.disconnect();
      clearTimeout(rt);
      l.destroy();
    };
  }, []);

  // ------------------------------------------------------------ route transitions: a cloud-white veil
  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, location.href);
      if (url.pathname === location.pathname) {
        if (url.hash) lenis?.scrollTo(url.hash, { offset: -20 });
        else lenis?.scrollTo(0);
        return;
      }
      if (reduced.current || !veilRef.current) {
        router.push(url.pathname + url.search + url.hash);
        return;
      }
      pending.current = url.pathname;
      lenis?.stop();
      gsap.killTweensOf(veilRef.current);
      gsap.fromTo(
        veilRef.current,
        { autoAlpha: 0, clipPath: "inset(100% 0% 0% 0% round 50% 50% 0% 0% / 18% 18% 0% 0%)" },
        {
          autoAlpha: 1,
          clipPath: "inset(0% 0% 0% 0% round 0% 0% 0% 0% / 0% 0% 0% 0%)",
          duration: 0.62,
          ease: "expo.inOut",
          onComplete: () => router.push(url.pathname + url.search + url.hash),
        },
      );
    },
    [lenis, router],
  );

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
      navigate(url.href);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);

  // the new page is in: reset scroll, lift the veil
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
    if (progressRef.current) progressRef.current.style.transform = "scaleX(0)";
    if (!pending.current) return;
    pending.current = null;
    const v = veilRef.current;
    if (!v) return;
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      gsap.to(v, {
        clipPath: "inset(0% 0% 100% 0% round 0% 0% 50% 50% / 0% 0% 18% 18%)",
        duration: 0.9,
        ease: "expo.inOut",
        delay: 0.08,
        onComplete: () => {
          gsap.set(v, { autoAlpha: 0 });
          lenis?.start();
        },
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const isHome = pathname === "/";
  useEffect(() => {
    document.documentElement.style.background = isHome ? "#8cbfe8" : "#0b1b33";
    document.body.style.background = isHome ? "" : "#f3f1ec";
  }, [isHome]);

  return (
    <ExperienceContext.Provider value={{ lenis, navigate }}>
      {isHome && (
      <div data-sky className="pointer-events-none fixed inset-0 z-0 bg-[#8cbfe8]" aria-hidden="true">
        <CloudShader className="h-full w-full" />
        {/* depth: the sky deepens a touch toward the top, keeps type legible */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,rgba(16,58,122,0.2),transparent_62%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,42,79,0.06)_0%,transparent_28%,transparent_72%,rgba(255,255,255,0.08)_100%)]" />
      </div>
      )}
      <div className="sky-grain" aria-hidden="true" />
      <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
      <Nav />
      <div className="relative z-10">{children}</div>
      <div ref={veilRef} className="veil" aria-hidden="true">
        <span className="veil__mark">
          anirudh<b>.</b>
        </span>
      </div>
      {isHome && <Intro />}
      <Reticle />
    </ExperienceContext.Provider>
  );
}
