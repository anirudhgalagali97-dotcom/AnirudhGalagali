"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/lib/projects";
import { WorkSlate } from "@/components/home/work-slate";
import { Magnetic } from "@/components/experience/magnetic";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * Selected work: on desktop the section pins and the slates glide sideways as you
 * scroll (with a live index counter and hairline progress bar); on phones it's a native swipe rail.
 */
export function SelectedWork() {
  const ref = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = document.documentElement.classList.contains("reduced");
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      gsap.from(".sw-head > *", {
        opacity: 0,
        y: 26,
        duration: 1.0,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 78%" },
      });
      if (reduced) return;
      mm.add("(min-width: 1024px)", () => {
        const track = el.querySelector<HTMLElement>(".sw-track")!;
        const dist = () => Math.max(0, track.scrollWidth - innerWidth);
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el.querySelector(".sw-pin"),
            start: "top top",
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              const i = Math.min(PROJECTS.length - 1, Math.floor(self.progress * PROJECTS.length));
              setActiveIdx((prev) => (prev === i ? prev : i));
            },
          },
        });
        tl.to(track, { x: () => -dist(), ease: "none" }, 0).to(".sw-bar i", { scaleX: 1, ease: "none" }, 0);
        // each slate leans gently in as it arrives
        el.querySelectorAll<HTMLElement>(".slate").forEach((s) => {
          gsap.fromTo(
            s,
            { rotateY: -12, scale: 0.96, opacity: 0.72, transformPerspective: 1400 },
            {
              rotateY: 0,
              scale: 1,
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: s, containerAnimation: tl, start: "left 100%", end: "left 58%", scrub: true },
            },
          );
        });
      });
      mm.add("(max-width: 1023px)", () => {
        gsap.from(".slate", {
          opacity: 0,
          y: 42,
          duration: 1.05,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".sw-track", start: "top 86%" },
        });
      });
    }, el);
    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={ref} id="selected-work" className="relative ml-[calc(50%-50vw)] w-screen">
      <div className="sw-pin flex flex-col justify-center gap-8 py-14 sm:gap-10 lg:h-[100svh] lg:py-0">
        <div className="sw-head mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-8 md:px-10">
          <div>
            <p className="eyebrow mb-4 sm:mb-5">
              <i /> Selected work · 2024—26
            </p>
            <h2 className="text-[clamp(2.2rem,5vw,4.45rem)] font-semibold leading-[1.01] tracking-[-0.05em] text-[#0e2a4f]">
              Things I&apos;ve been <span className="text-[#086bd9]">building.</span>
            </h2>
          </div>
          <Magnetic>
            <Link
              href="/work"
              className="btn-glass group inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-full px-5 text-[13px] font-semibold sm:self-auto"
            >
              All case studies
              <ArrowUpRight size={15} className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </Magnetic>
        </div>

        <div
          className="sw-track flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:px-8 lg:snap-none lg:gap-8 lg:overflow-visible lg:pr-[10vw] [&::-webkit-scrollbar]:hidden"
          style={{ paddingLeft: "max(1rem, calc((100vw - 72rem) / 2 + 2.5rem))" }}
        >
          {PROJECTS.map((p, i) => (
            <div key={p.id} className="w-[85vw] shrink-0 snap-center sm:w-[62vw] lg:w-[min(44vw,630px)]">
              <WorkSlate project={p} index={i} total={PROJECTS.length} />
            </div>
          ))}
        </div>

        <div className="mx-auto hidden w-full max-w-6xl items-center gap-4 px-10 lg:flex">
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#0e2a4f] tabular-nums">
            {String(activeIdx + 1).padStart(2, "0")}
          </span>
          <span className="sw-bar relative h-[1.5px] flex-1 overflow-hidden rounded-full bg-[#0e2a4f]/14">
            <i className="absolute inset-0 origin-left scale-x-0 rounded-full bg-gradient-to-r from-[#086bd9] to-[#0e2a4f]" />
          </span>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#3f658e] tabular-nums">
            {String(PROJECTS.length).padStart(2, "0")} · {PROJECTS[activeIdx]?.title}
          </span>
        </div>
      </div>
    </section>
  );
}
