"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Plus } from "lucide-react";
import { useReveals } from "@/components/motion/use-reveals";
import { IstClock, SectionLabel } from "@/components/site-layout";
import { whenIntroDone } from "@/components/experience/experience";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

const STATEMENT_A = "I'm Anirudh".split(" ");
const STATEMENT_B =
  "a Full-Stack Developer and AI & Automation Engineer building practical websites, apps and intelligent systems that solve real business problems.".split(
    " ",
  );

const FACTS = [
  ["Based in", "Bengaluru, India"],
  ["Role", "Full-Stack, AI & Automation"],
  ["Builds", "Websites, apps, AI & workflows"],
  ["Works with", "Startups, founders & businesses"],
];

const CAPABILITIES = [
  {
    title: "Web Design & Development",
    body: "Modern, responsive business websites, landing pages, custom dashboards and web applications with sharp UI/UX implementation and frontend engineering.",
    tags: ["React", "TypeScript", "Tailwind CSS", "UI/UX"],
  },
  {
    title: "Software & App Development",
    body: "Custom web applications, SaaS products, API integrations, Python and FastAPI backends, and clean database-driven application workflows.",
    tags: ["Python", "FastAPI", "SaaS & APIs", "Databases"],
  },
  {
    title: "AI Development",
    body: "AI chatbots, intelligent assistants, LLM integrations, RAG applications and AI-powered business tools orchestrated with modern cloud or local models.",
    tags: ["LangChain", "LangGraph", "RAG & Vector DBs", "Local LLMs"],
  },
  {
    title: "Business Automation",
    body: "End-to-end n8n workflow automation, WhatsApp chatbot integrations, CRM and third-party API connections, plus automated order processing, alerts and reporting.",
    tags: ["n8n", "WhatsApp Bots", "CRM Integrations", "Order Workflows"],
  },
];

const TOOLBOX = [
  "React",
  "TypeScript",
  "Next.js",
  "Tailwind CSS",
  "Python",
  "FastAPI",
  "LangChain",
  "LangGraph",
  "RAG",
  "Vector DBs",
  "n8n",
  "WhatsApp API",
  "Three.js",
  "Supabase",
  "GSAP",
];

export function About() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);

  // the sheet rises over the sky, its top corners flattening as it takes the screen,
  // and the statement lights up word by word as you read
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = document.documentElement.classList.contains("reduced");
    let ctx: gsap.Context | null = null;
    const stop = whenIntroDone(() => {
      ctx = gsap.context(() => {
        if (reduced) return;
        gsap.fromTo(
          el,
          { "--r": "56px" },
          { "--r": "0px", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true } },
        );
        gsap.to(".lit-word", {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: ".about-statement", start: "top 80%", end: "bottom 40%", scrub: 0.6 },
        });
      }, el);
    });
    return () => {
      stop();
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={ref}
      id="about"
      className="paper relative z-10 rounded-t-[var(--r)] pb-24 sm:pb-36"
      style={{ "--r": "56px" } as React.CSSProperties}
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        {/* ---------------------------------------------------------------- header */}
        <div className="flex items-center justify-between pt-8 sm:pt-12">
          <SectionLabel n="01">About</SectionLabel>
          <p className="label hidden text-[var(--muted)] sm:block">Full-Stack · AI · Automation</p>
        </div>
        <div className="hairline mt-5" data-rule />

        {/* ---------------------------------------------------------------- statement */}
        <h2 className="about-statement mt-14 max-w-[15em] text-[clamp(2.1rem,5.6vw,5.4rem)] font-semibold leading-[1.02] tracking-[-0.048em] sm:mt-24">
          {STATEMENT_A.map((w, i) => (
            <span key={`a${i}`} className="lit-word">
              {w}{" "}
            </span>
          ))}
          <span className="lit-word inline-face" aria-hidden="true">
            <img src="/anirudh-3d-avatar.png" alt="" />
          </span>
          <span className="lit-word">— </span>
          {STATEMENT_B.map((w, i) => (
            <span key={`b${i}`} className={`lit-word ${i >= STATEMENT_B.length - 5 ? "text-[var(--blue)]" : ""}`}>
              {w}{" "}
            </span>
          ))}
        </h2>

        {/* ---------------------------------------------------------------- portrait + bio */}
        <div className="mt-20 grid gap-10 sm:mt-32 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <figure
              className="group relative aspect-square overflow-hidden rounded-[28px] bg-[linear-gradient(180deg,#3f8ae0_0%,#7db8f0_55%,#cfe6fb_100%)] shadow-[0_28px_60px_-34px_rgba(11,27,51,0.35)] sm:aspect-[4/5] lg:sticky lg:top-28"
              data-fade
            >
              <div className="absolute inset-0 bg-[radial-gradient(60%_40%_at_75%_12%,rgba(255,250,230,0.55),transparent_70%),radial-gradient(50%_30%_at_15%_70%,rgba(255,255,255,0.5),transparent_70%)] transition-opacity duration-700 group-hover:opacity-90" />
              <div className="absolute inset-x-0 bottom-0 h-[88%]">
                <img
                  src="/anirudh-3d-avatar.png"
                  alt="3D illustrated portrait of Anirudh"
                  className="absolute bottom-0 left-1/2 w-[64%] max-w-[300px] -translate-x-1/2 object-contain object-bottom transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  data-parallax="5"
                />
              </div>
              <figcaption className="absolute inset-x-4 top-4 flex items-start justify-between text-white">
                <span className="label rounded-full bg-white/20 px-3 py-2 backdrop-blur-md">Anirudh Galagali</span>
                <span className="label rounded-full bg-white/20 px-3 py-2 backdrop-blur-md">
                  BLR <IstClock />
                </span>
              </figcaption>
              <div className="absolute inset-x-4 bottom-4 flex items-center gap-2.5 rounded-2xl bg-white/80 px-4 py-3 text-[13.5px] font-medium text-[var(--night)] backdrop-blur-xl">
                <span className="live-dot" aria-hidden="true" />
                Open to new projects
              </div>
            </figure>
          </div>

          <div className="flex flex-col lg:col-span-7 lg:pt-4">
            <p className="label text-[var(--muted)]" data-fade>
              My approach
            </p>
            <p
              className="mt-6 text-[clamp(1.35rem,2.2vw,1.95rem)] font-medium leading-[1.3] tracking-[-0.025em] text-balance"
              data-split
            >
              I focus on understanding the actual problem before choosing the technology — delivering clean, reliable and maintainable solutions rather than overcomplicated&nbsp;builds.
            </p>
            <p className="mt-8 max-w-[36em] text-[17px] leading-[1.7] text-[var(--muted)]" data-fade>
              I help startups, entrepreneurs and businesses turn ideas into functional websites, custom applications and
              intelligent automation systems. Whether you need a new website, an AI-powered tool or an automated business
              workflow, I&apos;d be happy to help bring your idea to&nbsp;life.
            </p>

            <dl className="mt-14 grid grid-cols-1 border-t border-[var(--line)] sm:grid-cols-2" data-stagger>
              {FACTS.map(([k, v]) => (
                <div
                  key={k}
                  className="border-b border-[var(--line)] py-5 transition-colors duration-300 hover:bg-black/[0.015] sm:odd:pr-6 sm:even:border-l sm:even:pl-6"
                >
                  <dt className="label text-[var(--muted)]">{k}</dt>
                  <dd className="mt-2 text-[18px] font-medium tracking-[-0.015em]">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-12 flex flex-wrap gap-3" data-fade>
              <Link href="/contact" className="btn-night" data-cursor-label="Say hi">
                Start a conversation <ArrowUpRight size={17} />
              </Link>
              <a
                href="https://linkedin.com/in/anirudh-galagali"
                target="_blank"
                rel="noreferrer"
                className="chip !px-5 !py-[1.05rem] !text-[15px] !font-semibold"
              >
                LinkedIn <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------------- capabilities */}
        <div className="mt-28 sm:mt-44">
          <div className="flex items-end justify-between gap-6">
            <h3 className="display text-[clamp(2.6rem,7vw,6.5rem)]" data-split>
              What I can help with
            </h3>
            <p className="label mb-3 hidden max-w-[22em] text-right leading-[1.6] text-[var(--muted)] md:block" data-fade>
              Four disciplines, one person. Hover a row for the detail.
            </p>
          </div>
          <ul className="mt-10 border-t border-[var(--night)]">
            {CAPABILITIES.map((c, i) => (
              <li key={c.title} className="cap-row border-b border-[var(--line)]" data-fade>
                <div tabIndex={0} className="grid grid-cols-12 items-start gap-4 py-7 outline-none sm:py-9">
                  <span className="label col-span-2 pt-3 text-[var(--muted)] sm:col-span-1">0{i + 1}</span>
                  <div className="col-span-9 sm:col-span-10">
                    <p className="cap-title text-[clamp(1.9rem,4.6vw,4rem)] font-semibold leading-none tracking-[-0.045em]">
                      {c.title}
                    </p>
                    <div className="cap-body">
                      <div>
                        <div className="grid gap-6 pt-6 md:grid-cols-[1.3fr_1fr] md:gap-12">
                          <p className="max-w-[34em] text-[17px] leading-[1.65] text-[var(--muted)]">{c.body}</p>
                          <ul className="flex flex-wrap content-start gap-2">
                            {c.tags.map((t) => (
                              <li key={t} className="chip !py-1.5 !text-[13px]">
                                {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                  <span className="col-span-1 flex justify-end pt-2">
                    <Plus className="cap-plus h-6 w-6 sm:h-8 sm:w-8" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ---------------------------------------------------------------- toolbox marquee */}
      <div className="mt-24 sm:mt-36" data-fade>
        <p className="label mx-auto mb-6 max-w-[1440px] px-5 text-[var(--muted)] sm:px-10">Toolbox</p>
        <div className="marquee border-y border-[var(--line)] py-6 sm:py-8" aria-label={TOOLBOX.join(", ")}>
          {[0, 1].map((k) => (
            <div key={k} className="marquee__track" aria-hidden={k === 1}>
              {TOOLBOX.map((t) => (
                <span
                  key={t}
                  className="flex items-center whitespace-nowrap text-[clamp(1.8rem,4vw,3.4rem)] font-semibold tracking-[-0.04em]"
                >
                  <span className="px-6 sm:px-10">{t}</span>
                  <span className="text-[0.5em] text-[var(--blue)]" aria-hidden="true">
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------------------------------------------------------------- where next: the card's two doors */}
      <div className="mx-auto mt-24 max-w-[1440px] px-5 sm:mt-36 sm:px-10">
        <SectionLabel n="→">Where next</SectionLabel>
        <div className="mt-6 grid overflow-hidden rounded-[28px] border border-[var(--line)] md:grid-cols-2">
          {[
            { href: "/work", k: "Selected work", t: "See what I've built", n: "05 projects" },
            { href: "/contact", k: "Contact", t: "Let's discuss your project", n: "Bengaluru · Remote" },
          ].map((d, i) => (
            <Link
              key={d.href}
              href={d.href}
              data-cursor-label={i === 0 ? "View work" : "Let's talk"}
              className={`fill-link group flex min-h-[260px] flex-col justify-between p-7 sm:min-h-[340px] sm:p-10 ${
                i === 0 ? "border-b border-[var(--line)] md:border-b-0 md:border-r" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="label opacity-60">{d.k}</span>
                <span className="label opacity-60">{d.n}</span>
              </div>
              <div className="flex items-end justify-between gap-6">
                <span className="text-[clamp(2.2rem,4.6vw,4.4rem)] font-semibold leading-[0.95] tracking-[-0.05em]">
                  {d.t}
                </span>
                <span className="fill-arrow inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-current sm:h-16 sm:w-16">
                  <ArrowUpRight size={26} strokeWidth={1.6} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
