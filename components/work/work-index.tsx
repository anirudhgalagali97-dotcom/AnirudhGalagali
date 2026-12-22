"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/lib/projects";
import { SectionLabel, SiteShell } from "@/components/site-layout";
import { useReveals } from "@/components/motion/use-reveals";
import { ProjectVisual } from "@/components/project-visual";

export default function WorkIndex() {
  const ref = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  useReveals(ref);

  // preview card that trails the cursor, leaning into the direction of travel
  useEffect(() => {
    const trail = trailRef.current;
    if (!trail || !matchMedia("(pointer: fine)").matches) return;
    const reduced = document.documentElement.classList.contains("reduced");
    gsap.set(trail, { xPercent: -50, yPercent: -50, autoAlpha: 0, scale: 0.6 });
    const xTo = gsap.quickTo(trail, "x", { duration: reduced ? 0 : 0.7, ease: "power3.out" });
    const yTo = gsap.quickTo(trail, "y", { duration: reduced ? 0 : 0.7, ease: "power3.out" });
    const rTo = gsap.quickTo(trail, "rotate", { duration: 0.9, ease: "power3.out" });
    let lastX = 0;
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      if (!reduced) rTo(Math.max(-14, Math.min(14, (e.clientX - lastX) * 0.6)));
      lastX = e.clientX;
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    const trail = trailRef.current;
    if (!trail) return;
    gsap.to(trail, {
      autoAlpha: active === null ? 0 : 1,
      scale: active === null ? 0.6 : 1,
      duration: 0.6,
      ease: "expo.out",
    });
  }, [active]);

  return (
    <SiteShell>
      <div ref={ref} className="mx-auto w-full max-w-[1440px] px-5 pb-28 pt-32 sm:px-10 sm:pb-40 sm:pt-40">
        <SectionLabel n="02">Work</SectionLabel>

        <div className="mt-8 grid items-end gap-8 lg:grid-cols-12">
          <h1 className="display text-[clamp(3.4rem,12vw,11.5rem)] lg:col-span-8" data-split>
            Selected work<sup className="ml-2 align-super text-[0.22em] font-medium tracking-[-0.02em] text-[var(--blue)]">({String(PROJECTS.length).padStart(2, "0")})</sup>
          </h1>
          <p className="max-w-[30em] text-[17px] leading-[1.65] text-[var(--muted)] lg:col-span-4 lg:pb-4" data-fade="0.2">
            Real projects across mobile apps, WhatsApp &amp; CRM automation, lab testing software, modern 3D web engineering
            and AI / RAG systems — focused on the problem solved and what was built.
          </p>
        </div>

        <div className="mt-16 flex items-center justify-between sm:mt-24">
          <span className="label text-[var(--muted)]">Project</span>
          <span className="label hidden text-[var(--muted)] md:block">Discipline · Status</span>
        </div>
        <div className="hairline mt-4 !bg-[var(--night)]" data-rule />

        <ul className="work-list" onPointerLeave={() => setActive(null)} data-stagger>
          {PROJECTS.map((p, i) => (
            <li key={p.id} className="work-row border-b border-[var(--line)]">
              <Link
                href={`/work/${p.id}`}
                data-cursor-label="Open"
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="group grid grid-cols-12 items-center gap-4 py-7 outline-none focus-visible:bg-white/60 sm:py-10"
              >
                <span className="label col-span-12 text-[var(--muted)] md:col-span-1">{p.number}</span>

                <div className="col-span-12 aspect-[16/10] overflow-hidden rounded-[20px] md:hidden">
                  <ProjectVisual id={p.id} compact />
                </div>

                <span className="work-title col-span-12 text-[clamp(2.3rem,6.2vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em] md:col-span-7">
                  {p.title}
                </span>
                <span className="col-span-10 text-[15px] leading-snug text-[var(--muted)] md:col-span-3">
                  {p.category}
                  <span className="mt-1 block text-[13px] text-[var(--night)]">{p.status}</span>
                </span>
                <span className="col-span-2 flex justify-end md:col-span-1">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--line)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45 group-hover:border-[var(--night)] group-hover:bg-[var(--night)] group-hover:text-[var(--paper)]">
                    <ArrowUpRight size={20} strokeWidth={1.7} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-20 flex flex-col items-start justify-between gap-6 sm:mt-28 sm:flex-row sm:items-center" data-fade>
          <p className="max-w-[24em] text-[clamp(1.4rem,2.4vw,2rem)] font-medium leading-[1.25] tracking-[-0.03em]">
            Have something like this in mind? I&apos;d love to hear about it.
          </p>
          <Link href="/contact" className="btn-night" data-cursor-label="Let's talk">
            Start a project <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>

      {/* cursor-trailing preview (desktop) */}
      <div ref={trailRef} className="trail hidden md:block" aria-hidden="true" style={{ visibility: "hidden" }}>
        {PROJECTS.map((p, i) => (
          <div
            key={p.id}
            className="trail-item"
            style={{ opacity: active === i ? 1 : 0, transform: active === i ? "scale(1)" : "scale(1.08)" }}
          >
            <ProjectVisual id={p.id} compact />
          </div>
        ))}
      </div>
    </SiteShell>
  );
}
