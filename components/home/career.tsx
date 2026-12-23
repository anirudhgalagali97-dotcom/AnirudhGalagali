"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { IstClock } from "@/components/site-layout";
import { CAREER, CAREER_MONTHS, CAREER_YEARS } from "@/lib/career";

const pct = (months: number) => `${(months / CAREER_MONTHS) * 100}%`;

/**
 * Lays letters over a heading exactly where the browser set them, once hairline and once in full weight,
 * so a line can gain weight by fading from one to the other: nothing moves and no glyph is redrawn.
 * `done` takes them away and shows the real text.
 */
function letters(el: HTMLElement) {
  const box = el.getBoundingClientRect();
  const node = el.firstChild as Text;
  const range = document.createRange();
  const make = (ch: string, r: DOMRect, weight: number) => {
    const s = document.createElement("span");
    s.textContent = ch;
    s.setAttribute("aria-hidden", "true");
    s.className = "career-letter";
    Object.assign(s.style, {
      left: `${r.left - box.left}px`,
      top: `${r.top - box.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
      lineHeight: `${r.height}px`,
      fontWeight: String(weight),
      opacity: "0",
    });
    return s;
  };
  const thin: HTMLElement[] = [];
  const full: HTMLElement[] = [];
  [...node.data].forEach((ch, i) => {
    if (ch === " ") return;
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const r = range.getBoundingClientRect();
    thin.push(make(ch, r, 150));
    full.push(make(ch, r, 620));
  });
  el.append(...thin, ...full);
  el.classList.add("is-setting");
  return {
    thin,
    full,
    done: () => {
      [...thin, ...full].forEach((c) => c.remove());
      el.classList.remove("is-setting");
    },
  };
}

/**
 * My history on one still page. The rule above each entry is the same five years, 2022 to now, with
 * the time spent there lit, so the rules together read as a timeline.
 * It is set once, in the order it happened: the time is drawn, and the words gain weight along with it.
 */
export function Career() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || document.documentElement.classList.contains("reduced")) return;
    const entries = [...root.querySelectorAll<HTMLElement>(".career-entry")].reverse(); // oldest first
    const undo: (() => void)[] = [];
    const ctx = gsap.context(() => {
      gsap.set(".career-years span", { opacity: 0 });
      gsap.set(".career-time", { scaleX: 0 });
      gsap.set(".career-now", { scale: 0 });
      gsap.set(".career-rule", { scaleX: 0 });
      gsap.set(".career-entry h3, .career-line", { opacity: 0 });
    }, root);

    /** Sets one entry: its time is drawn while the title gains weight and the lines rise. */
    const set = (tl: gsap.core.Timeline, entry: HTMLElement, at: number) => {
      const h = entry.querySelector("h3")!;
      const time = entry.querySelector(".career-time");
      if (time) tl.to(time, { scaleX: 1, duration: 0.95, ease: "power3.inOut" }, at);
      tl.add(() => {
        const l = letters(h);
        undo.push(l.done);
        gsap.set(h, { opacity: 1 });
        ctx.add(() => {
          const stagger = { amount: 0.42 };
          gsap
            .timeline({ onComplete: l.done })
            .to(l.thin, { opacity: 1, duration: 0.3, ease: "sine.out", stagger }, 0)
            .to(l.full, { opacity: 1, duration: 0.5, ease: "sine.inOut", stagger }, 0.24)
            .to(l.thin, { opacity: 0, duration: 0.3, ease: "sine.in", stagger }, 0.5);
        });
      }, at + 0.06);
      tl.fromTo(
        entry.querySelectorAll(".career-line"),
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.07, clearProps: "transform" },
        at + 0.26,
      );
      if (entry.querySelector(".career-now")) tl.to(".career-now", { scale: 1, duration: 0.6, ease: "back.out(3)" }, at + 0.82);
    };

    const seen = new Set<Element>();
    // beside the text it is all in view: one take, in the order it happened. In a single column it is
    // taller than the screen, so each entry waits until it is reached.
    const together = matchMedia("(min-width: 1024px)").matches;
    const io = new IntersectionObserver(
      (hits) =>
        hits.forEach((e) => {
          if (!e.isIntersecting || seen.has(e.target)) return;
          seen.add(e.target);
          io.unobserve(e.target);
          document.fonts.ready.then(() =>
            ctx.add(() => {
              const tl = gsap.timeline();
              if (e.target === root) {
                tl.to(together ? ".career-rule" : ".career-entry:first-child .career-rule", { scaleX: 1, duration: 1, ease: "expo.inOut", stagger: 0.04 }, 0);
                tl.to(".career-years span", { opacity: 1, duration: 0.5, ease: "sine.out", stagger: 0.07 }, 0.15);
                if (together) entries.forEach((entry, i) => set(tl, entry, 0.25 + i * 0.34));
              } else {
                tl.to(e.target.querySelector(".career-rule"), { scaleX: 1, duration: 0.9, ease: "expo.inOut" }, 0);
                set(tl, e.target as HTMLElement, 0.1);
              }
            }),
          );
        }),
      { rootMargin: together ? "0px 0px -30% 0px" : "0px 0px -14% 0px" },
    );
    io.observe(root);
    if (!together) entries.forEach((entry) => io.observe(entry));
    return () => {
      io.disconnect();
      ctx.revert();
      undo.forEach((f) => f());
    };
  }, []);

  return (
    <section ref={ref} className="career" aria-label="My history">
      <header className="career-head">
        <span className="career-face">
          <Image src="/anirudh-portrait.webp" alt="Portrait of Anirudh Galagali" width={896} height={839} sizes="96px" />
        </span>
        <div>
          <p className="career-name">Anirudh Galagali</p>
          <p className="career-open">
            <span className="live-dot" aria-hidden="true" />
            Open to new projects
          </p>
        </div>
        <p className="label career-clock">
          BLR <IstClock />
        </p>
      </header>

      <div className="career-years label" aria-hidden="true">
        {CAREER_YEARS.map((y, i) => (
          <span key={y} style={{ left: pct(i * 12) }}>
            {y}
          </span>
        ))}
      </div>

      <ol className="career-list">
        {CAREER.map((e) => (
          <li key={e.title} className="career-entry">
            <span className="career-track" aria-hidden="true">
              <span className="career-rule" />
              {e.from !== undefined && e.to !== undefined && (
                <span className="career-time" style={{ left: pct(e.from), width: pct(e.to - e.from) }} />
              )}
              {e.to === CAREER_MONTHS && <span className="career-now" />}
            </span>
            <h3>{e.title}</h3>
            <p className="career-line career-where">
              <span>{e.place}</span>
              {e.dates && <time>{e.dates}</time>}
            </p>
            <p className="career-line career-text">{e.text}</p>
            {e.names && (
              <ul className="career-line career-names">
                {e.names.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
