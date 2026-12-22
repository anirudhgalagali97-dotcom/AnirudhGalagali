"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  { n: "01", t: "Discover", d: "Understand the problem, the people, and the single outcome that actually matters." },
  { n: "02", t: "Design", d: "Shape the experience, system architecture, and a clear, low-risk build plan." },
  { n: "03", t: "Engineer", d: "Build, integrate, and connect every moving part with clean, maintainable code." },
  { n: "04", t: "Refine", d: "Stress-test the details like a QA engineer, polish every edge, then ship." },
];

/** Four steps on a hairline rail that draws itself as you scroll; each step lights up in turn. */
export function Process() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (document.documentElement.classList.contains("reduced")) return;
      gsap.from(".pr-head > *", {
        opacity: 0,
        y: 26,
        duration: 1.0,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 78%" },
      });
      const steps = gsap.utils.toArray<HTMLElement>(".pr-step");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".pr-rail", start: "top 78%", end: "bottom 56%", scrub: 0.7 },
      });
      tl.fromTo(".pr-line i", { scaleX: 0, scaleY: 0 }, { scaleX: 1, scaleY: 1, ease: "none", duration: 1 }, 0);
      steps.forEach((s, i) => {
        tl.fromTo(
          s,
          { opacity: 0.3, y: 28 },
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.3 },
          i * 0.22,
        )
          .fromTo(
            s.querySelector(".pr-dot"),
            { scale: 0.6, backgroundColor: "#ffffff" },
            { scale: 1, backgroundColor: "#086bd9", duration: 0.16 },
            i * 0.22 + 0.04,
          )
          .fromTo(
            s.querySelector(".pr-accent"),
            { scaleX: 0 },
            { scaleX: 1, duration: 0.24, ease: "power2.out" },
            i * 0.22 + 0.06,
          );
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="process" className="relative py-[12vh] sm:py-[14vh]">
      <div className="pr-head mb-14 text-center">
        <p className="eyebrow mb-4 sm:mb-5">
          <i /> Approach · How I work
        </p>
        <h2 className="text-[clamp(2.2rem,5vw,4.45rem)] font-semibold leading-[1.01] tracking-[-0.05em] text-[#0e2a4f]">
          From first sketch to <span className="text-[#086bd9]">final polish.</span>
        </h2>
      </div>
      <div className="pr-rail relative">
        {/* the line: horizontal on desktop, vertical on phones */}
        <span className="pr-line absolute bottom-2 left-[11px] top-2 w-px bg-[#0e2a4f]/14 lg:bottom-auto lg:left-0 lg:right-0 lg:top-[11px] lg:h-px lg:w-auto">
          <i className="absolute inset-0 origin-top bg-gradient-to-b from-[#086bd9] to-[#6fb2f3] lg:origin-left lg:bg-gradient-to-r" />
        </span>
        <ol className="grid gap-7 lg:grid-cols-4 lg:gap-5">
          {STEPS.map((s) => (
            <li key={s.n} className="pr-step relative pl-12 lg:pl-0 lg:pt-12">
              <span className="pr-dot absolute left-0 top-0 h-[23px] w-[23px] rounded-full border-[3px] border-white bg-white shadow-[0_0_0_5px_rgba(255,255,255,0.42),0_8px_18px_-6px_rgba(14,42,79,0.45)]" />
              <div className="glass-card relative h-full overflow-hidden rounded-[24px] p-6">
                <span className="pr-accent absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-[#086bd9] to-[#74b6f5]" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#3f75aa] tabular-nums">
                  {s.n} / Process
                </span>
                <h3 className="mt-3 text-[23px] font-semibold tracking-[-0.035em] text-[#0e2a4f]">{s.t}</h3>
                <p className="mt-2 text-[14.5px] leading-[1.64] text-[#385c84]">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
