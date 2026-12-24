"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteShell } from "@/components/site-layout";
import { About } from "@/components/home/about";
import { markCardReady, whenHeroReady } from "@/components/experience/lifecycle";
import { drawBack, drawFront, PORTRAIT } from "./card-faces";
import { CARD_COPY, loadImage, type HitRect } from "./card-textures";
import type { CardStage, Side } from "./card-stage";
import { bringToLife, HeadlineBottom, HeadlineTop } from "./headline";
import { ScrollCue } from "./scroll-cue";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

type Mode = "pending" | "webgl" | "fallback";

const rectStyle = (r: HitRect, pad = 0.015): CSSProperties => ({
  left: `${(r.x - pad) * 100}%`,
  top: `${(r.y - pad * 1.6) * 100}%`,
  width: `${(r.w + pad * 2) * 100}%`,
  height: `${(r.h + pad * 3.2) * 100}%`,
});

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<CardStage | null>(null);

  const [mode, setMode] = useState<Mode>("pending");
  const [flipped, setFlipped] = useState(false);
  const [links, setLinks] = useState<{ front: HitRect; back: HitRect } | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const slot = slotRef.current;
    const canvas = canvasRef.current;
    if (!hero || !slot || !canvas) return;

    const html = document.documentElement;
    const reduced = html.classList.contains("reduced");
    // the intro always opens on the top of the page; otherwise keep the restored scroll position
    if (!html.classList.contains("intro-done")) window.scrollTo(0, 0);

    let disposed = false;
    let stage: CardStage | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let stopWait: (() => void) | null = null;
    let revealed = false;
    let onScreen = true;
    const ctx = gsap.context(() => {}, hero);
    const cleanups: (() => void)[] = [];

    // ------------------------------------------------------------ hero copy
    /** The landing throws the headline out from behind the card, centre words first. */
    const textIn = () => {
      const tl = gsap.timeline();
      const c = slot.getBoundingClientRect();
      const cx = c.left + c.width / 2;
      const cy = c.top + c.height / 2;
      gsap.utils.toArray<HTMLElement>(".hero-word", hero).forEach((w) => {
        const b = w.getBoundingClientRect();
        const dx = cx - (b.left + b.width / 2);
        const dy = cy - (b.top + b.height / 2);
        const far = Math.abs(dx) / innerWidth;
        tl.fromTo(
          w,
          { x: dx * 0.62, y: dy * 0.86, scale: 0.7, rotate: dx * 0.012, opacity: 0 },
          { x: 0, y: 0, scale: 1, rotate: 0, duration: 1.25, ease: "expo.out" },
          far * 0.16,
        ).to(w, { opacity: 1, duration: 0.28, ease: "sine.out" }, far * 0.16);
      });
      tl.fromTo(
        ".hero-fade",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.07 },
        0.42,
      );
      return tl.add(bringToLife(hero, ctx), 0);
    };

    const scrollFx = () => {
      const st = { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 };
      ScrollTrigger.create({
        ...st,
        onUpdate: (self) => {
          if (stage) stage.s.scroll = self.progress;
        },
      });
      gsap.to(".hero-a", { yPercent: -46, scale: 1.08, autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "55% top" } });
      gsap.to(".hero-b", { yPercent: 40, scale: 0.94, autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "55% top" } });
      gsap.to(".hero-chrome", { autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "20% top" } });
    };

    /**
     * The reveal, in one take:
     *   0.0  far off over the drawing, backlit and tumbling
     *   1.1  close to the lens, time slows, the sun catches its edge
     *   1.45 it hangs, then falls onto the screen, its shadow closing in under it
     *   IMPACT it hits: the wall behind it gives way around the card (dent.ts), a ripple runs out, the drawing behind turns solid (landscape.tsx), the headline bursts from behind it
     */
    const FALL = 1.42;
    const IMPACT = 1.98;
    const cardIn = () => {
      const tl = gsap.timeline();
      if (!stage) {
        // a picture of the card (no WebGL): same move, in 2D
        const st = { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 };
        const sink = () =>
          gsap.fromTo(
            slot,
            { y: 0, rotateX: 0, scale: 1, opacity: 1 },
            { y: 80, rotateX: 20, scale: 0.9, opacity: 0.5, ease: "none", scrollTrigger: st },
          );
        if (reduced) return tl.set(slot, { opacity: 1 });
        return tl
          .fromTo(slot, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "sine.out" }, 0)
          .fromTo(slot, { y: 60, scale: 0.3, rotate: 18 }, { y: -10, scale: 1.3, rotate: -7, duration: 1.3, ease: "power3.out" }, 0)
          .to(slot, { y: 0, scale: 1, rotate: 0, duration: 0.8, ease: "power3.inOut" }, FALL)
          .add(() => void ctx.add(sink));
      }
      if (onScreen) stage.start();
      if (reduced) return tl.set(canvas, { opacity: 1 });
      const s = stage.s;
      const wide = innerWidth >= 1024;
      const near = stage.depthFor(stage.zoomLimit(1.95, wide ? 0.82 : 0.98));
      const mid = stage.centreOffset();
      const TURN = Math.PI * 2;
      return tl
        .to(canvas, { opacity: 1, duration: 0.3, ease: "sine.out" }, 0)
        .fromTo(s, { fly: 0 }, { fly: 1, duration: 1.75, ease: "power2.out" }, 0)

        // out of the distance, tumbling, to the lens
        .fromTo(
          s,
          { cardZ: -46, cardX: wide ? 9 : 4, cardRelY: 5.5, spin: -TURN * 1.5, rotX: 0.9, rotY: -0.5, rotZ: 0.9, light: 0.42, holo: 0.9, shadow: 0, dent: 0 },
          { cardZ: near, cardX: mid.x, cardRelY: mid.y + 0.05, spin: -0.32, rotX: -0.24, rotY: -0.16, rotZ: -0.17, light: 0.86, holo: 0.55, duration: 1.42, ease: "power3.out" },
          0,
        )
        // slow motion: it keeps turning a touch while the sun runs along its edge
        .fromTo(s, { flare: 0 }, { flare: 0.8, duration: 0.42, ease: "sine.in" }, 0.78)
        .to(s, { flare: 0, duration: 0.7, ease: "sine.out" }, 1.2)
        .to(s, { light: 1, duration: 0.6, ease: "sine.inOut" }, 1.1)
        .add(() => stage?.shine(0.55), 1.05)

        // the fall: slow to let go, fastest as it hits, one edge a touch ahead of the other
        .to(s, { shadow: 1, duration: 0.4, ease: "sine.out" }, FALL - 0.25)
        .to(s, { cardZ: -0.3, cardX: 0, cardRelY: 0, rotX: 0.13, rotY: 0.05, rotZ: 0.03, spin: 0, holo: 0.08, duration: IMPACT - FALL, ease: "power2.in" }, FALL)
        .set(s, { dent: 1 }, IMPACT)
        .fromTo(s, { ring: 0.001 }, { ring: 1, duration: 1.15, ease: "power2.out", immediateRender: false }, IMPACT)
        // one small bounce, rocking flat, and it settles into the dent
        .to(s, { cardZ: 0.55, rotX: -0.07, rotY: -0.025, rotZ: -0.012, duration: 0.24, ease: "power2.out" }, IMPACT)
        .to(s, { cardZ: -0.12, rotX: 0.025, rotY: 0.01, rotZ: 0.004, duration: 0.26, ease: "power2.in" }, IMPACT + 0.24)
        .to(s, { cardZ: 0, rotX: 0, rotY: 0, rotZ: 0, duration: 0.5, ease: "sine.out" }, IMPACT + 0.5);
    };

    const copyIn = () => {
      scrollFx();
      if (!reduced) return textIn();
      gsap.set(".hero-word, .hero-fade", { opacity: 1 });
      return gsap.timeline();
    };

    // ------------------------------------------------------------ build the 3D card stage behind the frosted veil
    const sync = () => {
      if (!stage) return;
      const hr = hero.getBoundingClientRect();
      const sr = slot.getBoundingClientRect();
      stage.resize(hr.width, hr.height);
      stage.setSlot(sr.left - hr.left + sr.width / 2, sr.top - hr.top + sr.height / 2, sr.width);
    };

    // Card and copy enter on one clock. If the card is still loading after a moment (slow
    // connection), the copy goes first and the card follows when it can.
    let built = false;
    let copyShown = false;
    let cardShown = false;
    let patience: ReturnType<typeof setTimeout> | undefined;
    const enter = () => {
      clearTimeout(patience);
      ctx.add(() => {
        const tl = gsap.timeline();
        const withCard = built && !cardShown;
        if (withCard) {
          cardShown = true;
          tl.add(cardIn(), 0);
        }
        if (!copyShown) {
          copyShown = true;
          tl.add(copyIn(), withCard && !reduced ? IMPACT - 0.1 : 0);
        }
      });
    };
    stopWait = whenHeroReady(() => {
      revealed = true;
      if (built) enter();
      else patience = setTimeout(enter, 700);
    });

    // hand the main thread back between heavy steps so the intro keeps its frame rate
    const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

    (async () => {
      try {
        const body = getComputedStyle(document.body).fontFamily;
        // only the site's own font: the stand-in behind it is Arial, which Android doesn't have, and asking for
        // it there fails. A font that won't load must not cost the visitor the card either.
        const inter = body.split(",")[0];
        const type = Promise.all([600, 700].map((w) => document.fonts.load(`${w} 40px ${inter}`))).catch(() => {});
        const [StageMod, portrait] = await Promise.all([import("./card-stage"), loadImage(PORTRAIT.src), type]);
        if (disposed) return;
        const f = drawFront(body);
        await breathe();
        const b = drawBack(body);
        setLinks({ front: f.button.rect, back: b.button.rect });
        await breathe();
        if (disposed) return;
        stage = new StageMod.CardStage(
          canvas,
          { portrait: { image: portrait, box: PORTRAIT.box }, front: f.canvas, back: b.canvas, frontButton: f.button, backButton: b.button },
          { reduced },
        );
        stageRef.current = stage;
        sync();
        await stage.warm();
        if (disposed) return;
        setMode("webgl");

        ro = new ResizeObserver(sync);
        ro.observe(hero);
        ro.observe(slot);
        io = new IntersectionObserver(([e]) => {
          onScreen = e.isIntersecting;
          if (onScreen && revealed) stage?.start();
          else stage?.stop();
        });
        io.observe(hero);
      } catch (err) {
        console.warn("[hero] WebGL card unavailable, using a picture of it", err);
        if (disposed) return;
        stage?.dispose();
        stage = null;
        stageRef.current = null;
        ctx.add(() => void gsap.set(slot, { opacity: 0 })); // hidden until cardIn, like the canvas
        setMode("fallback");
      }
      built = true;
      markCardReady();
      if (revealed) enter();
    })();

    // ------------------------------------------------------------ pointer: gaze everywhere, tilt on the card
    const onMove = (e: PointerEvent) => {
      stageRef.current?.setPointer((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
    };
    // a finger that has left the screen looks nowhere: the card settles straight again
    const onLift = (e: PointerEvent) => {
      if (e.pointerType === "touch") stageRef.current?.setPointer(0, 0);
    };
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerup", onLift, { passive: true });
    addEventListener("pointercancel", onLift, { passive: true });
    cleanups.push(() => {
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onLift);
      removeEventListener("pointercancel", onLift);
    });

    return () => {
      disposed = true;
      stopWait?.();
      clearTimeout(patience);
      cleanups.forEach((c) => c());
      ro?.disconnect();
      io?.disconnect();
      ctx.revert();
      stage?.dispose();
      stageRef.current = null;
    };
  }, []);

  // ------------------------------------------------------------ card interaction (DOM slot over the canvas)
  const uvOf = (e: React.PointerEvent) => {
    const r = slotRef.current!.getBoundingClientRect();
    return {
      u: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      v: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    };
  };
  const onSlotMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" && e.type === "pointermove") return;
    stageRef.current?.setHover(uvOf(e));
  };
  const onSlotLeave = () => stageRef.current?.setHover(null);
  /** Handlers that let a real link drive the button drawn on the card. */
  const drives = (side: Side) => {
    const at = (e: React.PointerEvent) => {
      const r = e.currentTarget.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    };
    const set = (state: Parameters<CardStage["setButton"]>[1]) => stageRef.current?.setButton(side, state);
    return {
      onPointerEnter: (e: React.PointerEvent) => set({ on: true, at: at(e) }),
      onPointerMove: (e: React.PointerEvent) => set({ on: true, at: at(e) }),
      onPointerLeave: (e: React.PointerEvent) => set({ on: false, down: false, at: at(e) }),
      onPointerDown: () => set({ down: true }),
      onPointerUp: () => set({ down: false }),
      onFocus: () => set({ on: true }),
      onBlur: () => set({ on: false }),
    };
  };
  const onFlip = () => {
    const back = stageRef.current?.toggleFlip();
    setFlipped(back ?? ((side) => !side)); // without WebGL there is no stage to ask
  };

  return (
    <SiteShell tone="landscape">
      <section
        ref={heroRef}
        id="home"
        className="hero relative isolate z-[1] h-[100svh] overflow-hidden text-white"
      >
        <h1 className="sr-only">You bring the idea. I’ll help bring it to life.</h1>

        <div className="hero-frame absolute inset-0 mx-auto flex max-w-[1560px] flex-col px-5 pb-5 pt-[5.4rem] sm:px-10 sm:pb-7 sm:pt-[6.4rem]">
          <div className="hero-stage flex min-h-0 flex-1 flex-col justify-center">
            <HeadlineTop />

            <div className="hero-stand relative z-[5]">
              <div
                ref={slotRef}
                onPointerMove={onSlotMove}
              onPointerDown={onSlotMove}
              onPointerUp={(e) => e.pointerType === "touch" && onSlotLeave()}
              onPointerLeave={onSlotLeave}
              onPointerCancel={onSlotLeave}
              className="hero-slot relative mx-auto aspect-[91/55] w-[var(--card-w)] touch-pan-y"
            >
                <div className="absolute inset-0 -rotate-3">
                  {mode === "fallback" && (
                    // eslint-disable-next-line @next/next/no-img-element -- one small picture, only without WebGL
                    <img src={flipped ? "/card/back.webp" : "/card/front.webp"} alt="" width={1400} height={846} className="absolute inset-0 h-full w-full drop-shadow-2xl" />
                  )}
                  <button
                    type="button"
                    onClick={onFlip}
                    data-cursor-label="Flip"
                    aria-label={flipped ? "Flip the card back to the front" : "Flip the card to read the back"}
                    className="absolute inset-0 rounded-[3.8%/6.3%] outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-[#086bd9] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
                  />
                  {links && !flipped && (
                    <Link
                      href="/work"
                      aria-label="Explore my work"
                      data-cursor="quiet"
                      {...drives("front")}
                      className="absolute z-10 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#086bd9]"
                      style={rectStyle(links.front)}
                    />
                  )}
                  {links && flipped && (
                    <Link
                      href="/contact"
                      aria-label="Let’s connect"
                      data-cursor="quiet"
                      {...drives("back")}
                      className="absolute z-10 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#086bd9]"
                      style={rectStyle(links.back)}
                    />
                  )}
                  <div className="sr-only" aria-live="polite">
                    {flipped
                      ? `Back of the card: ${CARD_COPY.name}. ${CARD_COPY.tag}. ${CARD_COPY.line.join(" ")} ${CARD_COPY.support} ${CARD_COPY.skills.join(", ")}.`
                      : `Front of the card: ${CARD_COPY.hello.join(" ")}. ${CARD_COPY.intro.replaceAll("**", "")} Bengaluru, Karnataka.`}
                  </div>
                </div>
            </div>
            </div>

            <HeadlineBottom />
          </div>

        </div>

        <div className="hero-chrome pointer-events-none absolute inset-x-0 bottom-6 z-[4] sm:bottom-8">
          <p className="hero-hint hero-fade label hero-ink" data-reveal>
            <span className="hidden sm:inline">Move to tilt · </span>Tap the card to flip
          </p>
        </div>
        <div className="hero-chrome absolute bottom-4 right-3 z-[4] sm:bottom-6 sm:right-7">
          <div className="hero-fade" data-reveal>
            <ScrollCue />
          </div>
        </div>

        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-[3] h-full w-full opacity-0" aria-hidden="true" />
      </section>

      <About />
    </SiteShell>
  );
}
