"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const TEXT =
  "I'm Anirudh, an independent engineer in Bengaluru. I design and build AI tools, websites, apps and automations, and I test them like the QA engineer I started as. One person, from *first* *sketch* to *final* *polish.*";

const FACTS = [
  { label: "Based in", value: "Bengaluru, India" },
  { label: "Disciplines", value: "AI · Web · Automation · QA" },
  { label: "Delivery", value: "Concept to production" },
  { label: "Availability", value: "Open for select projects" },
];

/** One large sentence that lights up word by word as you scroll, anchored by a crisp hairline ledger. */
export function Statement() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const words = el.querySelectorAll(".st-w");
      if (document.documentElement.classList.contains("reduced")) {
        gsap.set(words, { opacity: 1 });
        gsap.set(".st-rule", { scaleX: 1 });
        return;
      }
      gsap.fromTo(
        words,
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: el.querySelector(".st-copy"), start: "top 82%", end: "bottom 48%", scrub: true },
        },
      );
      gsap.from(".st-eyebrow", {
        opacity: 0,
        y: 14,
        duration: 0.9,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 82%" },
      });
      gsap.fromTo(
        ".st-rule",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.15,
          ease: "expo.out",
          scrollTrigger: { trigger: ".st-ledger", start: "top 86%" },
        },
      );
      gsap.from(".st-fact", {
        opacity: 0,
        y: 18,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.07,
        scrollTrigger: { trigger: ".st-ledger", start: "top 85%" },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="statement" className="relative pb-[10vh] pt-[16vh] sm:pb-[12vh] sm:pt-[20vh]">
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="st-eyebrow eyebrow">
          <i /> About · The builder
        </p>
        <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#3a6088] sm:inline">
          01 / Overview
        </span>
      </div>

      <p className="st-copy max-w-[24ch] text-[clamp(1.85rem,4.5vw,4.15rem)] font-semibold leading-[1.09] tracking-[-0.044em] text-[#0e2a4f]">
        {TEXT.split(" ").map((w, i) => {
          const hi = w.startsWith("*");
          const clean = w.replaceAll("*", "");
          return (
            <span key={i}>
              <span className={`st-w inline-block will-change-[opacity] ${hi ? "text-[#086bd9]" : ""}`}>{clean}</span>{" "}
            </span>
          );
        })}
      </p>

      {/* subtle architectural fact ledger */}
      <div className="st-ledger mt-14 sm:mt-16">
        <div className="st-rule h-px w-full origin-left bg-gradient-to-r from-[#0e2a4f]/20 via-[#0e2a4f]/15 to-transparent" />
        <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.label} className="st-fact">
              <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#456c95]">
                {f.label}
              </dt>
              <dd className="mt-1.5 text-[14.5px] font-semibold tracking-[-0.015em] text-[#0e2a4f] sm:text-[15.5px]">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
