"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * A machine the size of a word: "how things break, and how they can work better".
 * Two gears run. The small one's pin, the site's blue dot, pops out; the gear slips and it all stops.
 * The dot finds its way back in, the gear is pulled into mesh and off they go.
 * The markup is the working machine, standing still, which is what reduced motion shows.
 */

const MODULE = 6.4; // tooth size, shared so the gears really mesh
// the big one is cropped by the pill, so it reads as a look inside a larger mechanism
const BIG = { x: 40, y: 58, teeth: 12 };
const SMALL = { x: 97.8, y: 39.2, teeth: 7 };
const PIN = 7.6;
/** The pill's round right end, as the dot feels it: the circle its centre rolls along. */
const BOWL = { x: 97.5, y: 47.5, r: 37.5 };

const n = (v: number) => Math.round(v * 100) / 100;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Outline of a gear centred on 0,0 with a tooth pointing along +x, and its hub cut out. */
function gear(teeth: number, hub: number) {
  const pitch = (MODULE * teeth) / 2;
  const tip = pitch + MODULE * 0.86;
  const root = pitch - MODULE * 1.02;
  const step = 360 / teeth;
  const at = (r: number, a: number) => `${n(r * Math.cos(rad(a)))} ${n(r * Math.sin(rad(a)))}`;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    d += `${i ? "L" : "M"}${at(root, a - step * 0.32)}L${at(tip, a - step * 0.14)}L${at(tip, a + step * 0.14)}L${at(root, a + step * 0.32)}`;
  }
  return `${d}ZM${hub} 0A${hub} ${hub} 0 1 0 ${-hub} 0A${hub} ${hub} 0 1 0 ${hub} 0Z`;
}
const BIG_PATH = gear(BIG.teeth, 8.5);
const SMALL_PATH = gear(SMALL.teeth, PIN + 1.1);

const LINE = (Math.atan2(SMALL.y - BIG.y, SMALL.x - BIG.x) * 180) / Math.PI;
/** Where the small gear must point for its gaps to meet the big gear's teeth. */
const meshed = (big: number) => LINE + 180 - 180 / SMALL.teeth - (big - LINE) * (BIG.teeth / SMALL.teeth);

const bigAt = (a: number) => `translate(${BIG.x} ${BIG.y}) rotate(${n(a)})`;
const smallAt = (x: number, y: number, a: number) => `translate(${n(SMALL.x + x)} ${n(SMALL.y + y)}) rotate(${n(a)})`;
const dotAt = (x: number, y: number) => `translate(${n(x)} ${n(y)})`;

const CRUISE = 42; // degrees a second

export function TinyMachine() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || document.documentElement.classList.contains("reduced")) return;
    const [big, small, dot] = [".tm-big", ".tm-small", ".tm-dot"].map((q) => svg.querySelector(q)!);

    let turn = 0;
    // slip: how far the small gear has come away; pinned: the dot sits in its hub
    const s = { speed: CRUISE, slipX: 0, slipY: 0, tilt: 0, x: 0, y: 0, roll: 0, pinned: 1 };
    const onBowl = () => {
      s.x = BOWL.x + BOWL.r * Math.cos(rad(s.roll));
      s.y = BOWL.y + BOWL.r * Math.sin(rad(s.roll));
    };
    const tick = (_: number, ms: number) => {
      turn += (s.speed * Math.min(ms, 50)) / 1000;
      big.setAttribute("transform", bigAt(turn));
      small.setAttribute("transform", smallAt(s.slipX, s.slipY, meshed(turn) + s.tilt));
      dot.setAttribute("transform", s.pinned ? dotAt(SMALL.x + s.slipX, SMALL.y + s.slipY) : dotAt(s.x, s.y));
    };

    const SLIP = { x: 8, y: 7 };
    const hub = { x: SMALL.x + SLIP.x, y: SMALL.y + SLIP.y };
    const landing = -8; // where on the bowl the dot first touches, in degrees
    const tl = gsap
      .timeline({ repeat: -1, paused: true })
      // running, then a rattle as the pin works loose
      .to(s, { slipX: 0.9, tilt: 2.5, duration: 0.06, repeat: 9, yoyo: true, ease: "none" }, 3.6)
      .to(s, { speed: CRUISE * 0.7, duration: 0.6, ease: "sine.in" }, 3.6)

      // the break
      .addLabel("break", 4.25)
      .set(s, { pinned: 0, x: SMALL.x, y: SMALL.y }, "break")
      .to(s, { x: BOWL.x + BOWL.r * Math.cos(rad(landing)), duration: 0.42, ease: "none" }, "break")
      .to(s, { y: SMALL.y - 20, duration: 0.19, ease: "power2.out" }, "break")
      .to(s, { y: BOWL.y + BOWL.r * Math.sin(rad(landing)), duration: 0.23, ease: "power2.in" }, "break+=0.19")
      .to(s, { slipX: SLIP.x, slipY: SLIP.y, tilt: 34, duration: 0.55, ease: "bounce.out" }, "break+=0.06")
      .to(s, { speed: -26, duration: 0.14, ease: "power2.out" }, "break+=0.04")
      .to(s, { speed: 0, duration: 0.5, ease: "power2.out" }, "break+=0.18")
      // the dot rolls down the wall and rocks to a stop
      .set(s, { roll: landing }, "break+=0.42")
      .to(s, { roll: 118, duration: 0.42, ease: "sine.in", onUpdate: onBowl }, "break+=0.42")
      .to(s, { roll: 68, duration: 0.42, ease: "sine.inOut", onUpdate: onBowl })
      .to(s, { roll: 90, duration: 0.36, ease: "sine.inOut", onUpdate: onBowl })

      // the fix: a small run-up, then into the hub from above
      .addLabel("fix", "+=0.55")
      .to(s, { roll: 104, duration: 0.24, ease: "sine.inOut", onUpdate: onBowl }, "fix")
      .to(s, { roll: 34, duration: 0.3, ease: "power2.in", onUpdate: onBowl }, "fix+=0.24")
      .addLabel("hop", "fix+=0.54")
      .to(s, { x: hub.x, duration: 0.5, ease: "sine.inOut" }, "hop")
      .to(s, { y: 13, duration: 0.29, ease: "power2.out" }, "hop")
      .to(s, { y: hub.y, duration: 0.21, ease: "power2.in" }, "hop+=0.29")
      .addLabel("in", "hop+=0.5")
      .set(s, { pinned: 1 }, "in")
      .to(s, { slipX: SLIP.x + 1.5, slipY: SLIP.y + 3, duration: 0.09, ease: "sine.out" }, "in")
      .to(s, { slipX: 0, slipY: 0, tilt: 0, duration: 0.34, ease: "back.out(1.6)" }, "in+=0.12")
      // and it runs better than before
      .to(s, { speed: 230, duration: 0.4, ease: "power2.in" }, "in+=0.42")
      .to(s, { speed: CRUISE, duration: 1.7, ease: "power2.out" }, "in+=0.82");

    let running = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === running) return;
      running = e.isIntersecting;
      tl.paused(!running);
      if (running) gsap.ticker.add(tick);
      else gsap.ticker.remove(tick);
    });
    io.observe(svg);
    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
      tl.kill();
    };
  }, []);

  return (
    <svg ref={ref} className="tiny-machine" viewBox="0 0 145 95" aria-hidden="true">
      <g className="tm-big" transform={bigAt(0)}>
        <path d={BIG_PATH} fillRule="evenodd" />
        {[30, 150, 270].map((a) => (
          <circle key={a} cx={n(20.5 * Math.cos(rad(a)))} cy={n(20.5 * Math.sin(rad(a)))} r="5.4" />
        ))}
      </g>
      <path className="tm-small" d={SMALL_PATH} fillRule="evenodd" transform={smallAt(0, 0, meshed(0))} />
      <circle className="tm-dot" r={PIN} transform={dotAt(SMALL.x, SMALL.y)} />
    </svg>
  );
}
