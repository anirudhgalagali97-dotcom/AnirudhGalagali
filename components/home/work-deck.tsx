"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { ProjectVisual } from "@/components/project-visual";
import { ScrollText } from "@/components/ui/text-scroll-animation";
import { DISCIPLINES, stackLine } from "@/lib/projects";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const MIDDLE = (DISCIPLINES.length - 1) / 2;

/**
 * The last word before the footer's invitation: the work itself. Every kind of work is a card in one hand,
 * dealt from a closed deck as it scrolls in; each opens its own story. On small screens the cards lie
 * in a pile that slides apart instead.
 */
export function WorkDeck() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || document.documentElement.classList.contains("reduced")) return;
    // the pictures are drawn one after another just before they are needed, not all in the same frame
    const views = [...el.querySelectorAll(".deck__view")];
    const timers: ReturnType<typeof setTimeout>[] = [];
    views.forEach((v) => v.classList.add("is-waiting"));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        views.forEach((v, i) => timers.push(setTimeout(() => v.classList.remove("is-waiting"), i * 90)));
      },
      { rootMargin: "420px 0px" },
    );
    io.observe(el);
    const mm = gsap.matchMedia(el);
    mm.add("(min-width: 900px)", () => {
      const deal = gsap.timeline({ scrollTrigger: { trigger: ".deck", start: "top 92%", end: "top 28%", scrub: 0.6 } });
      gsap.utils.toArray<HTMLElement>(".deck__card").forEach((card, i) => {
        const d = i - MIDDLE;
        deal.fromTo(
          card,
          { xPercent: d * -67.6, y: 90 + i * -5, rotate: d * 1.4 },
          { xPercent: 0, y: d * d * 11, rotate: d * 2.7, ease: "power2.out", duration: 1 },
          0,
        );
      });
    });
    mm.add("(max-width: 899px)", () => {
      const slide = gsap.timeline({ scrollTrigger: { trigger: ".deck", start: "top 90%", end: "top 25%", scrub: 0.6 } });
      gsap.utils.toArray<HTMLElement>(".deck__card").forEach((card, i) =>
        slide.fromTo(card, { y: i * -88, rotate: (i % 2 ? 1 : -1) * 3 }, { y: 0, rotate: (i % 2 ? 1 : -1) * 0.9, ease: "power2.out", duration: 1 }, 0),
      );
    });
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
      views.forEach((v) => v.classList.remove("is-waiting"));
      mm.revert();
    };
  }, []);

  return (
    <div ref={ref}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
        <h2 className="display text-[clamp(2.6rem,7vw,6.5rem)]">
          <ScrollText text="See what I’ve built" />
        </h2>
        <Link href="/work" className="btn-night mb-2">
          All projects <ArrowUpRight size={17} />
        </Link>
      </div>
      <ul className="deck">
        {DISCIPLINES.map((d, i) => (
          <li key={d.id} className="deck__card" style={{ "--d": i - MIDDLE } as CSSProperties}>
            <Link href={`/work/${d.id}`} className="deck__face" data-cursor-label="Open">
              <span className="deck__head">
                <span className="deck__kind">{d.title}</span>
                <span className="deck__stack">{stackLine(d)}</span>
              </span>
              <span className="deck__view" aria-hidden="true">
                <ProjectVisual id={d.projects[0].id} compact />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
