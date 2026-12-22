"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteShell } from "@/components/site-layout";
import { About } from "@/components/home/about";
import { useExperience, whenIntroDone } from "@/components/experience/experience";
import BusinessCard, { SHARDS_IMG, SKY_IMG } from "@/components/ui/holographic-business-card";
import { drawBack, drawFront, loadImage, type HitRect } from "./card-textures";
import type { CardStage } from "./card-stage";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

type Mode = "pending" | "webgl" | "fallback";

const words = (text: string, blueFrom = Infinity) =>
  text.split(" ").map((w, i) => (
    <span key={i} className="mask-line mr-[0.22em] last:mr-0">
      <span className={i >= blueFrom ? "text-[#086bd9]" : undefined}>{w}</span>
    </span>
  ));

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
  const { lenis } = useExperience();
  const lenisRef = useRef(lenis);

  const [mode, setModeState] = useState<Mode>("pending");
  const modeRef = useRef<Mode>("pending");
  const setMode = (m: Mode) => {
    modeRef.current = m;
    setModeState(m);
  };
  const [flipped, setFlipped] = useState(false);
  const [links, setLinks] = useState<{ front: HitRect; back: HitRect } | null>(null);

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  useEffect(() => {
    const hero = heroRef.current;
    const slot = slotRef.current;
    const canvas = canvasRef.current;
    if (!hero || !slot || !canvas) return;

    const html = document.documentElement;
    const reduced = html.classList.contains("reduced");
    window.scrollTo(0, 0);

    let disposed = false;
    let stage: CardStage | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let stopIntroWait: (() => void) | null = null;
    const ctx = gsap.context(() => {}, hero);
    const cleanups: (() => void)[] = [];

    // ------------------------------------------------------------ hero copy
    const textIn = () =>
      gsap
        .timeline()
        .fromTo(
          ".hero-line .mask-line > span",
          { y: 0, yPercent: 112, rotate: 2.6 },
          { yPercent: 0, rotate: 0, duration: 1.25, ease: "expo.out", stagger: 0.048 },
          0,
        )
        .fromTo(
          ".hero-fade",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 1.05, ease: "expo.out", stagger: 0.065 },
          0.26,
        );

    const scrollFx = () => {
      const st = { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 };
      ScrollTrigger.create({
        ...st,
        onUpdate: (self) => {
          if (stage) stage.s.scroll = self.progress;
        },
      });
      gsap.to(".hero-a", { xPercent: -14, autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "55% top" } });
      gsap.to(".hero-b", { xPercent: 14, autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "55% top" } });
      gsap.to(".hero-chrome", { autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "20% top" } });
      if (modeRef.current === "fallback") {
        gsap.to(".hero-slot", { y: 80, rotateX: 20, scale: 0.9, opacity: 0.5, ease: "none", scrollTrigger: st });
      }
    };

    // Start directly in the bright daylight sky so the hero opens seamlessly as the Frosted Veil lifts
    const daylightOpening = (s: CardStage["s"]) =>
      Object.assign(s, {
        camY: 0,
        lookY: 0,
        day: 1,
        bg: 0,
        clouds: 0,
        particles: 1,
        halo: 1,
        toSlot: 1,
        cardRelY: -2.2,
        cardZ: -5.5,
        rotX: 0.38,
        rotY: -0.24,
        rotZ: 0.06,
        flare: 0,
        holo: 0.16,
        ring: 0,
        puff: 0,
        shake: 0,
        fovKick: 0,
        roll: 0,
        speed: 0,
      });

    const playEntrance = () => {
      ctx.add(() => {
        const tl = gsap.timeline({
          onComplete: () => {
            lenisRef.current?.start();
            ctx.add(scrollFx);
          },
        });
        const s = stage?.s;
        if (s) {
          tl.to(
            s,
            {
              toSlot: 1,
              cardRelY: 0,
              cardZ: 0,
              rotX: 0,
              rotY: 0,
              rotZ: 0,
              holo: 0.08,
              duration: 1.45,
              ease: "expo.out",
            },
            0,
          );
        } else {
          tl.fromTo(
            ".hero-slot",
            { opacity: 0, y: 64, scale: 0.92, rotateX: 20 },
            { opacity: 1, y: 0, scale: 1, rotateX: 0, duration: 1.35, ease: "expo.out" },
            0,
          );
        }
        tl.add(textIn(), 0.04);
      });
    };

    const playStill = () => {
      ctx.add(() => {
        gsap.set(".hero-line .mask-line > span, .hero-fade", { yPercent: 0, y: 0, opacity: 1 });
        if (stage) {
          Object.assign(stage.s, { toSlot: 1, cardRelY: 0, cardZ: 0, rotX: 0, rotY: 0, rotZ: 0, day: 1, bg: 0, clouds: 0 });
        }
        scrollFx();
      });
    };

    // ------------------------------------------------------------ build the 3D card stage behind the Frosted Veil
    const sync = () => {
      if (!stage) return;
      const hr = hero.getBoundingClientRect();
      const sr = slot.getBoundingClientRect();
      stage.resize(hr.width, hr.height);
      stage.setSlot(sr.left - hr.left + sr.width / 2, sr.top - hr.top + sr.height / 2, sr.width);
    };

    const introPromise = new Promise<void>((resolve) => {
      stopIntroWait = whenIntroDone(() => resolve());
    });

    (async () => {
      try {
        const body = getComputedStyle(document.body).fontFamily;
        const [StageMod] = await Promise.all([
          import("./card-stage"),
          Promise.all([document.fonts.load(`600 40px ${body}`), document.fonts.load(`700 40px ${body}`)]),
        ]);
        const [sky, avatar, shards] = await Promise.all([
          loadImage(SKY_IMG),
          loadImage("/anirudh-3d-avatar.png"),
          loadImage(SHARDS_IMG),
        ]);
        if (disposed) return;
        const f = drawFront(body, sky, avatar);
        const b = drawBack(body);
        stage = new StageMod.CardStage(
          canvas,
          { front: f.canvas, back: b.canvas, frontLink: f.frontLink, backLink: b.backLink },
          shards,
          { reduced },
        );
        stageRef.current = stage;
        if (!reduced) daylightOpening(stage.s);
        sync();
        stage.warm();
        setLinks({ front: f.frontLink, back: b.backLink });
        setMode("webgl");

        ro = new ResizeObserver(sync);
        ro.observe(hero);
        ro.observe(slot);
        io = new IntersectionObserver(([e]) => (e.isIntersecting ? stage?.start() : stage?.stop()));
        io.observe(hero);
        stage.start();
      } catch (err) {
        console.warn("[hero] WebGL card unavailable, using the DOM card", err);
        if (disposed) return;
        setMode("fallback");
      }

      // Wait for our Frosted Atmospheric Veil intro morph (`anirudh.` -> navbar) before entering
      await introPromise;
      if (disposed) return;
      if (reduced) playStill();
      else playEntrance();
    })();

    // ------------------------------------------------------------ pointer: gaze everywhere, tilt on the card
    const onMove = (e: PointerEvent) => {
      stageRef.current?.setPointer((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
    };
    addEventListener("pointermove", onMove, { passive: true });
    cleanups.push(() => removeEventListener("pointermove", onMove));

    return () => {
      disposed = true;
      stopIntroWait?.();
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
  const onFlip = () => {
    const back = stageRef.current?.toggleFlip();
    if (back !== undefined) setFlipped(back);
  };

  return (
    <SiteShell tone="sky">
      <section
        ref={heroRef}
        id="home"
        className="relative isolate z-[1] h-[100svh] min-h-[640px] overflow-hidden text-[#0e2a4f]"
      >
        <h1 className="sr-only">You bring the idea. I&apos;ll help bring it to life.</h1>

        <div className="absolute inset-0 mx-auto flex max-w-[1440px] flex-col px-5 pb-5 pt-[5.6rem] sm:px-10 sm:pb-7 sm:pt-28">
          <div className="hero-chrome relative z-[2] flex items-center justify-between gap-4">
            <p className="hero-fade label text-[#24527b]" data-reveal>
              Full-Stack · AI &amp; Automation Engineer
            </p>
            <p className="hero-fade label hidden text-[#24527b] sm:block" data-reveal>
              Bengaluru, IN — 12.97° N, 77.59° E
            </p>
          </div>

          <div className="grid flex-1 content-center gap-y-6 lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[auto_auto] lg:gap-x-14 lg:gap-y-0">
            <p
              aria-hidden="true"
              className="hero-a hero-line relative z-[2] order-1 text-[clamp(2.3rem,10vw,3.8rem)] font-semibold leading-[0.98] tracking-[-0.05em] lg:order-none lg:col-start-1 lg:row-start-1 lg:self-start lg:text-[clamp(3rem,4.6vw,5.6rem)]"
            >
              <span className="lg:block">{words("You bring")} </span>
              <span className="lg:block">{words("the idea.")}</span>
            </p>

            <div
              ref={slotRef}
              onPointerMove={onSlotMove}
              onPointerDown={onSlotMove}
              onPointerUp={(e) => e.pointerType === "touch" && onSlotLeave()}
              onPointerLeave={onSlotLeave}
              onPointerCancel={onSlotLeave}
              className="hero-slot relative z-[5] order-3 mx-auto aspect-[91/55] w-full max-w-[520px] touch-pan-y lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:w-[min(580px,38vw)] lg:max-w-none lg:self-center"
            >
              {mode === "fallback" ? (
                <BusinessCard effect="shards" intensity={0.25} className="!w-full" />
              ) : (
                <>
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
                      data-cursor-label="Work ↗"
                      className="absolute z-10 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#086bd9]"
                      style={rectStyle(links.front)}
                    />
                  )}
                  {links && flipped && (
                    <Link
                      href="/contact"
                      aria-label="Let's connect"
                      data-cursor-label="Connect ↗"
                      className="absolute z-10 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#086bd9]"
                      style={rectStyle(links.back)}
                    />
                  )}
                  <div className="sr-only" aria-live="polite">
                    {flipped
                      ? "Back of the card: Anirudh Galagali, independent tech builder for AI and digital products. Have an idea for an app, a website, an AI-powered workflow or a custom tool? I help shape it, build it and make it work beautifully. AI Systems, Modern Web, Automation, Software QA."
                      : "Front of the card: Hey, I'm Anirudh Galagali. Ideas to reality. AI, Apps, Digital Products. Bengaluru, Karnataka."}
                  </div>
                </>
              )}
            </div>

            <div className="hero-b relative z-[2] order-2 lg:order-none lg:col-start-3 lg:row-start-2 lg:self-end lg:text-right">
              <p
                aria-hidden="true"
                className="hero-line text-[clamp(2.3rem,10vw,3.8rem)] font-semibold leading-[0.98] tracking-[-0.05em] lg:text-[clamp(3rem,4.6vw,5.6rem)]"
              >
                <span className="lg:block">{words("I'll help")} </span>
                <span className="lg:block">{words("bring it", 0)} </span>
                <span className="lg:block">{words("to life.", 0)}</span>
              </p>
              <p className="hero-fade mt-6 hidden max-w-[24em] text-[15px] leading-[1.6] text-[#2f537a] lg:ml-auto lg:block" data-reveal>
                I help startups, entrepreneurs and businesses turn ideas into practical websites, custom applications and
                intelligent automation systems.
              </p>
            </div>

            <p className="hero-fade relative z-[2] order-4 max-w-[30em] text-[15px] leading-[1.6] text-[#2f537a] lg:hidden" data-reveal>
              I help startups, entrepreneurs and businesses turn ideas into practical websites, custom applications and
              intelligent automation systems.
            </p>
          </div>

          <div className="hero-chrome relative z-[2] grid grid-cols-2 items-end gap-4 sm:grid-cols-3">
            <p className="hero-fade label text-[#3b6189]" data-reveal>
              <span className="hidden sm:inline">Move to tilt · </span>Tap the card to flip
            </p>
            <a href="#about" className="hero-fade label group hidden items-center justify-center gap-3 text-[#24527b] sm:flex" data-reveal>
              <span className="relative block h-9 w-px overflow-hidden bg-[#24527b]/25">
                <span className="scroll-cue-line absolute inset-x-0 top-0 h-1/2 bg-[#086bd9]" />
              </span>
              Scroll
            </a>
            <p className="hero-fade label flex items-center justify-end gap-2 text-[#24527b]" data-reveal>
              <span className="live-dot" aria-hidden="true" /> Open to projects
            </p>
          </div>
        </div>

        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-[3] h-full w-full" aria-hidden="true" />
      </section>

      <About />
    </SiteShell>
  );
}
