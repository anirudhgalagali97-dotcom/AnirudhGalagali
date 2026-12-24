"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { whenBelowReady } from "@/components/experience/lifecycle";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Scroll-driven reveals for everything inside `scope`:
 *  [data-split]          headline lines rise out of a mask
 *  [data-fade]           block fades and lifts (data-fade="0.1" = delay)
 *  [data-rule]           hairline draws left to right
 *  [data-stagger]        direct children rise in sequence
 *  [data-count]          number counts up to its text value
 *  [data-parallax]       element drifts (value = yPercent range)
 *  [data-clip]           image frame opens from the bottom
 * Hidden start states also live in globals.css, so nothing flashes before this runs.
 */
export function useReveals(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const reduced = document.documentElement.classList.contains("reduced");
    let ctx: gsap.Context | null = null;
    const splits: SplitText[] = [];
    let disposed = false;

    const stop = whenBelowReady(() => {
      ctx = gsap.context(() => {
        const q = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T & HTMLElement>(s));

        if (reduced) {
          gsap.set(q("[data-split]"), { visibility: "visible" });
          return;
        }

        const onEnter = (el: Element) => ({
          trigger: el,
          start: "top 96%",
          once: true,
        });

        q("[data-split]").forEach((el) => {
          const delay = parseFloat(el.dataset.split || "0") || 0;
          let played = false;
          const split = SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "split-line",
            autoSplit: true, // re-measures lines if the window is resized before they play
            onSplit: (self) => {
              if (played) return;
              // room for descenders inside each mask
              self.masks.forEach((m) => {
                const st = (m as HTMLElement).style;
                st.paddingTop = "0.05em";
                st.paddingBottom = "0.18em";
                st.marginTop = "-0.05em";
                st.marginBottom = "-0.18em";
              });
              gsap.set(el, { visibility: "visible" });
              return gsap.from(self.lines, {
                yPercent: 108,
                rotate: 1.2,
                duration: 1.05,
                ease: "expo.out",
                stagger: 0.075,
                delay,
                scrollTrigger: onEnter(el),
                // back to plain text once settled, so headlines wrap naturally on resize
                onComplete: () => {
                  played = true;
                  gsap.delayedCall(0, () => {
                    if (!disposed) self.revert();
                  });
                },
              });
            },
          });
          splits.push(split);
        });

        q("[data-fade]").forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 22 },
            {
              opacity: 1,
              y: 0,
              duration: 0.95,
              ease: "expo.out",
              delay: parseFloat(el.dataset.fade || "0") || 0,
              clearProps: "transform",
              scrollTrigger: onEnter(el),
            },
          );
        });

        q("[data-rule]").forEach((el) => {
          gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut", scrollTrigger: onEnter(el) });
        });

        q("[data-stagger]").forEach((el) => {
          gsap.fromTo(
            el.children,
            { opacity: 0, y: 26 },
            {
              opacity: 1,
              y: 0,
              duration: 0.95,
              ease: "expo.out",
              stagger: 0.065,
              clearProps: "transform",
              scrollTrigger: onEnter(el),
            },
          );
        });

        q("[data-count]").forEach((el) => {
          const raw = (el.dataset.value ??= el.textContent ?? ""); // the real figure, even if an earlier count was cut short
          const m = raw.match(/^([^\d]*)([\d.]+)(.*)$/);
          if (!m) return;
          const [, pre, num, post] = m;
          const target = parseFloat(num);
          const decimals = (num.split(".")[1] || "").length;
          const o = { v: 0 };
          el.textContent = `${pre}${(0).toFixed(decimals)}${post}`;
          gsap.to(o, {
            v: target,
            duration: 2,
            ease: "expo.out",
            scrollTrigger: onEnter(el),
            onUpdate: () => {
              el.textContent = `${pre}${o.v.toFixed(decimals)}${post}`;
            },
          });
        });

        q("[data-parallax]").forEach((el) => {
          const amt = parseFloat(el.dataset.parallax || "12") || 12;
          gsap.fromTo(
            el,
            { yPercent: -amt },
            {
              yPercent: amt,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });

        q("[data-clip]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(18% 8% 0% 8% round 28px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 28px)",
              ease: "none",
              scrollTrigger: { trigger: el, start: "top 95%", end: "top 30%", scrub: 0.6 },
            },
          );
        });

        requestAnimationFrame(() => ScrollTrigger.refresh());
      }, root);
    });

    return () => {
      disposed = true;
      stop();
      ctx?.revert();
      splits.forEach((s) => s.revert());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
