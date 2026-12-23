import { Fragment } from "react";
import gsap from "gsap";
import { IDEA, LIFE } from "./headline-glyphs";

/**
 * The headline says what the job is, so the type does it: "idea" is still a drawing, "life" is the
 * same lettering, built. The site's dot is what passes between them. It starts on the i of
 * "idea", drops past the card, and brings "life" up solid where it lands.
 *
 * The markup is the finished state, so it reads without scripts and with reduced motion.
 */

const EM = 2048;
const TOP = 1600; // drawing height above the baseline
const DOT_R = 178;
const DOT_Y = -1420;
const I_X = 287; // centre of the i, from its left edge
const LIFE_I = 551 + I_X;
const DEPTH = [40, 32, 24, 16, 8];

const box = (width: number) => ({
  viewBox: `0 ${-TOP} ${width} ${TOP}`,
  style: { width: `${(width / EM).toFixed(4)}em`, height: `${TOP / EM}em` },
});

const words = (text: string) =>
  text.split(" ").map((w, i) => (
    <Fragment key={i}>
      <span className="hero-word hero-solid">{w}</span>{" "}
    </Fragment>
  ));

/** Bezier handles, on three curves only: enough to say "still being drawn". */
const HANDLES: [number, number, number, number][] = [
  [1072, -1132, 330, 0],
  [2465, 21, 330, 0],
  [3095, -311, 0, 250],
];

function Idea() {
  const width = IDEA.width + 460;
  const stop = IDEA.width + 170;
  return (
    <span className="hero-word hero-key">
      <svg {...box(width)} className="idea">
        <g className="idea-guides">
          {[0, -1118, -1490].map((y) => (
            <line key={y} x1={-150} x2={width + 260} y1={y} y2={y} />
          ))}
        </g>
        <g className="idea-lines">
          {IDEA.glyphs.map((g, i) => (
            <path key={i} d={g.d} pathLength={1} />
          ))}
          <circle cx={I_X} cy={DOT_Y} r={DOT_R - 16} pathLength={1} />
          <circle cx={stop} cy={-DOT_R + 16} r={DOT_R - 16} pathLength={1} />
        </g>
        <g className="idea-nodes">
          {HANDLES.map(([x, y, hx, hy], i) => (
            <g key={i} className="idea-node">
              <line x1={x - hx} y1={y - hy} x2={x + hx} y2={y + hy} />
              <circle cx={x - hx} cy={y - hy} r={30} />
              <circle cx={x + hx} cy={y + hy} r={30} />
            </g>
          ))}
          {IDEA.glyphs.flatMap((g, i) =>
            (g.nodes ?? []).map(([x, y]) => (
              <rect key={`${i}-${x}-${y}`} className="idea-node" x={x - 34} y={y - 34} width={68} height={68} />
            )),
          )}
        </g>
        <circle className="idea-seed" cx={I_X} cy={DOT_Y} r={DOT_R} />
      </svg>
    </span>
  );
}

function Life() {
  const stop = LIFE.width + 170;
  return (
    <span className="hero-word hero-key" onPointerEnter={wave}>
      <svg {...box(LIFE.width + 380)} className="life">
        <defs>
          <linearGradient id="life-face" gradientUnits="userSpaceOnUse" x1="0" y1={-TOP} x2="0" y2="0">
            <stop offset="0" stopColor="#ffe2b0" />
            <stop offset="0.5" stopColor="#ffbd6c" />
            <stop offset="1" stopColor="#f98f4a" />
          </linearGradient>
          <clipPath id="life-fill">
            <circle className="life-reach" cx={LIFE_I} cy={DOT_Y} r={3600} />
          </clipPath>
        </defs>
        <g className="life-lines">
          {LIFE.glyphs.map((g, i) => (
            <path key={i} d={g.d} />
          ))}
          <circle cx={stop} cy={-DOT_R + 16} r={DOT_R - 16} />
        </g>
        <g clipPath="url(#life-fill)">
          {LIFE.glyphs.map((g, i) => (
            <g key={i} className={`life-letter ${i === 1 ? "life-stem" : ""}`}>
              {DEPTH.map((y) => (
                <path key={y} d={g.d} transform={`translate(0 ${y})`} className="life-side" />
              ))}
              <path d={g.d} fill="url(#life-face)" />
            </g>
          ))}
          <g className="life-letter">
            <circle cx={stop} cy={-DOT_R + 40} r={DOT_R} className="life-side" />
            <circle cx={stop} cy={-DOT_R} r={DOT_R} fill="url(#life-face)" />
          </g>
        </g>
        <circle className="life-dot" cx={LIFE_I} cy={DOT_Y} r={DOT_R} />
      </svg>
    </span>
  );
}

export function HeadlineTop() {
  return (
    <p aria-hidden="true" className="hero-a hero-title relative z-[2]">
      <span className="hero-lead">{words("You bring the")}</span>
      <Idea />
    </p>
  );
}

export function HeadlineBottom() {
  return (
    <p aria-hidden="true" className="hero-b hero-title relative z-[2]">
      <span className="hero-lead">{words("I’ll help bring it to")}</span>
      <Life />
    </p>
  );
}

const still = () => document.documentElement.classList.contains("reduced");

/** Pointing at "life" sends a small wave through it. */
function wave(e: React.PointerEvent<HTMLElement>) {
  const word = e.currentTarget;
  if (e.pointerType === "touch" || still() || !word.dataset.alive || word.dataset.waving) return;
  word.dataset.waving = "1";
  gsap
    .timeline({ onComplete: () => void delete word.dataset.waving })
    .to(word.querySelectorAll(".life-letter"), {
      keyframes: { y: [0, -130, 0], ease: "sine.inOut" },
      duration: 0.62,
      stagger: 0.055,
    })
    // the dot rides along with its i
    .to(word.querySelector(".life-dot"), { keyframes: { y: [0, -170, 0], ease: "sine.inOut" }, duration: 0.62, overwrite: "auto" }, 0.055);
}

/** One hop of the dot on its i. */
const hop = (dot: Element, stem: Element, height: number) =>
  gsap
    .timeline()
    .to(dot, { y: -height, scaleX: 0.94, scaleY: 1.08, duration: 0.26, ease: "power2.out" })
    .to(dot, { y: 0, duration: 0.24, ease: "power2.in" })
    .to(dot, { scaleX: 1.16, scaleY: 0.82, y: 34, duration: 0.07, ease: "sine.out" })
    .to(stem, { scaleY: 0.955, duration: 0.07, ease: "sine.out" }, "<")
    .to(dot, { scaleX: 1, scaleY: 1, y: 0, duration: 0.5, ease: "elastic.out(1, 0.5)" })
    .to(stem, { scaleY: 1, duration: 0.5, ease: "elastic.out(1, 0.5)" }, "<");

/**
 * Sets the scene for the entrance and returns its timeline. `scope` collects the tweens made
 * later on, so leaving the page cleans them up too.
 */
export function bringToLife(hero: HTMLElement, scope: gsap.Context) {
  const one = (s: string) => hero.querySelector(s)!;
  const all = (s: string) => hero.querySelectorAll(s);
  const [seed, dot, reach, stem, life] = [".idea-seed", ".life-dot", ".life-reach", ".life-stem", ".life"].map(one);
  const lines = all(".idea-lines > *");

  gsap.set(seed, { opacity: 1, transformOrigin: "50% 50%" });
  gsap.set(dot, { opacity: 0, transformOrigin: "50% 50%" });
  gsap.set(stem, { transformOrigin: "50% 100%" });
  gsap.set(reach, { attr: { r: 0 } });
  gsap.set(all(".life-lines"), { opacity: 1 });
  gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1, fillOpacity: 0 });

  const drop = () => {
    // on tall screens the lead-in sits right above the dot, so it hops lower
    const room = innerWidth < innerHeight || innerWidth < 640 || innerHeight <= 520 ? 0.4 : 1;
    // measured now, once both words have settled
    const from = seed.getBoundingClientRect();
    const to = dot.getBoundingClientRect();
    const unit = to.width / (DOT_R * 2) || 1;
    const x = (from.left + from.width / 2 - to.left - to.width / 2) / unit;
    const y = (from.top + from.height / 2 - to.top - to.height / 2) / unit;
    gsap.set(seed, { opacity: 0 });
    gsap
      .timeline()
      .set(dot, { x, y, opacity: 1 })
      .to(dot, { y: y - 430, scaleX: 0.92, scaleY: 1.1, duration: 0.3, ease: "power2.out" }, 0)
      .to(dot, { x: 0, duration: 0.78, ease: "sine.inOut" }, 0)
      .to(dot, { y: 0, scaleX: 0.9, scaleY: 1.16, duration: 0.48, ease: "power2.in" }, 0.3)
      .addLabel("land")
      .to(dot, { y: 60, scaleX: 1.24, scaleY: 0.74, duration: 0.07, ease: "sine.out" }, "land")
      .to(stem, { scaleY: 0.92, duration: 0.07, ease: "sine.out" }, "land")
      .to(reach, { attr: { r: 3600 }, duration: 1, ease: "power2.out" }, "land")
      .to(all(".life-lines"), { opacity: 0, duration: 0.2 }, "land+=0.8")
      .add(hop(dot, stem, 300 * room), "land+=0.07")
      .to(stem, { scaleY: 1, duration: 0.3, ease: "sine.out" }, "land+=0.07")
      .add(() => {
        (life.parentElement as HTMLElement).dataset.alive = "1";
        // a sign of life now and then, only while the headline is on screen
        scope.add(() => {
          gsap.timeline({
            repeat: -1,
            repeatDelay: 7,
            delay: 6,
            scrollTrigger: { trigger: hero, start: "top bottom", end: "45% top", toggleActions: "play pause resume pause" },
          }).add(hop(dot, stem, 240 * room));
        });
      });
  };

  return gsap
    .timeline()
    .fromTo(all(".idea-guides line"), { attr: { x2: -150 } }, { attr: { x2: IDEA.width + 720 }, duration: 0.9, ease: "expo.out", stagger: 0.06 }, 0.2)
    .to(lines, { strokeDashoffset: 0, duration: 0.95, ease: "power2.inOut", stagger: 0.05 }, 0.2)
    .to(lines, { fillOpacity: 1, duration: 0.5, ease: "sine.out" }, 0.95)
    .set(lines, { strokeDasharray: "none" })
    .fromTo(all(".idea-node"), { scale: 0 }, { scale: 1, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(2.4)", stagger: 0.008 }, 0.6)
    .add(() => void scope.add(drop), 1.1);
}
