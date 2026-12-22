"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BusinessCard from "@/components/ui/holographic-business-card";
import { SiteShell } from "@/components/site-layout";
import { whenIntroDone } from "@/components/experience/experience";
import { Statement } from "@/components/home/statement";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const LINE_1 = ["You", "bring", "the", "idea."];
const LINE_2 = ["I'll", "help"];
const LINE_2_HI = ["bring", "it", "to", "life."];

export default function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const reduced = document.documentElement.classList.contains("reduced");
    let ctx: gsap.Context | null = null;

    const stop = whenIntroDone(() => {
      ctx = gsap.context(() => {
        if (reduced) {
          gsap.set("[data-reveal], .mask-line > span", { opacity: 1, y: 0, yPercent: 0 });
          return;
        }
        // ---- entrance: silky expo-out GPU transforms only (no heavy blur jitter)
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.fromTo(".hero-badge", { opacity: 0, y: -14, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 1.0 }, 0.04)
          .fromTo(
            ".hero-title .mask-line > span",
            { y: 0, yPercent: 112, rotate: 2 },
            { y: 0, yPercent: 0, rotate: 0, duration: 1.25, stagger: 0.048 },
            0.1,
          )
          .fromTo(".hero-subtitle", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.05 }, 0.46)
          .fromTo(
            ".hero-card",
            { opacity: 0, y: 96, scale: 0.9, rotateX: 28, rotateZ: -1.6 },
            { opacity: 1, y: 0, scale: 1, rotateX: 0, rotateZ: 0, duration: 1.55 },
            0.58,
          )
          .fromTo(".hero-hint, .hero-scroll", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.85, stagger: 0.1 }, 1.38);

        // ---- the headline leans subtly toward the cursor (desktop only)
        const title = el.querySelector<HTMLElement>(".hero-title-inner");
        if (title && matchMedia("(pointer: fine)").matches) {
          const rx = gsap.quickTo(title, "rotateX", { duration: 0.95, ease: "power3.out" });
          const ry = gsap.quickTo(title, "rotateY", { duration: 0.95, ease: "power3.out" });
          const move = (e: PointerEvent) => {
            rx(-(e.clientY / innerHeight - 0.5) * 6);
            ry((e.clientX / innerWidth - 0.5) * 7.5);
          };
          addEventListener("pointermove", move, { passive: true });
          ctx?.add(() => () => removeEventListener("pointermove", move));
        }

        // ---- leaving the hero: parallax separation between copy and card
        const st = { trigger: el, start: "top top", end: "bottom top", scrub: 0.55 };
        gsap.to(".hero-copy", { yPercent: -34, opacity: 0, ease: "none", scrollTrigger: { ...st, end: "60% top" } });
        gsap.to(".hero-card-scroll", { y: -76, rotateX: 18, scale: 0.92, opacity: 0.35, ease: "none", scrollTrigger: st });
        gsap.to(".hero-hint, .hero-scroll", { opacity: 0, ease: "none", scrollTrigger: { ...st, end: "18% top" } });
      }, el);
    });
    return () => {
      stop();
      ctx?.revert();
    };
  }, []);

  const word = (w: string, k: string, hi = false) => (
    <span key={k} className="mask-line mr-[0.23em] inline-block last:mr-0">
      <span className={hi ? "text-[#086bd9]" : undefined}>{w}</span>
    </span>
  );

  return (
    <SiteShell>
      <section
        ref={heroRef}
        id="home"
        className="relative -mt-24 flex min-h-[100svh] flex-col items-center justify-center pb-14 pt-22 text-center sm:-mt-28 sm:pb-16 sm:pt-24"
      >
        <div className="hero-copy flex flex-col items-center will-change-transform">
          <p className="hero-badge eyebrow mb-4 sm:mb-5" data-reveal>
            <i /> Engineering · AI Solutions · QA Automation
          </p>

          <h1 className="hero-title mb-3.5 [perspective:1200px] sm:mb-4" aria-label="You bring the idea. I'll help bring it to life.">
            <span
              className="hero-title-inner block text-[clamp(2.2rem,6vw,5.45rem)] font-semibold leading-[1.01] tracking-[-0.052em] text-[#0e2a4f] [transform-style:preserve-3d]"
              aria-hidden="true"
            >
              <span className="block">{LINE_1.map((w, i) => word(w, `a${i}`))}</span>
              <span className="block">
                {LINE_2.map((w, i) => word(w, `b${i}`))}
                {LINE_2_HI.map((w, i) => word(w, `c${i}`, true))}
              </span>
            </span>
          </h1>

          <p
            className="hero-subtitle mb-6 max-w-[580px] px-2 text-[14.5px] leading-[1.65] text-[#2f537a] sm:mb-8 sm:text-[16px]"
            data-reveal
          >
            From AI-powered tools and modern web apps to custom software and robust QA, I turn complex ideas into refined,
            high-performance digital products.
          </p>
        </div>

        <div className="hero-card-scroll will-change-transform [perspective:1400px]">
          <div className="hero-card will-change-transform" style={{ transformStyle: "preserve-3d" }} data-reveal>
            <div className="hero-card-float">
              <BusinessCard effect="shards" intensity={0.25} />
            </div>
          </div>
        </div>

        <p
          className="hero-hint mt-5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#3b6189] sm:mt-6 sm:text-[10.5px]"
          data-reveal
        >
          Move to tilt · Click or tap to flip
        </p>

        <a
          href="#statement"
          className="hero-scroll group absolute bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#24527b] transition-colors hover:text-[#0e2a4f] lg:inline-flex"
          data-reveal
        >
          <span className="relative flex h-6 w-[17px] justify-center rounded-full border border-[#24527b]/35 bg-white/30 backdrop-blur-sm">
            <span className="scroll-cue-dot mt-1 h-1.5 w-1 rounded-full bg-[#086bd9]" />
          </span>
          Scroll
        </a>
      </section>

      <Statement />
    </SiteShell>
  );
}
