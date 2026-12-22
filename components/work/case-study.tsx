"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/lib/projects";
import { SectionLabel, SiteShell } from "@/components/site-layout";
import { useReveals } from "@/components/motion/use-reveals";
import { ProjectVisual } from "@/components/project-visual";

export default function CaseStudy({ index }: { index: number }) {
  const p = PROJECTS[index];
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const ref = useRef<HTMLDivElement>(null);
  useReveals(ref, [index]);

  const meta = [
    ["Role", p.role],
    ["Discipline", p.category],
    ["Status", p.status],
    ["Stack", p.tech.slice(0, 3).join(", ")],
  ];

  return (
    <SiteShell>
      <article ref={ref} key={p.id}>
        {/* ---------------------------------------------------------------- intro */}
        <header className="mx-auto max-w-[1440px] px-5 pt-32 sm:px-10 sm:pt-40">
          <div className="flex items-center justify-between" data-fade>
            <Link href="/work" className="label group inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--night)]">
              <ArrowLeft size={14} className="transition-transform duration-500 group-hover:-translate-x-1" />
              All work
            </Link>
            <span className="label text-[var(--muted)]">
              Case study <span className="text-[var(--night)]">{p.number}</span> / 0{PROJECTS.length}
            </span>
          </div>

          <h1 className="display mt-12 text-[clamp(3.2rem,11vw,10.5rem)] sm:mt-16" data-split>
            {p.title}
          </h1>
          <p
            className="mt-6 max-w-[22em] text-[clamp(1.35rem,2.6vw,2.2rem)] font-medium leading-[1.2] tracking-[-0.03em] text-[var(--muted)]"
            data-fade="0.25"
          >
            {p.tagline}
          </p>

          <dl className="mt-14 grid grid-cols-2 border-t border-[var(--night)] md:grid-cols-4" data-stagger>
            {meta.map(([k, v]) => (
              <div key={k} className="border-b border-[var(--line)] py-5 pr-4 md:border-b-0">
                <dt className="label text-[var(--muted)]">{k}</dt>
                <dd className="mt-2 text-[15px] font-medium leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
        </header>

        {/* ---------------------------------------------------------------- hero visual */}
        <div className="mx-auto mt-10 max-w-[1440px] px-3 sm:mt-14 sm:px-6">
          <div
            data-clip
            className="relative aspect-[16/10] w-full overflow-hidden rounded-[28px] border border-[var(--line)] shadow-[0_40px_90px_-40px_rgba(11,27,51,0.35)] sm:aspect-[16/9]"
          >
            <ProjectVisual id={p.id} />
          </div>
        </div>

        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          {/* ---------------------------------------------------------------- overview */}
          <section className="mt-24 grid gap-8 sm:mt-36 lg:grid-cols-12">
            <SectionLabel n="A" className="lg:col-span-3 lg:pt-3">
              Overview
            </SectionLabel>
            <p
              className="text-[clamp(1.55rem,3vw,2.75rem)] font-medium leading-[1.24] tracking-[-0.032em] lg:col-span-9"
              data-split
            >
              {p.summary}
            </p>
          </section>

          {/* ---------------------------------------------------------------- metrics */}
          <section className="mt-20 grid border-y border-[var(--line)] sm:mt-28 md:grid-cols-3" data-stagger>
            {p.metrics.map((m, i) => (
              <div
                key={m.label}
                className={`py-10 md:px-8 md:py-14 ${i > 0 ? "border-t border-[var(--line)] md:border-l md:border-t-0" : "md:pl-0"}`}
              >
                <p
                  className="text-[clamp(3rem,6vw,5.5rem)] font-semibold leading-none tracking-[-0.06em]"
                  {...(/^\d/.test(m.value) ? { "data-count": "" } : {})}
                >
                  {m.value}
                </p>
                <p className="mt-4 text-[17px] font-semibold tracking-[-0.01em]">{m.label}</p>
                <p className="mt-1 text-[14px] text-[var(--muted)]">{m.hint}</p>
              </div>
            ))}
          </section>

          {/* ---------------------------------------------------------------- challenge / approach / contribution */}
          <section className="mt-24 grid gap-12 sm:mt-36 md:grid-cols-3 md:gap-12">
            {[
              ["B", "Problem solved", p.challenge],
              ["C", "What I built", p.solution],
              ["D", "My contribution", p.contribution],
            ].map(([n, t, body]) => (
              <div key={t} data-fade>
                <SectionLabel n={n}>{t}</SectionLabel>
                <div className="hairline mt-4" />
                <p className="mt-6 text-[17px] leading-[1.7] text-[var(--night)]/80">{body}</p>
              </div>
            ))}
          </section>

          {/* ---------------------------------------------------------------- highlights */}
          <section className="mt-24 sm:mt-36">
            <div className="grid gap-8 lg:grid-cols-12">
              <SectionLabel n="E" className="lg:col-span-3 lg:pt-3">
                What it does
              </SectionLabel>
              <ol className="border-t border-[var(--night)] lg:col-span-9">
                {p.highlights.map((h, i) => (
                  <li key={h} className="flex gap-6 border-b border-[var(--line)] py-6 sm:gap-10" data-fade>
                    <span className="label pt-2 text-[var(--blue)]">0{i + 1}</span>
                    <span className="text-[clamp(1.2rem,2vw,1.6rem)] font-medium leading-[1.3] tracking-[-0.02em]">{h}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ---------------------------------------------------------------- architecture */}
          <section className="mt-24 sm:mt-36">
            <div className="grid gap-8 lg:grid-cols-12">
              <SectionLabel n="F" className="lg:col-span-3 lg:pt-3">
                How it&apos;s built
              </SectionLabel>
              <div className="lg:col-span-9">
                <div className="grid gap-3" data-stagger>
                  {p.architecture.map((a, i) => {
                    const [layer, ...rest] = a.split(":");
                    return (
                      <div
                        key={a}
                        className="grid gap-2 rounded-[20px] border border-[var(--line)] bg-white/50 p-6 sm:grid-cols-[180px_1fr] sm:gap-8"
                        style={{ marginLeft: `${i * 2}%` }}
                      >
                        <span className="label pt-1 text-[var(--night)]">{layer.trim()}</span>
                        <span className="text-[16px] leading-[1.6] text-[var(--muted)]">{rest.join(":").trim()}</span>
                      </div>
                    );
                  })}
                </div>
                <ul className="mt-10 flex flex-wrap gap-2" data-fade>
                  {p.tech.map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* ---------------------------------------------------------------- next project */}
        <div className="mx-auto mb-24 mt-28 max-w-[1440px] px-5 sm:mb-32 sm:mt-44 sm:px-10">
          <Link
            href={`/work/${next.id}`}
            data-cursor-label="Next"
            className="fill-link group block overflow-hidden rounded-[28px] border border-[var(--line)] p-7 sm:p-12"
          >
            <div className="flex items-center justify-between">
              <span className="label opacity-60">Next project · {next.number}</span>
              <span className="label opacity-60">{next.category}</span>
            </div>
            <div className="mt-16 flex items-end justify-between gap-6 sm:mt-24">
              <span className="text-[clamp(2.6rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
                {next.title}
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
