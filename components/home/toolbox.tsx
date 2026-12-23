"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Bracket } from "@/components/ui/text-scroll-animation";
import { TOOLBOX } from "@/lib/toolbox";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const PACE = 52; // pixels a second at rest
const COPIES = [0, 1]; // the line is far wider than any screen, so one spare is enough to loop

/**
 * A strip of the landscape between two sheets of paper, with every tool going by in one endless line.
 * Scrolling gives it a push; under the pointer it comes to rest.
 */
export function Toolbox() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || document.documentElement.classList.contains("reduced")) return;
    const line = el.querySelector<HTMLElement>(".toolbox__line")!;
    const belt = el.querySelector<HTMLElement>(".toolbox__belt")!;

    // One endless animation that the browser runs on its own, without repainting a single logo;
    // script only changes how fast it goes, and only while that is changing.
    const spin = belt.animate(
      [{ transform: "translate3d(0, 0, 0)" }, { transform: `translate3d(${-100 / COPIES.length}%, 0, 0)` }],
      { duration: 120000, iterations: Infinity },
    );
    spin.pause();
    const measure = () => {
      const duration = (belt.offsetWidth / COPIES.length / PACE) * 1000;
      const { progress } = spin.effect!.getComputedTiming();
      spin.effect!.updateTiming({ duration });
      spin.currentTime = (progress ?? 0) * duration; // same place on the belt at any size
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    let held = false;
    let push = 0;
    let rate = 1;
    let set = 1;
    let last = scrollY;
    const run = (_: number, ms: number) => {
      const dt = Math.min(ms, 50) / 1000;
      const moved = Math.min(90, Math.abs(scrollY - last));
      last = scrollY;
      push += (moved * 0.12 - push) * (1 - Math.exp(-(moved > push ? 7 : 2.6) * dt));
      const to = held ? 0 : 1 + push;
      rate += (to - rate) * (1 - Math.exp(-5 * dt));
      const next = Math.abs(to - rate) < 0.02 ? (held ? 0 : Math.round(to * 20) / 20) : rate;
      if (Math.abs(next - set) < 0.03 && !(next === 0 && set !== 0)) return;
      set = next;
      spin.updatePlaybackRate(next);
    };
    const hold = (e: PointerEvent) => (held = e.pointerType === "mouse");
    const release = () => (held = false);
    line.addEventListener("pointerenter", hold);
    line.addEventListener("pointerleave", release);

    const seen = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onToggle: (s) => {
        last = scrollY;
        if (s.isActive) {
          gsap.ticker.add(run);
          spin.play();
        } else {
          gsap.ticker.remove(run);
          spin.pause();
        }
      },
    });
    return () => {
      seen.kill();
      gsap.ticker.remove(run);
      spin.cancel();
      ro.disconnect();
      line.removeEventListener("pointerenter", hold);
      line.removeEventListener("pointerleave", release);
    };
  }, []);

  return (
    <div ref={ref} className="toolbox" data-nav-section="Toolbox" data-landscape-window data-cursor-tools>
      <h3 className="toolbox__title">
        <Bracket className="h-[1.4em] text-[var(--blue)]" />
        Toolbox
        <Bracket className="h-[1.4em] scale-x-[-1] text-[var(--blue)]" />
      </h3>
      <div className="toolbox__line">
        <div className="toolbox__belt">
          {COPIES.map((copy) => (
            <ul key={copy} className="tools" aria-hidden={copy > 0 || undefined}>
              {TOOLBOX.map((t) => (
                <li key={t.name} className="tool" style={{ "--brand": t.color } as CSSProperties}>
                  <span className="tool__tile">
                    <svg aria-hidden="true">
                      <use href={`/tools/toolbox.svg#${t.icon}`} />
                    </svg>
                  </span>
                  <span className="tool__name">{t.name}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
