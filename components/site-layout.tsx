"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { useExperience } from "@/components/experience/experience";
import { Magnetic } from "@/components/experience/magnetic";
import { ScrollText } from "@/components/ui/text-scroll-animation";
import { Atmosphere } from "@/components/motion/atmosphere";
import { EMAIL } from "@/lib/site";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export const SOCIALS = [
  { label: "LinkedIn", href: "https://linkedin.com/in/anirudh-galagali" },
  { label: "GitHub", href: "https://github.com/anirudhgalagali" },
  { label: "Email", href: `mailto:${EMAIL}` },
];

/** Live Bengaluru time, ticking. */
export function IstClock({ seconds = false }: { seconds?: boolean }) {
  const [t, setT] = useState<string | null>(null);
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: seconds ? "2-digit" : undefined,
      hour12: false,
    });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, seconds ? 1000 : 10000);
    return () => clearInterval(id);
  }, [seconds]);
  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {t ?? "--:--"}
    </span>
  );
}

/** Page container + the ink footer. The landscape, nav and transitions live in the root layout. */
export function SiteShell({
  children,
  tone = "paper",
  tint,
  closing = "contact",
}: {
  children: React.ReactNode;
  /** "landscape" leaves the page transparent so the hero scene shows through (home). */
  tone?: "paper" | "landscape";
  /** Colours the background light, e.g. with a project's accent. */
  tint?: string;
  /** Where the footer's big line leads: the Contact page itself points back to the work. */
  closing?: keyof typeof CLOSING;
}) {
  return (
    <main className={`relative flex min-h-[100svh] flex-col ${tone === "paper" ? "paper has-air" : ""}`}>
      {tone === "paper" && <Atmosphere tint={tint} />}
      <div className="flex flex-1 flex-col">{children}</div>
      {/* on Home the footer tucks under the last sheet's light, so its corners never show the landscape */}
      <div className={`relative z-10 ${tone === "landscape" ? "-mt-10" : ""}`}>
        <SiteFooter closing={closing} />
      </div>
    </main>
  );
}

const CLOSING = {
  contact: { label: "Have an idea?", text: "Let’s build it\ntogether.", accent: "together.", href: "/contact", cursor: "Let’s talk" },
  work: { label: "Not sure yet?", text: "See what\nI’ve built.", accent: "I’ve built.", href: "/work", cursor: "View work" },
};

function SiteFooter({ closing }: { closing: keyof typeof CLOSING }) {
  const end = CLOSING[closing];
  const { lenis } = useExperience();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || document.documentElement.classList.contains("reduced")) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".footer-mark b",
        { yPercent: 78 },
        {
          yPercent: 0,
          ease: "power1.out",
          stagger: 0.07,
          scrollTrigger: { trigger: el, start: "top bottom", end: "max", scrub: 0.4 },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={ref} className="night has-air z-10 overflow-hidden rounded-t-[28px] sm:rounded-t-[40px]">
      <Atmosphere tone="night" />
      <div className="mx-auto max-w-[1440px] px-5 pt-16 sm:px-10 sm:pt-24">
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="label text-white/45">{end.label}</p>
            <Link
              href={end.href}
              data-cursor-label={end.cursor}
              className="group mt-5 inline-flex items-end gap-4 text-[clamp(2.4rem,6.4vw,5.6rem)] font-semibold leading-[0.95] tracking-[-0.05em]"
            >
              <ScrollText text={end.text} accent={end.accent} accentClass="text-[#4b9bff]" />
              <span className="mb-[0.12em] inline-flex h-[0.8em] w-[0.8em] items-center justify-center rounded-full bg-[#f3f1ec] text-[#0b1b33] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45">
                <ArrowUpRight className="h-[0.45em] w-[0.45em]" strokeWidth={2.2} />
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 self-end text-[15px] sm:grid-cols-3">
            <div>
              <p className="label mb-4 text-white/40">Pages</p>
              <ul className="space-y-2">
                {[
                  ["Home", "/"],
                  ["Work", "/work"],
                  ["Contact", "/contact"],
                ].map(([l, h]) => (
                  <li key={h}>
                    <Link href={h} className="hover-line text-white/85 hover:text-white">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label mb-4 text-white/40">Elsewhere</p>
              <ul className="space-y-2">
                {SOCIALS.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target={s.href.startsWith("http") ? "_blank" : undefined}
                      rel="noreferrer"
                      className="hover-line text-white/85 hover:text-white"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="label mb-4 text-white/40">Local time</p>
              <p className="text-white/85">
                Bengaluru, IN
                <br />
                <span className="font-mono text-[13px] text-white/60">
                  <IstClock seconds /> IST
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-white/50">
          <span>© {new Date().getFullYear()} Anirudh Galagali. Designed and built in Bengaluru.</span>
          <Magnetic>
            <button
              type="button"
              onClick={() => (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}
              className="label inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-white/75 transition-colors hover:border-white/40 hover:text-white"
            >
              Back to top ↑
            </button>
          </Magnetic>
        </div>
      </div>

      <div className="pointer-events-none mt-1 select-none overflow-hidden" aria-hidden="true">
        <div className="footer-mark pb-[0.03em] pt-[0.07em] text-center text-[#f3f1ec]">
          {"anirudh".split("").map((c, i) => (
            <b key={i}>{c}</b>
          ))}
          <b className="footer-moon">.</b>
        </div>
      </div>
    </footer>
  );
}

/** Small mono section marker, e.g. (01) About */
export function SectionLabel({ n, children, className = "" }: { n: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={`label flex items-center gap-3 self-start text-[var(--muted)] ${className}`}>
      <span className="text-[#0757b5]">({n})</span>
      {children}
    </p>
  );
}
