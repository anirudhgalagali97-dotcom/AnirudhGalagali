"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * 3-Beat Intro Wordmark Morph (Frosted Atmospheric Veil):
 * 1. Unfold (L → R): Each letter of `anirudh galagali.` slides sideways out from
 *    behind the letter before it, followed by a subtle optical sheen sweep.
 * 2. Collapse (R → L): ` galagali` folds back letter by letter behind `anirudh`,
 *    pulling the blue `.` cleanly flush against `h` until only `anirudh.` remains centered.
 * 3. Arc & Handoff: Only AFTER collapsing, `anirudh.` scales down and glides on a soft
 *    vertical-first curved arc into the live top-left navbar pill as the frosted mist
 *    evaporates into the daylight sky, triggering `ag:intro-done` on arrival.
 */
export function Intro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const surnameRef = useRef<HTMLSpanElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const backdrop = backdropRef.current;
    const mover = moverRef.current;
    const surname = surnameRef.current;
    const chrome = chromeRef.current;
    const sheen = sheenRef.current;
    const html = document.documentElement;
    const w = window as Window & { __agIntroDone?: boolean };

    const finish = () => {
      html.classList.add("intro-done");
      w.__agIntroDone = true;
      window.dispatchEvent(new Event("ag:intro-done"));
    };

    if (!root || !backdrop || !mover || !surname || !chrome || html.classList.contains("intro-seen")) {
      finish();
      return;
    }

    let tl: gsap.core.Timeline | null = null;
    let cancelled = false;

    const run = () => {
      if (cancelled) return;
      const firstChars = Array.from(root.querySelectorAll<HTMLElement>(".intro__first .intro__ch"));
      const surnameChars = Array.from(surname.querySelectorAll<HTMLElement>(".intro__ch"));
      const dotChar = root.querySelector<HTMLElement>(".intro__dot .intro__ch");
      const allChars = [...firstChars, ...surnameChars, ...(dotChar ? [dotChar] : [])];
      const reverseSurnameChars = [...surnameChars].reverse();

      const lineBar = chrome.querySelector(".intro__line i");
      const meta = chrome.querySelector(".intro__meta");

      // Lock surname's natural width so Beat 2 folds it cleanly to 0 with no jump
      const naturalSurnameWidth = surname.getBoundingClientRect().width;
      gsap.set(surname, { width: naturalSurnameWidth });

      // Clear any leftover pixel x and set exact starting lateral offset via xPercent ONLY
      gsap.set(allChars, { x: 0, xPercent: -102, opacity: 0 });
      if (allChars[0]) {
        gsap.set(allChars[0], { x: 0, xPercent: -28, opacity: 0 });
      }
      if (sheen) gsap.set(sheen, { xPercent: -130, opacity: 0 });

      // Measure live navbar `anirudh.` position & font size (scrollbar-gutter: stable prevents shift)
      const navText = document.querySelector<HTMLElement>("[data-nav-brand-text]");
      const moverRect = mover.getBoundingClientRect();
      const targetRect = navText?.getBoundingClientRect();

      const startFontPx = parseFloat(getComputedStyle(mover.firstElementChild as Element).fontSize) || 72;
      const targetFontPx = navText ? parseFloat(getComputedStyle(navText).fontSize) || 21 : 21;
      const targetScale = targetFontPx / startFontPx;

      const targetX = targetRect
        ? targetRect.left + targetRect.width / 2 - (moverRect.left + moverRect.width / 2)
        : 0;
      const targetY = targetRect
        ? targetRect.top + targetRect.height / 2 - (moverRect.top + moverRect.height / 2)
        : -(window.innerHeight / 2 - 44);

      tl = gsap.timeline({
        onComplete: () => {
          gsap.set(root, { display: "none" });
        },
      });

      // ---- BEAT 1: Unfold letter by letter, sliding out from behind each previous letter
      if (allChars.length > 0) {
        tl.to(allChars[0], { x: 0, xPercent: 0, opacity: 1, duration: 0.42, ease: "expo.out" }, 0.06);
        if (allChars.length > 1) {
          tl.to(
            allChars.slice(1),
            {
              x: 0,
              xPercent: 0,
              opacity: 1,
              duration: 0.48,
              ease: "expo.out",
              stagger: 0.038,
            },
            0.12,
          );
        }
      }

      tl.fromTo(lineBar, { scaleX: 0 }, { scaleX: 1, duration: 1.12, ease: "power2.inOut" }, 0.08)
        .fromTo(
          meta,
          { opacity: 0, letterSpacing: "0.24em", y: 5 },
          { opacity: 1, letterSpacing: "0.18em", y: 0, duration: 0.58, ease: "expo.out" },
          0.26,
        );

      // Subtle optical light glint passing gently across the unfolded wordmark
      if (sheen) {
        tl.to(sheen, { opacity: 0.85, duration: 0.14 }, 1.14)
          .to(sheen, { xPercent: 145, duration: 0.55, ease: "power2.inOut" }, 1.14)
          .to(sheen, { opacity: 0, duration: 0.18 }, 1.54);
      }

      // Quiet fade of hairline + caption right before collapse begins
      tl.to(chrome, { opacity: 0, y: -6, duration: 0.24, ease: "power2.in" }, 1.48)

        // ---- BEAT 2: Clean right → left fold — letters tuck subtly without piling up,
        // while `surname` shrinks smoothly so the blue `.` glides flush against `h`.
        .to(
          reverseSurnameChars,
          {
            x: 0,
            xPercent: -22,
            opacity: 0,
            duration: 0.22,
            ease: "power2.in",
            stagger: 0.042,
          },
          1.56,
        )
        .to(
          surname,
          {
            width: 0,
            duration: 0.66,
            ease: "power2.inOut",
          },
          1.56,
        )
        .set(surname, { display: "none" }, 2.24)

        // ---- BEAT 3: Soft curved arc up to the live navbar `anirudh.` pill (vertical leads slightly)
        .to(
          mover,
          {
            y: targetY,
            duration: 0.88,
            ease: "power3.inOut",
          },
          2.34,
        )
        .to(
          mover,
          {
            x: targetX,
            scale: targetScale,
            duration: 0.92,
            ease: "expo.inOut",
          },
          2.39,
        )
        // Frosted mist evaporates softly upward into the bright daylight sky
        .to(
          backdrop,
          {
            clipPath: "inset(0% 0% 100% 0% round 0% 0% 48% 48% / 0% 0% 12% 12%)",
            duration: 0.92,
            ease: "power3.inOut",
          },
          2.38,
        )
        .to(
          backdrop,
          {
            opacity: 0,
            duration: 0.62,
            ease: "power2.inOut",
          },
          2.6,
        )

        // Exact frame `anirudh.` locks into the navbar -> hand off cleanly & reveal Hero!
        .add(() => {
          finish();
          gsap.set(root, { pointerEvents: "none" });
        }, 3.31);
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => requestAnimationFrame(run));
    } else {
      requestAnimationFrame(run);
    }

    return () => {
      cancelled = true;
      tl?.kill();
    };
  }, []);

  const firstLetters = "anirudh".split("");
  const surnameLetters = ["\u00A0", ..."galagali".split("")];
  const totalZ = firstLetters.length + surnameLetters.length + 2;

  return (
    <div ref={rootRef} className="intro-root" aria-hidden="true">
      <div ref={backdropRef} className="intro__backdrop">
        <div className="intro__sun" aria-hidden="true" />
        <div className="intro__grain" aria-hidden="true" />
      </div>
      <div className="intro__stage">
        <div ref={moverRef} className="intro__mover relative">
          <div className="intro__word relative">
            <span className="intro__first inline-flex items-baseline">
              {firstLetters.map((c, i) => (
                <span key={i} className="intro__mask" style={{ zIndex: totalZ - i }}>
                  <span className="intro__ch">{c}</span>
                </span>
              ))}
            </span>

            <span ref={surnameRef} className="intro__surname">
              {surnameLetters.map((c, i) => (
                <span
                  key={i}
                  className="intro__mask"
                  style={{ zIndex: totalZ - firstLetters.length - i }}
                >
                  <span className="intro__ch">{c}</span>
                </span>
              ))}
            </span>

            <span className="intro__dot inline-flex items-baseline">
              <span className="intro__mask" style={{ zIndex: 1 }}>
                <span className="intro__ch text-[#086bd9]">.</span>
              </span>
            </span>

            {/* Subtle optical sheen contained without clipping descenders */}
            <span className="pointer-events-none absolute -inset-x-[4%] -inset-y-[22%] overflow-hidden" aria-hidden="true">
              <span ref={sheenRef} className="intro__sheen" />
            </span>
          </div>
        </div>

        <div ref={chromeRef} className="flex flex-col items-center gap-4">
          <div className="intro__line">
            <i />
          </div>
          <p className="intro__meta">Full-Stack · AI &amp; Automation</p>
        </div>
      </div>
    </div>
  );
}
