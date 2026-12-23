"use client";

import { useRef } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import type { ProjectData } from "@/lib/projects";
import { SectionLabel } from "@/components/site-layout";
import { useReveals } from "@/components/motion/use-reveals";
import { ScrollItems } from "@/components/ui/text-scroll-animation";
import { ProjectVisual } from "@/components/project-visual";
import { WorkflowLive, WorkflowNodes } from "@/components/work/workflow-live";
import { ReadingLive, ReadingNotes } from "@/components/work/reading-run";
import { ProjectGallery } from "@/components/project-shots";

/** Everything about one project, from the big picture to how it is built. Shown when its row is opened. */
export function ProjectDetails({ p, open, onClose }: { p: ProjectData; open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const closed = useRef<HTMLDivElement>(null); // never attached: nothing to reveal while the row is shut
  useReveals(open ? ref : closed, [open]);

  // these two run the real thing instead of showing a picture
  const Live = p.id === "cattleco" ? WorkflowLive : p.id === "starscope" ? ReadingLive : null;
  const Notes = p.id === "cattleco" ? WorkflowNodes : p.id === "starscope" ? ReadingNotes : null;

  return (
    <div ref={ref} className="pb-16 sm:pb-24">
      {/* ---------------------------------------------------------------- hero visual */}
      <div className="pt-2 sm:-mx-4">
        <div
          data-clip
          className={`relative w-full overflow-hidden rounded-[28px] border border-[var(--line)] shadow-[0_40px_90px_-40px_rgba(11,27,51,0.35)] ${Live ? "" : "aspect-[16/10] sm:aspect-[16/9]"}`}
        >
          {Live ? <Live /> : <ProjectVisual id={p.id} />}
        </div>
      </div>

      <div>
        {/* ---------------------------------------------------------------- overview */}
        <section className="mt-24 grid gap-8 sm:mt-36 lg:grid-cols-12" data-air="calm">
          <SectionLabel n="A" className="lg:col-span-3 lg:pt-3">
            Overview
          </SectionLabel>
          <p
            className="text-[clamp(1.55rem,3vw,2.75rem)] font-medium leading-[1.24] tracking-[-0.032em] lg:col-span-9"
            data-split
          >
            {p.summary}
          </p>
          {p.link && (
            <div className="lg:col-span-9 lg:col-start-4" data-fade>
              <a href={p.link.href} target="_blank" rel="noopener noreferrer" className="btn-night" data-cursor-label="Visit">
                {p.link.label} <ArrowUpRight size={17} />
              </a>
            </div>
          )}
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

        {/* ---------------------------------------------------------------- real captures */}
        {p.gallery && (
          <section className="mt-24 sm:mt-36" aria-label="Screens">
            <ProjectGallery groups={p.gallery} />
          </section>
        )}

        {Notes && (
          <section className="mt-24 sm:mt-36" aria-label="How it works">
            <Notes />
          </section>
        )}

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
                  <span className="label pt-2 text-[#0757b5]">0{i + 1}</span>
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
              How it’s built
            </SectionLabel>
            <div className="lg:col-span-9">
              <div className="grid gap-3" data-stagger>
                {p.architecture.map((a, i) => {
                  const [layer, ...rest] = a.split(":");
                  return (
                    <div
                      key={a}
                      className="glow grid gap-2 rounded-[20px] border border-[var(--line)] bg-white/50 p-6 sm:grid-cols-[180px_1fr] sm:gap-8"
                      style={{ marginLeft: `${i * 2}%` }}
                    >
                      <span className="label pt-1 text-[var(--night)]">{layer.trim()}</span>
                      <span className="text-[16px] leading-[1.6] text-[var(--muted)]">{rest.join(":").trim()}</span>
                    </div>
                  );
                })}
              </div>
              <ScrollItems
                variant="rise"
                spread={3.4}
                to={0.68}
                className="mt-10 flex flex-wrap gap-2"
                items={p.tech.map((t) => ({ key: t, node: <span className="chip">{t}</span> }))}
              />
            </div>
          </div>
        </section>
      </div>

      <div className="mt-20 flex justify-center sm:mt-28" data-fade>
        <button type="button" className="btn-night" onClick={onClose}>
          Close {p.title} <ArrowUp size={17} />
        </button>
      </div>
    </div>
  );
}
