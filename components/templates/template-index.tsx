"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { whenPageReady } from "@/components/experience/lifecycle";
import { Atmosphere, setAirTint } from "@/components/motion/atmosphere";
import { useReveals } from "@/components/motion/use-reveals";
import { Drift } from "@/components/templates/drift";
import { ScrollText } from "@/components/ui/text-scroll-animation";
import { TEMPLATES, templateShot, type Template } from "@/lib/templates";
import "./templates.css";

/** Relative widths. The designs that read well from afar float larger; everything else is 1. */
const SIZE: Record<string, number> = {
  fridzo: 1.25, twofold: 1.3, "nimma-techbro": 1.25, "aarna-labs": 1.3, "stadium-3d": 1.2, "nimma-sunset": 1.25, "split-flap": 1.15,
  crickboys: 0.8, preserva: 0.85, "links-library": 0.85, forge: 0.85, radar: 0.85, "studio-pro": 0.9,
};

export default function TemplateIndex() {
  const stage = useRef<HTMLElement>(null);
  const title = useRef<HTMLElement>(null);
  const drift = useRef<Drift | null>(null);
  const [open, setOpen] = useState(-1);
  const shown = TEMPLATES[open];
  useReveals(stage);

  useEffect(() => {
    const stop = whenPageReady(() => {
      if (!stage.current || !title.current) return;
      drift.current = new Drift(
        stage.current,
        title.current,
        Array.from(stage.current.querySelectorAll<HTMLElement>(".drift__card")),
        TEMPLATES.map((t) => SIZE[t.slug] ?? 1),
        document.documentElement.classList.contains("reduced"),
        setOpen,
      );
    });
    return () => {
      stop();
      drift.current?.destroy();
      drift.current = null;
    };
  }, []);

  useEffect(() => {
    setAirTint(shown?.tint ?? null);
    return () => setAirTint(null);
  }, [shown]);

  return (
    <main ref={stage} className="drift paper has-air" data-air="wind">
      <Atmosphere />
      <header ref={title} className="drift__title">
        <h1 className="display">
          <ScrollText
            text="Web templates"
            onLoad
            tail={<sup className="ml-[0.1em] align-super text-[0.26em] font-medium tracking-[-0.02em] text-[var(--blue)]">({TEMPLATES.length})</sup>}
          />
        </h1>
        <p data-fade="0.2">Designs and prototypes I&rsquo;ve built so far. Pick one to see how it&rsquo;s made, or give it a throw.</p>
      </header>

      <ul>
        {TEMPLATES.map((t, i) => (
          <li key={t.slug} className="drift__card" data-open={i === open}>
            <button
              type="button"
              data-slug={t.slug}
              data-cursor="quiet"
              aria-label={`${t.title}. ${t.line}. Built with ${t.stack.join(", ")}. Made for ${t.bestFor}.`}
            >
              <Image src={templateShot(t.slug, 1)} alt="" width={1440} height={900} loading="eager" draggable={false} sizes="560px" />
            </button>
          </li>
        ))}
      </ul>

      {shown && <Note key={shown.slug} template={shown} drift={drift} />}
    </main>
  );
}

/** The small pop-up. Its place is worked out by `Drift`, which also keeps the other cards clear of it. */
function Note({ template: t, drift }: { template: Template; drift: React.RefObject<Drift | null> }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const d = drift.current;
    d?.setNote(ref.current);
    return () => d?.setNote(null);
  }, [drift]);

  // the button's own label already says all of this to screen readers
  return (
    <div ref={ref} className="drift__note" aria-hidden>
      <div>
        <p className="text-[19px] font-semibold leading-tight tracking-[-0.03em]">{t.title}</p>
        <p className="mt-1.5 text-[14px] leading-snug text-[var(--muted)]">{t.line}</p>
        <p className="mt-4 text-[13px] font-medium text-[var(--muted)]">Built with</p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5">
          {t.stack.map((s) => (
            <li key={s} className="rounded-full bg-[rgba(8,107,217,0.1)] px-2.5 py-1 text-[13px] font-medium leading-none text-[#0758b3]">
              {s}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[13px] font-medium text-[var(--muted)]">Made for</p>
        <p className="mt-0.5 text-[14px] leading-snug">{t.bestFor}</p>
      </div>
    </div>
  );
}
