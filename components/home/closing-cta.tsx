"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { Magnetic } from "@/components/experience/magnetic";
import { Spot } from "@/components/experience/spot";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export function ClosingCta() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (document.documentElement.classList.contains("reduced")) {
        gsap.set(".cta-line > span", { y: 0, yPercent: 0 });
        return;
      }
      gsap.fromTo(
        ".cta-panel",
        { y: 88, rotateX: 16, scale: 0.95, opacity: 0, transformPerspective: 1400, transformOrigin: "50% 100%" },
        {
          y: 0,
          rotateX: 0,
          scale: 1,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 95%", end: "top 44%", scrub: 0.7 },
        },
      );
      gsap.fromTo(
        ".cta-line > span",
        { y: 0, yPercent: 112 },
        {
          y: 0,
          yPercent: 0,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".cta-panel", start: "top 64%" },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative pb-[7vh] pt-[8vh]">
      <Spot className="cta-panel glass-strong overflow-hidden rounded-[36px] px-6 py-16 text-center sm:px-12 sm:py-24">
        <div className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full bg-[#9ad0ff]/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-[#3a8bf0]/20 blur-3xl" />
        <div className="relative z-[1]">
          <p className="eyebrow mb-7">
            <span className="live-dot" /> Available for new projects
          </p>
          <h2 className="mx-auto max-w-[16ch] text-[clamp(2.35rem,6.1vw,5.4rem)] font-semibold leading-[0.98] tracking-[-0.055em] text-[#0e2a4f]">
            <span className="cta-line mask-line">
              <span>Have an idea</span>
            </span>{" "}
            <span className="cta-line mask-line">
              <span>
                worth <span className="text-sheen">building?</span>
              </span>
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-[46ch] text-[15.5px] leading-[1.7] text-[#31547c] sm:text-[16px]">
            Tell me what you&apos;re imagining. We&apos;ll find the right approach and work out what it takes to bring it to life.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <Link href="/contact" className="btn-ink group inline-flex h-14 items-center gap-2.5 rounded-full px-7 text-[15px] font-semibold">
                Start a conversation
                <ArrowUpRight size={17} className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Magnetic>
            <Link href="/work" className="btn-glass inline-flex h-14 items-center rounded-full px-7 text-[15px] font-semibold">
              Explore my work
            </Link>
          </div>
        </div>
      </Spot>
    </section>
  );
}
