"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BrainCircuit, Workflow, MonitorSmartphone, ShieldCheck } from "lucide-react";
import { Spot } from "@/components/experience/spot";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const CAPS = [
  {
    n: "01",
    icon: BrainCircuit,
    title: "AI systems",
    text: "LLM apps, retrieval, agents and integrations that do real work, not just demos.",
    tags: ["LLMs", "RAG", "Agents"],
  },
  {
    n: "02",
    icon: MonitorSmartphone,
    title: "Modern web & apps",
    text: "Fast, thoughtful websites and web or mobile apps, from a launch page to a full product.",
    tags: ["Next.js", "React Native", "WebGL"],
  },
  {
    n: "03",
    icon: Workflow,
    title: "Automation",
    text: "Workflows that connect your tools and take the repetitive work off your plate.",
    tags: ["n8n", "APIs", "Pipelines"],
  },
  {
    n: "04",
    icon: ShieldCheck,
    title: "Software QA",
    text: "Test strategy and automation from years in telecom QA, so it holds up on launch day.",
    tags: ["PyTest", "CI/CD", "Hardware"],
  },
];

export function Capabilities() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (document.documentElement.classList.contains("reduced")) return;
      gsap.from(".cap-head > *", {
        opacity: 0,
        y: 26,
        duration: 1.0,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 78%" },
      });
      gsap.from(".cap", {
        opacity: 0,
        y: 54,
        scale: 0.98,
        duration: 1.15,
        ease: "expo.out",
        stagger: 0.09,
        scrollTrigger: { trigger: ".cap-grid", start: "top 82%" },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="capabilities" className="relative py-[12vh] sm:py-[14vh]">
      <div className="cap-head mb-12 grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
        <div>
          <p className="eyebrow mb-4 sm:mb-5">
            <i /> Capabilities · What I do
          </p>
          <h2 className="text-[clamp(2.2rem,5vw,4.45rem)] font-semibold leading-[1.01] tracking-[-0.05em] text-[#0e2a4f]">
            Engineering meets <span className="text-[#086bd9]">imagination.</span>
          </h2>
        </div>
        <p className="max-w-[44ch] text-[15.5px] leading-[1.7] text-[#2f537a] sm:text-[16px] lg:justify-self-end">
          Every layer it takes to move an idea from a rough concept to something people rely on, with equal care for how it works and how it feels.
        </p>
      </div>
      <div className="cap-grid grid gap-4 sm:grid-cols-2 lg:gap-5">
        {CAPS.map(({ n, icon: Icon, title, text, tags }) => (
          <Spot
            key={n}
            className="cap glass-card group rounded-[28px] p-7 transition-[transform,box-shadow,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:bg-white/85 sm:p-8"
          >
            <div className="relative z-[1] flex items-start justify-between">
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.16em] text-[#3f75aa] tabular-nums">
                {n} / CAPABILITY
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/90 bg-gradient-to-b from-white to-[#e6f1fd] text-[#086bd9] shadow-[0_10px_22px_-12px_rgba(8,107,217,0.55),inset_0_1px_0_#fff] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:rotate-[-6deg] group-hover:scale-105">
                <Icon size={21} strokeWidth={1.7} />
              </span>
            </div>
            <h3 className="relative z-[1] mt-10 text-[25px] font-semibold tracking-[-0.04em] text-[#0e2a4f] sm:text-[29px]">
              {title}
            </h3>
            <p className="relative z-[1] mt-2.5 max-w-[40ch] text-[14.5px] leading-[1.68] text-[#365a82] sm:text-[15px]">
              {text}
            </p>
            <div className="relative z-[1] mt-6 flex flex-wrap gap-2 border-t border-[#0e2a4f]/[0.06] pt-5">
              {tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-[#c9def4] bg-white/75 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.04em] text-[#235c9c] transition-colors duration-300 group-hover:border-[#9ec4ea] group-hover:bg-white"
                >
                  {t}
                </span>
              ))}
            </div>
          </Spot>
        ))}
      </div>
    </section>
  );
}
