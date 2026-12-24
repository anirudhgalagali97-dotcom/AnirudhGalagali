/**
 * Page lifecycle signals, so every entrance starts when the visitor can actually see it:
 *  - intro reveal: the first-visit veil has begun to lift (the hero starts moving)
 *  - intro done:   the wordmark has landed in the navbar (nav shows, scroll unlocks)
 *  - curtain:      a route change is covering the screen (entrances wait for it to lift)
 */
type Flags = Window & {
  /** The app hydrated; disarms the no-JS failsafe in app/layout.tsx. */
  __agReady?: boolean;
  __agRevealed?: boolean;
  __agCurtain?: boolean;
  __agCard?: boolean;
  /** When the intro's letters started (set by the boot script). */
  __agGo?: number;
};
const REVEAL = "ag:intro-reveal";
const DONE = "ag:intro-done";
const CURTAIN = "ag:curtain-up";
const CARD = "ag:card-ready";

const flags = () => window as Flags;
const introDone = () => document.documentElement.classList.contains("intro-done");

export function markReady() {
  flags().__agReady = true;
}

/** The intro veil is lifting: let the hero begin underneath it. */
export function revealIntro() {
  if (flags().__agRevealed) return;
  flags().__agRevealed = true;
  window.dispatchEvent(new Event(REVEAL));
}

/** The intro is over: show the nav, unlock scrolling, and don't play it again this session. */
export function finishIntro() {
  revealIntro();
  document.documentElement.classList.add("intro-done");
  try {
    sessionStorage.setItem("ag-intro", "1");
  } catch {}
  window.dispatchEvent(new Event(DONE));
}

/** The loading screen is still opaque: nothing behind it needs drawing. */
export const introCovers = () => !introDone() && !flags().__agRevealed;

export function lowerCurtain() {
  flags().__agCurtain = true;
}
export function raiseCurtain() {
  if (!flags().__agCurtain) return;
  flags().__agCurtain = false;
  window.dispatchEvent(new Event(CURTAIN));
}

/** The 3D card is built and warmed up; the intro can leave without the hero hitching. */
export function markCardReady() {
  flags().__agCard = true;
  window.dispatchEvent(new Event(CARD));
}
export const whenCardReady = (cb: () => void) => when(() => !!flags().__agCard, [CARD], cb);
export const introStartedAt = () => flags().__agGo;

function when(ready: () => boolean, events: string[], cb: () => void) {
  if (typeof window === "undefined") return () => {};
  let raf = 0;
  const off = () => events.forEach((e) => window.removeEventListener(e, check));
  const check = () => {
    if (!ready()) return;
    off();
    raf = requestAnimationFrame(() => cb());
  };
  events.forEach((e) => window.addEventListener(e, check));
  check();
  return () => {
    off();
    cancelAnimationFrame(raf);
  };
}

/** Runs once the page is visible: intro finished and no curtain covering it. */
export const whenPageReady = (cb: () => void) => when(() => introDone() && !flags().__agCurtain, [DONE, CURTAIN], cb);

/**
 * Like `whenPageReady`, for what waits below the fold. On Home the card is still flying in at that moment:
 * leave it the whole machine until it has landed, or until the visitor moves on.
 */
export function whenBelowReady(cb: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const off = () => {
    clearTimeout(timer);
    removeEventListener("scroll", begin);
    removeEventListener("touchstart", begin);
  };
  const begin = () => {
    off();
    cb();
  };
  const stop = whenPageReady(() => {
    if (location.pathname !== "/" || scrollY > 10) return cb();
    addEventListener("scroll", begin, { passive: true });
    addEventListener("touchstart", begin, { passive: true });
    timer = setTimeout(begin, 4600);
  });
  return () => {
    stop();
    off();
  };
}

/** Like `whenPageReady`, but starts while the intro veil is still lifting (home hero). */
export const whenHeroReady = (cb: () => void) =>
  when(() => (introDone() || !!flags().__agRevealed) && !flags().__agCurtain, [REVEAL, DONE, CURTAIN], cb);
