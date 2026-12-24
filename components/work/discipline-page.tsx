"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowUpRight, Plus } from "lucide-react";
import { DISCIPLINES, PROJECT_SLOTS, stackLine, type ProjectData } from "@/lib/projects";
import { SiteShell } from "@/components/site-layout";
import { useExperience } from "@/components/experience/experience";
import { whenPageReady } from "@/components/experience/lifecycle";
import { useReveals } from "@/components/motion/use-reveals";
import { ScrollText } from "@/components/ui/text-scroll-animation";
import { ProjectVisual } from "@/components/project-visual";
import { ProjectDetails } from "@/components/work/project-details";
import { TemplateStack } from "@/components/templates/template-stack";
import { TEMPLATES } from "@/lib/templates";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const GAP = 84; // room for the nav above an opened project
const two = (n: number) => String(n).padStart(2, "0");
const covers = (el: Element | null) => [...(el?.querySelectorAll<HTMLImageElement>(".proj__panel .shot-cover img") ?? [])];
const still = () => document.documentElement.classList.contains("reduced");

/** One kind of work: its projects as closed rows. Each opens in place to show the full story. */
export default function DisciplinePage({ index }: { index: number }) {
  const d = DISCIPLINES[index];
  const next = DISCIPLINES[(index + 1) % DISCIPLINES.length];
  const rows = d.projects.length + (d.templates ? 1 : 0);
  const blanks = Math.max(0, PROJECT_SLOTS - rows);

  const { lenis } = useExperience();
  const ref = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const busy = useRef(false);
  // `shown` is laid out on the page; `active` is what the row says about itself, and flips first when closing
  const [shown, setShown] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  useReveals(ref);

  const gone = useRef(false);
  useEffect(() => {
    const el = list.current;
    gone.current = false;
    return () => {
      gone.current = true;
      gsap.killTweensOf(el ? [...el.querySelectorAll(".proj__panel")] : []);
    };
  }, []);

  // the big pictures are fetched while the visitor reads the rows, so opening one never waits for the network
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = whenPageReady(() => {
      timer = setTimeout(() => covers(list.current).forEach((img) => (img.loading = "eager")), 1200);
    });
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, []);

  const parts = (id: string) => {
    const row = list.current!.querySelector<HTMLElement>(`[data-project="${id}"]`)!;
    return { head: row.querySelector<HTMLElement>(".proj__head")!, panel: row.querySelector<HTMLElement>(".proj__panel")! };
  };

  const jump = useCallback(
    (y: number) => {
      lenis?.resize();
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    },
    [lenis],
  );

  const settle = () => {
    busy.current = false;
    lenis?.resize();
    ScrollTrigger.refresh();
  };

  const open = (id: string) => {
    const { head, panel } = parts(id);
    const before = head.getBoundingClientRect().top;
    // the row it replaces takes its picture back at once, so nothing above is still growing while this one opens
    const other = active ? parts(active).head.querySelector<HTMLElement>(".proj__view") : null;
    if (other) other.style.transition = "none";
    flushSync(() => {
      setShown(id);
      setActive(id);
    });
    // a project that was open above has just folded away: keep this row under the pointer
    const shift = head.getBoundingClientRect().top - before;
    if (Math.abs(shift) > 1) jump(window.scrollY + shift);
    if (other) requestAnimationFrame(() => (other.style.transition = ""));
    if (still()) return settle();
    // only the part that fits the screen has to unroll; the rest is already in place below it
    busy.current = true;
    const full = Math.min(panel.scrollHeight, innerHeight * 1.15);
    gsap.set(panel, { height: 0 });
    const unroll = () => {
      if (gone.current) return;
      gsap.to(panel, { height: full, duration: 1.05, ease: "expo.inOut", clearProps: "height", onComplete: settle });
    };
    // the picture is decoded before it moves, but never holds the row back for long
    const ready = covers(panel).map((img) => {
      img.loading = "eager";
      return img.decode().catch(() => {});
    });
    Promise.race([Promise.all(ready), new Promise((r) => setTimeout(r, 260))]).then(unroll);
    const y = head.getBoundingClientRect().top + window.scrollY - GAP;
    lenis?.scrollTo(y, { duration: 1.2 });
  };

  const close = (id: string) => {
    const { head, panel } = parts(id);
    const done = () => {
      flushSync(() => setShown(null));
      gsap.set(panel, { clearProps: "height,opacity" });
      settle();
    };
    const away = head.getBoundingClientRect().bottom < 0; // closed from the end of the story
    setActive(null);
    if (still()) {
      done();
      if (away) jump(head.getBoundingClientRect().top + window.scrollY - GAP);
      return;
    }
    busy.current = true;
    const fold = () => {
      gsap.set(panel, { height: Math.min(panel.offsetHeight, innerHeight * 1.15) });
      if (away) jump(head.getBoundingClientRect().top + window.scrollY - GAP);
      gsap.to(panel, { height: 0, duration: 0.85, ease: "expo.inOut", onComplete: done });
    };
    if (away) gsap.to(panel, { opacity: 0, duration: 0.28, ease: "power2.out", onComplete: fold });
    else {
      gsap.to(panel, { opacity: 0, duration: 0.6, ease: "power2.inOut" });
      fold();
    }
  };

  const toggle = (id: string) => {
    if (busy.current) return;
    if (active === id) close(id);
    else open(id);
  };

  return (
    <SiteShell tint={d.projects[0].accent}>
      <article>
        <div ref={ref} className="mx-auto w-full max-w-[1440px] px-5 pt-32 sm:px-10 sm:pt-40">
          <header>
            <div className="flex items-center justify-between" data-fade>
              <Link href="/work" className="label group inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--night)]">
                <ArrowLeft size={14} className="transition-transform duration-500 group-hover:-translate-x-1" />
                All work
              </Link>
              <span className="label text-[var(--muted)]">
                <span className="text-[var(--night)]">{two(index + 1)}</span> / {two(DISCIPLINES.length)}
              </span>
            </div>
            <h1 className="display mt-12 text-[clamp(2.5rem,12.6vw,3.2rem)] sm:mt-16 sm:text-[clamp(3.2rem,9.4vw,9rem)]">
              <ScrollText text={d.title} onLoad />
            </h1>
            <p className="mt-6 text-[clamp(1.1rem,1.7vw,1.45rem)] font-medium leading-[1.4] tracking-[-0.02em] text-[var(--muted)]" data-fade="0.25">
              {stackLine(d)}
            </p>
          </header>

          <ul ref={list} className="mt-16 border-t border-[var(--night)] sm:mt-24">
            {d.projects.map((p, i) => (
              <Project key={p.id} p={p} number={two(i + 1)} shown={shown === p.id} active={active === p.id} onToggle={() => toggle(p.id)} />
            ))}
            {d.templates && <TemplatesRow number={two(rows)} />}
            {Array.from({ length: blanks }, (_, i) => (
              <li key={i} className="proj-blank" data-fade>
                <span className="label">{two(rows + i + 1)}</span>
                <span className="proj-blank__name">Next project</span>
              </li>
            ))}
          </ul>
        </div>

        {/* ---------------------------------------------------------------- the next kind of work */}
        <div data-air="dusk" className="mx-auto mb-24 mt-28 max-w-[1440px] px-5 sm:mb-32 sm:mt-44 sm:px-10">
          <Link
            href={`/work/${next.id}`}
            data-cursor-label="Next"
            className="fill-link glow group block overflow-hidden rounded-[28px] border border-[var(--line)] p-7 sm:p-12"
          >
            <span className="label opacity-60">Next · {two(((index + 1) % DISCIPLINES.length) + 1)}</span>
            <div className="mt-16 flex items-end justify-between gap-6 sm:mt-24">
              <span className="text-[clamp(2.4rem,7vw,6.6rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
                <ScrollText text={next.title} />
              </span>
              <span className="fill-arrow inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-current sm:h-20 sm:w-20">
                <ArrowUpRight size={30} strokeWidth={1.5} />
              </span>
            </div>
          </Link>
        </div>
      </article>
    </SiteShell>
  );
}

/** Looks like a project, but leads to the gallery instead of opening in place. */
function TemplatesRow({ number }: { number: string }) {
  return (
    <li className="proj">
      <div className="proj__head" data-cursor-label="Explore" data-fade>
        <span className="label proj__number">{number}</span>
        <div className="proj__text">
          <h2>
            <Link href="/templates" className="proj__name" data-cursor="label">
              <span>
                Web templates
                <sup className="ml-[0.12em] align-super text-[0.36em] font-medium tracking-[-0.02em] text-[var(--blue)]">({TEMPLATES.length})</sup>
              </span>
            </Link>
          </h2>
          <p className="proj__line">Ready-made designs for cafés, studios, shops and apps, each with its own loading screen</p>
          <dl className="proj__facts">
            <div>
              <dt className="label">Role</dt>
              <dd>Web Designer &amp; Frontend Engineer</dd>
            </div>
            <div>
              <dt className="label">Status</dt>
              <dd>Loading screen + Home screen</dd>
            </div>
            <div className="is-wide">
              <dt className="label">How they were built</dt>
              <dd>HTML, CSS, GSAP, Three.js, Canvas, SVG</dd>
            </div>
          </dl>
        </div>
        <div className="proj__view" aria-hidden="true">
          <div>
            <div className="proj__picture">
              <TemplateStack />
            </div>
          </div>
        </div>
        <span className="proj__plus" aria-hidden="true">
          <ArrowUpRight size={22} strokeWidth={1.6} />
        </span>
      </div>
    </li>
  );
}

type RowProps = { p: ProjectData; number: string; shown: boolean; active: boolean; onToggle: () => void };

function Project({ p, number, shown, active, onToggle }: RowProps) {
  return (
    <li className="proj" data-project={p.id} data-open={active}>
      <div className="proj__head" data-cursor-label={active ? "Close" : "Open"} data-fade>
        <span className="label proj__number">{number}</span>
        <div className="proj__text">
          <h2>
            {/* the button stretches over the whole row */}
            <button type="button" className="proj__name" data-cursor="label" aria-expanded={active} aria-controls={`project-${p.id}`} onClick={onToggle}>
              <span>{p.title}</span>
            </button>
          </h2>
          <p className="proj__line">{p.tagline}</p>
          <dl className="proj__facts">
            <div>
              <dt className="label">Role</dt>
              <dd>{p.role}</dd>
            </div>
            <div>
              <dt className="label">Status</dt>
              <dd>{p.status}</dd>
            </div>
            <div className="is-wide">
              <dt className="label">How it was built</dt>
              <dd>{p.tech.join(", ")}</dd>
            </div>
          </dl>
        </div>
        <div className="proj__view" aria-hidden="true">
          <div>
            <div className="proj__picture">
              <ProjectVisual id={p.id} compact />
            </div>
          </div>
        </div>
        <span className="proj__plus" aria-hidden="true">
          <Plus size={22} strokeWidth={1.6} />
        </span>
      </div>
      <div id={`project-${p.id}`} className="proj__panel" data-shown={shown}>
        {/* a fresh copy each time it opens, so its entrances are measured while it is on the page */}
        <ProjectDetails key={shown ? "open" : "closed"} p={p} open={shown} onClose={onToggle} />
      </div>
    </li>
  );
}
