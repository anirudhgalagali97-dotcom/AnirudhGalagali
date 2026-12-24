"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { DISCIPLINES, stackLine } from "@/lib/projects";
import { SectionLabel, SiteShell } from "@/components/site-layout";
import { useReveals } from "@/components/motion/use-reveals";
import { ScrollText } from "@/components/ui/text-scroll-animation";
import { ProjectVisual } from "@/components/project-visual";
import { setAirTint } from "@/components/motion/atmosphere";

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
    const rTo = gsap.quickTo(trail, "rotate", { duration: 0.6, ease: "power3.out" });
    let seen = false;
    let settle: ReturnType<typeof setTimeout> | undefined;
    let lastX = 0;
    const move = (e: PointerEvent) => {
      if (!seen) {
        // first move: appear at the cursor instead of flying in from the corner
        seen = true;
        trail.dataset.seen = "true";
        lastX = e.clientX;
        xTo(e.clientX, e.clientX);
        yTo(e.clientY, e.clientY);
        return;
      }
      xTo(e.clientX);
      yTo(e.clientY);
      if (!reduced) {
        rTo(Math.max(-14, Math.min(14, (e.clientX - lastX) * 0.6)));
        clearTimeout(settle);
        settle = setTimeout(() => rTo(0), 80); // straighten up when the cursor rests
      }
      lastX = e.clientX;
    };
    addEventListener("pointermove", move, { passive: true });
    return () => {
      clearTimeout(settle);
      removeEventListener("pointermove", move);
      gsap.killTweensOf(trail);
    };
  }, []);

  // the page's light takes on the colour of the project under the cursor
  useEffect(() => {
    setAirTint(active === null ? null : DISCIPLINES[active].projects[0].accent);
    return () => setAirTint(null);
  }, [active]);

  useEffect(() => {
    const trail = trailRef.current;
    if (!trail) return;
    const show = active !== null && trail.dataset.seen === "true";
    gsap.to(trail, {
      autoAlpha: show ? 1 : 0,
      scale: show ? 1 : 0.6,
      duration: show ? 0.6 : 0.4,
      ease: show ? "expo.out" : "power2.out",
      overwrite: "auto",
    });
  }, [active]);

  return (
    <SiteShell>
      <div ref={ref} className="mx-auto w-full max-w-[1440px] px-5 pb-28 pt-32 sm:px-10 sm:pb-40 sm:pt-40">
        <SectionLabel n="02">Work</SectionLabel>

        <div className="mt-8 grid items-end gap-8 lg:grid-cols-12">
          <h1 className="display text-[clamp(3.4rem,12vw,11.5rem)] lg:col-span-8">
            <ScrollText
              text="Selected work"
              onLoad
              tail={
                <sup className="ml-2 align-super text-[0.22em] font-medium tracking-[-0.02em] text-[var(--blue)]">({String(DISCIPLINES.length).padStart(2, "0")})</sup>
              }
            />
          </h1>
          <p className="max-w-[30em] text-[17px] leading-[1.65] text-[var(--muted)] lg:col-span-4 lg:pb-4" data-fade="0.2">
            Real projects across mobile apps, WhatsApp &amp; CRM automation, lab testing software, modern 3D web engineering
            and AI / RAG systems — focused on the problem solved and what was built.
          </p>
        </div>

        <div className="mt-16 flex items-center justify-between sm:mt-24">
          <span className="label text-[var(--muted)]">Discipline</span>
          <span className="label hidden text-[var(--muted)] md:block">Tech stack</span>
        </div>
        <div className="hairline mt-4 !bg-[var(--night)]" data-rule />

        <ul className="work-list" data-air="wind" onPointerLeave={() => setActive(null)} data-stagger>
          {DISCIPLINES.map((d, i) => (
            <li key={d.id} className="work-row border-b border-[var(--line)]">
              <Link
                href={`/work/${d.id}`}
                data-cursor-label="Open"
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="group grid grid-cols-12 items-center gap-4 py-7 outline-none focus-visible:bg-white/60 sm:py-10"
              >
                <span className="label col-span-12 text-[var(--muted)] md:col-span-1">0{i + 1}</span>

                <div className="col-span-12 aspect-[16/10] overflow-hidden rounded-[20px] md:hidden">
                  <ProjectVisual id={d.cover ?? d.projects[0].id} compact />
                </div>

                <span className="work-title col-span-12 text-[clamp(2.1rem,5.2vw,4.9rem)] font-semibold leading-[0.95] tracking-[-0.05em] md:col-span-7">
                  {d.title}
                </span>
                <span className="col-span-10 text-[15px] leading-[1.5] text-[var(--muted)] md:col-span-3">
                  {stackLine(d)}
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
      </div>

      {/* cursor-trailing preview (desktop) */}
      <div ref={trailRef} className="trail hidden md:block" aria-hidden="true" style={{ visibility: "hidden" }}>
        {DISCIPLINES.map((d, i) => (
          <div
            key={d.id}
            className="trail-item"
            data-active={active === i}
          >
            <ProjectVisual id={d.cover ?? d.projects[0].id} compact />
          </div>
        ))}
      </div>
    </SiteShell>
  );
}
