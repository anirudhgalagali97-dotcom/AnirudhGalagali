"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { whenPageReady } from "@/components/experience/lifecycle";
import { Atmosphere, setAirTint } from "@/components/motion/atmosphere";
import { useReveals } from "@/components/motion/use-reveals";
import { Reel } from "@/components/templates/reel";
import { ScrollText } from "@/components/ui/text-scroll-animation";
import { TEMPLATES, templateShot } from "@/lib/templates";
import "./templates.css";

const two = (n: number) => String(n).padStart(2, "0");

export default function TemplateIndex() {
  const page = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reel = useRef<Reel | null>(null);
  const [at, setAt] = useState(0);
  const t = TEMPLATES[at];
  useReveals(page);

  useEffect(() => {
    const stop = whenPageReady(() => {
      if (stage.current) reel.current = new Reel(stage.current, document.documentElement.classList.contains("reduced"), setAt);
    });
    return () => {
      stop();
      reel.current?.destroy();
      reel.current = null;
    };
  }, []);

  useEffect(() => {
    setAirTint(t.tint);
    return () => setAirTint(null);
  }, [t]);

  return (
    <main ref={page} className="templates paper has-air" data-air="calm">
      <Atmosphere />
      <header className="templates__title">
        <div>
          <Link href="/work/website-development" className="templates__back label group" data-cursor="quiet">
            <ArrowLeft size={14} className="transition-transform duration-500 group-hover:-translate-x-1" />
            Website Development
          </Link>
          <h1 className="display">
            <ScrollText text="Web templates" onLoad />
          </h1>
        </div>
      </header>

      {/* filled and moved by `Reel` */}
      <div ref={stage} className="reel" role="group" tabIndex={0} aria-label="Templates. Use the arrow keys to go through them." data-cursor="quiet" />

      <div className="caption">
        <div className="caption__text" aria-live="polite">
          <div key={t.slug}>
            <h2>{t.title}</h2>
            <p>{t.line}</p>
            <p className="caption__more">
              Made for {/^[A-Z]{2}/.test(t.bestFor) ? t.bestFor : t.bestFor.charAt(0).toLowerCase() + t.bestFor.slice(1)}
            </p>
          </div>
        </div>
        <div className="caption__move">
          <button type="button" aria-label="Previous template" data-cursor="quiet" onClick={() => reel.current?.step(-1)}>
            <ArrowLeft size={20} strokeWidth={1.6} />
          </button>
          <span className="label">
            <b>{two(at + 1)}</b> / {TEMPLATES.length}
          </span>
          <button type="button" aria-label="Next template" data-cursor="quiet" onClick={() => reel.current?.step(1)}>
            <ArrowRight size={20} strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <Ruler at={at} onPick={(n) => reel.current?.goTo(n)} />
    </main>
  );
}

/** One mark per design. Moving along it shows what's there; letting go or clicking goes to it. */
function Ruler({ at, onPick }: { at: number; onPick: (n: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(-1);
  const find = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return Math.max(0, Math.min(TEMPLATES.length - 1, Math.floor(((e.clientX - r.left) / r.width) * TEMPLATES.length)));
  };
  return (
    // the arrows do the same job for keyboards and screen readers
    <div
      ref={ref}
      className="ruler"
      aria-hidden="true"
      data-cursor="quiet"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setOver(find(e));
      }}
      onPointerMove={(e) => setOver(find(e))}
      onPointerUp={(e) => {
        onPick(find(e));
        if (e.pointerType !== "mouse") setOver(-1);
      }}
      onPointerCancel={() => setOver(-1)}
      onPointerLeave={() => setOver(-1)}
    >
      {TEMPLATES.map((t, i) => (
        <i key={t.slug} data-at={i === at} style={{ "--k": over < 0 ? 0 : Math.max(0, 1 - Math.abs(i - over) / 4) } as React.CSSProperties} />
      ))}
      {over >= 0 && (
        <div className="ruler__peek" style={{ "--x": (over + 0.5) / TEMPLATES.length } as React.CSSProperties}>
          <Image src={templateShot(TEMPLATES[over].slug)} alt="" width={1440} height={900} sizes="176px" />
        </div>
      )}
    </div>
  );
}
