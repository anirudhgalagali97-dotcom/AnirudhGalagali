"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { finishIntro, introStartedAt, revealIntro, whenCardReady } from "@/components/experience/lifecycle";
import { IntroLines, IntroPaper } from "@/components/experience/intro-paper";

const UNFOLD_MS = 900; // the letters' CSS animation, start to settled
const MAX_HOLD_MS = 2400; // never wait longer than this for the 3D card

/**
 * Loading screen, about two seconds in three overlapping beats:
 * 1. Unfold: sheets of cut paper glide in and frame the screen (intro-paper.tsx) while
 *    `anirudh galagali.` slides out letter by letter. Pure CSS (see `.intro-go` in
 *    globals.css), so it runs on the compositor and app start-up can't make it stutter.
 * 2. Fold: the surname tucks back behind `anirudh` with the blue dot riding its edge.
 * 3. Hand-off: `anirudh.` glides into the navbar while the sheets rush past the viewer, nearest first,
 *    and the midnight behind them clears to the hero.
 * Beats 2 and 3 wait for the 3D card, so nothing heavy happens while they move.
 */
export function Intro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const surnameRef = useRef<HTMLSpanElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const backdrop = backdropRef.current;
    const mover = moverRef.current;
    const surname = surnameRef.current;
    const chrome = chromeRef.current;
    const html = document.documentElement;

    // Already played this session (or skipped): CSS keeps it hidden, nothing to animate
    if (!root || !backdrop || !mover || !surname || !chrome || html.classList.contains("intro-seen")) {
      finishIntro();
      return;
    }

    // keys can't scroll the page behind the loading screen (wheel and touch are held by Lenis)
    const holdKeys = (e: KeyboardEvent) => {
      if (html.classList.contains("intro-done")) return;
      if ([" ", "PageDown", "PageUp", "End", "Home", "ArrowDown", "ArrowUp"].includes(e.key)) e.preventDefault();
    };
    window.addEventListener("keydown", holdKeys);

    let tl: gsap.core.Timeline | null = null;
    let raf = 0;
    let started = false;

    const leave = () => {
      if (started) return;
      started = true;
      const word = mover.firstElementChild as HTMLElement;
      const dot = root.querySelector<HTMLElement>(".intro__dot")!;
      const chars = Array.from(root.querySelectorAll<HTMLElement>(".intro__ch"));
      const tail = Array.from(surname.querySelectorAll<HTMLElement>(".intro__ch")).reverse();

      // the letters have settled: hand them from CSS to GSAP
      gsap.set(chars, { animation: "none", opacity: 1 });
      const sheets = gsap.utils.toArray<HTMLElement>(".intro__sheet", root).reverse(); // nearest first
      gsap.set(sheets, { animation: "none", scale: 1 });

      // measure once, then move with transforms only
      const fold = surname.getBoundingClientRect().width;
      const navText = document.querySelector<HTMLElement>("[data-nav-brand-text]");
      const from = mover.getBoundingClientRect();
      const to = navText?.getBoundingClientRect();
      const scale = (navText ? parseFloat(getComputedStyle(navText).fontSize) : 21) / parseFloat(getComputedStyle(word).fontSize);
      const x = to ? to.left + to.width / 2 - (from.left + from.width / 2) : 0;
      const y = to ? to.top + to.height / 2 - (from.top + from.height / 2) : 44 - window.innerHeight / 2;

      const FOLD = { duration: 0.56, ease: "power2.inOut" };
      const FLY = 0.4;
      const LAND = FLY + 0.84;

      tl = gsap
        .timeline({ onComplete: () => html.classList.add("intro-seen") })
        .to(chrome, { opacity: 0, y: -5, duration: 0.24, ease: "sine.out" }, 0)

        // ---- fold: the dot rides the closing edge while the word stays centred
        .to(tail, { xPercent: -22, opacity: 0, duration: 0.2, ease: "sine.in", stagger: 0.036 }, 0)
        .fromTo(surname, { clipPath: "inset(-30% 0% -30% 0%)" }, { clipPath: "inset(-30% 100% -30% 0%)", ...FOLD }, 0)
        .to(dot, { x: -fold, ...FOLD }, 0)
        .to(word, { x: fold / 2, ...FOLD }, 0)

        // ---- hand-off: a soft arc (rising slightly ahead of moving sideways) as we fly through the paper
        .to(mover, { y, duration: 0.8, ease: "power3.inOut" }, FLY)
        .to(mover, { x, scale, duration: 0.84, ease: "power3.inOut" }, FLY)
        .to(sheets, { scale: 3.4, duration: 0.8, ease: "power2.in", stagger: 0.05 }, FLY - 0.02)
        .to(sheets, { opacity: 0, duration: 0.2, ease: "none", stagger: 0.05 }, FLY + 0.58)
        .to(backdrop, { opacity: 0, duration: 0.66, ease: "sine.inOut" }, FLY + 0.18)
        .add(revealIntro, FLY + 0.3)

        // `anirudh.` is exactly over the navbar's: the live pill fades in underneath,
        // and only then does the flying copy leave, so the wordmark never blinks.
        .add(() => {
          finishIntro();
          gsap.set(root, { pointerEvents: "none" });
        }, LAND)
        .to(mover, { opacity: 0, duration: 0.2, ease: "none" }, LAND + 0.5);
    };

    // leave once the letters have settled and the card is ready (or has taken too long)
    const mountedAt = performance.now();
    let cardReady = false;
    const stopCardWait = whenCardReady(() => (cardReady = true));
    const poll = (now: number) => {
      const age = now - (introStartedAt() ?? Infinity);
      if ((age > UNFOLD_MS && cardReady) || age > MAX_HOLD_MS || now - mountedAt > MAX_HOLD_MS + 1500) return leave();
      raf = requestAnimationFrame(poll);
    };
    raf = requestAnimationFrame(poll);

    return () => {
      cancelAnimationFrame(raf);
      stopCardWait();
      window.removeEventListener("keydown", holdKeys);
      tl?.kill();
    };
  }, []);

  const order = (i: number) => ({ "--i": i }) as CSSProperties;
  const firstLetters = "anirudh".split("");
  const surnameLetters = ["\u00A0", ..."galagali".split("")];
  const totalZ = firstLetters.length + surnameLetters.length + 2;

  return (
    <div ref={rootRef} className="intro-root" aria-hidden="true">
      <div ref={backdropRef} className="intro__backdrop">
        <div className="intro__grain" aria-hidden="true" />
        <IntroLines />
      </div>
      <IntroPaper />
      <div className="intro__stage">
        <div ref={moverRef} className="intro__mover relative">
          <div className="intro__word relative">
            <span className="intro__first inline-flex items-baseline">
              {firstLetters.map((c, i) => (
                <span key={i} className="intro__mask" style={{ zIndex: totalZ - i }}>
                  <span className="intro__ch" style={order(i)}>{c}</span>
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
                  <span className="intro__ch" style={order(firstLetters.length + i)}>{c}</span>
                </span>
              ))}
            </span>

            <span className="intro__dot inline-flex items-baseline">
              <span className="intro__mask" style={{ zIndex: 1 }}>
                <span className="intro__ch text-[#086bd9]" style={order(totalZ - 2)}>.</span>
              </span>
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
