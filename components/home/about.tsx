"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import { useReveals } from "@/components/motion/use-reveals";
import { Atmosphere } from "@/components/motion/atmosphere";
import { Career } from "@/components/home/career";
import { CapabilityGlyph } from "@/components/home/capability-glyph";
import { TinyMachine } from "@/components/home/tiny-machine";
import { Toolbox } from "@/components/home/toolbox";
import { WorkLayers } from "@/components/home/work-layers";
import { ScrollText } from "@/components/ui/text-scroll-animation";
import { SectionLabel } from "@/components/site-layout";
import { whenBelowReady } from "@/components/experience/lifecycle";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

// the card beside it says the name
const STATEMENT_A = "Full-Stack Developer and AI Engineer".split(" ");
const STATEMENT_B =
  "building digital products, intelligent applications and technology-driven business solutions.".split(
    " ",
  );
const MINDSET =
  "From understanding how things break to figuring out how they can work better, I bring a problem-first mindset to everything I build.".split(
    " ",
  );

const FACTS = [
  ["Based in", "Bengaluru, India"],
  ["Role", "Full-Stack, AI, Automation & QA"],
  ["Builds", "Websites, apps, AI & workflows"],
  ["Works with", "Startups, founders & businesses"],
];

const CAPABILITIES: { title: string; body: string; tags: string[]; qa?: { title: string; body: string } }[] = [
  {
    title: "Web Design & Development",
    body: "Modern, responsive business websites, landing pages, custom dashboards and web applications with sharp UI/UX implementation and frontend engineering.",
    tags: ["React", "TypeScript", "Tailwind CSS", "UI/UX"],
  },
  {
    title: "Software Development",
    body: "Desktop software, SaaS products, API integrations, Python and FastAPI backends, and clean database-driven workflows.",
    tags: ["Python", "FastAPI", "Electron", "SaaS & APIs", "Databases"],
    qa: {
      title: "Software QA",
      body: "Three years as a Software Test Engineer, automating regression tests and checking 4G LTE systems end to end. I bring the same care to every build, so problems are found before customers see them.",
    },
  },
  {
    title: "App Development",
    body: "Mobile apps from first sketch to a working build: friendly design, sign-in, notifications, and data that still works when the internet doesn’t.",
    tags: ["React Native", "Expo", "Android", "Supabase"],
    qa: {
      title: "App QA",
      body: "The same tester’s eye on every screen: real-phone testing, different screen sizes, slow or no internet, and a full re-check before each release.",
    },
  },
  {
    title: "AI Development",
    body: "AI chatbots, intelligent assistants, LLM integrations, RAG applications and AI-powered business tools orchestrated with modern cloud or local models.",
    tags: ["LangChain", "LangGraph", "RAG & Vector DBs", "Local LLMs"],
  },
  {
    title: "Automation",
    body: "Automations that take repetitive work off your team: social media posting, WhatsApp replies and orders, and n8n workflows that connect the tools you already use.",
    tags: ["Social Media Automation", "WhatsApp Automation", "n8n Workflows", "API Integrations"],
  },
  {
    title: "Business Growth & Support",
    body: "Practical technology support for growing businesses: choosing the right tools, setting up CRMs and dashboards, improving daily operations and staying on after launch as your needs change.",
    tags: ["Tech Consulting", "CRM Setup", "Dashboards & Reports", "Ongoing Support"],
  },
];

export function About() {
  const ref = useRef<HTMLDivElement>(null);
  useReveals(ref);

  // the sheet rises over the landscape, its top corners flattening as it takes the screen,
  // and the statement lights up word by word as you read
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = document.documentElement.classList.contains("reduced");
    let ctx: gsap.Context | null = null;
    const stop = whenBelowReady(() => {
      ctx = gsap.context(() => {
        if (reduced) return;
        gsap.fromTo(
          "#about",
          { "--r": "56px" },
          {
            "--r": "0px",
            ease: "none",
            scrollTrigger: { trigger: "#about", start: "top bottom", end: "top top", scrub: true },
          },
        );
        // …and its lower edge curls as it lifts off the toolbox
        gsap.fromTo(
          "#about",
          { "--rb": "0px" },
          {
            "--rb": "56px",
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: "#about", start: "bottom bottom", end: "bottom 70%", scrub: true },
          },
        );
        gsap.fromTo(
          ".sheet-2",
          { "--r": "56px" },
          {
            "--r": "0px",
            ease: "none",
            scrollTrigger: { trigger: ".sheet-2", start: "top 40%", end: "top top", scrub: true },
          },
        );
        // drawings start drawing when their row arrives
        gsap.utils
          .toArray<HTMLElement>(".cap-row")
          .forEach((row) =>
            ScrollTrigger.create({ trigger: row, start: "top 86%", once: true, onEnter: () => row.classList.add("is-in") }),
          );
        gsap.to(".lit-word", {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: ".about-statement", start: "top 80%", end: "bottom 62%", scrub: 0.6 },
        });
      }, el);
    });
    return () => {
      stop();
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={ref} className="relative z-10">
      <section
        id="about"
        data-nav-section="About"
        data-air="morning"
        className="sheet has-air z-[2] pb-20 sm:pb-28"
        style={{ "--r": "56px" } as React.CSSProperties}
      >
        <Atmosphere />
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          {/* ---------------------------------------------------------------- header */}
          <div className="flex items-center justify-between pt-8 sm:pt-12">
            <SectionLabel n="01">About</SectionLabel>
            <p className="label hidden text-[var(--muted)] sm:block">Full-Stack · AI · Automation</p>
          </div>
          <div className="hairline mt-5" data-rule />

          {/* ---------------------------------------------------------------- the card, and all the words on one edge beside it */}
          <div className="mt-10 grid gap-12 sm:mt-16 lg:mt-[4.5rem] lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5" data-fade>
              <Career />
            </div>

            <div className="flex flex-col lg:col-span-7">
              <div className="about-statement">
                <h2 className="text-balance text-[clamp(2.1rem,3.2vw,3.9rem)] font-semibold leading-[1.07] tracking-[-0.045em] sm:max-lg:text-[5.4vw]">
                  {STATEMENT_A.map((w, i) => (
                    <span key={`a${i}`} className="lit-word">
                      {/* hyphenated words stay in one piece */}
                      <span className="whitespace-nowrap">{w}</span>{" "}
                    </span>
                  ))}
                  <span className="lit-word inline-pill">
                    <TinyMachine />
                  </span>
                  {STATEMENT_B.map((w, i) => (
                    <span key={`b${i}`} className={`lit-word ${i >= STATEMENT_B.length - 3 ? "text-[var(--blue)]" : ""}`}>
                      <span className="whitespace-nowrap">{w}</span>{" "}
                    </span>
                  ))}
                </h2>
                <p className="mt-7 max-w-[31em] text-pretty text-[clamp(1.15rem,1.25vw,1.35rem)] font-medium leading-[1.45] tracking-[-0.018em] text-[var(--ink-2)] sm:mt-8">
                  {MINDSET.map((w, i) => (
                    <span key={i} className="lit-word">
                      <span className="whitespace-nowrap">{w}</span>{" "}
                    </span>
                  ))}
                </p>
              </div>

              <div className="hairline my-12 sm:my-16" data-rule data-air="calm" />

              <p className="label text-[var(--muted)]" data-fade>
                My approach
              </p>
              <p
                className="mt-6 text-[clamp(1.35rem,2.2vw,1.95rem)] font-medium leading-[1.3] tracking-[-0.025em] text-balance"
                data-split
              >
                I focus on understanding the actual problem before choosing the technology — delivering clean, reliable and
                maintainable solutions rather than overcomplicated&nbsp;builds.
              </p>
              <p className="mt-8 max-w-[36em] text-[17px] leading-[1.7] text-[var(--muted)]" data-fade>
                I help startups, entrepreneurs and businesses turn ideas into functional websites, custom applications and
                intelligent automation systems. Whether you need a new website, an AI-powered tool or an automated business
                workflow, I’d be happy to help bring your idea to&nbsp;life.
              </p>

              <dl className="mt-14 grid grid-cols-1 border-t border-[var(--line)] sm:grid-cols-2" data-stagger>
                {FACTS.map(([k, v]) => (
                  <div key={k} className="glow border-b border-[var(--line)] py-5 sm:odd:pr-6 sm:even:border-l sm:even:pl-6">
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
          <div className="mt-28 sm:mt-44" data-nav-section="What I do" data-air="wind">
            <div className="flex items-end justify-between gap-6">
              <h3 className="display text-[clamp(2.6rem,7vw,6.5rem)]">
                <ScrollText text="What I do" />
              </h3>
              <p className="cap-hint label mb-3 hidden max-w-[22em] text-right leading-[1.6] text-[var(--muted)] md:block" data-fade>
                Six disciplines, one person. Hover a row for the detail.
              </p>
            </div>
            <ul className="mt-10 border-t border-[var(--night)]">
              {CAPABILITIES.map((c, i) => (
                <li key={c.title} className="cap-row glow border-b border-[var(--line)]" data-fade>
                  <div tabIndex={0} className="grid grid-cols-12 items-start gap-4 py-7 outline-none sm:py-9">
                    <span className="label col-span-2 pt-3 text-[var(--muted)] sm:col-span-1">0{i + 1}</span>
                    <div className="relative col-span-9 sm:col-span-10">
                      <span className="absolute -top-5 right-6 hidden lg:block">
                        <CapabilityGlyph index={i} />
                      </span>
                      <p className="cap-title text-[clamp(1.9rem,4.6vw,4rem)] font-semibold leading-none tracking-[-0.045em]">
                        {c.title} {c.qa && <span className="cap-qa-tag">+ QA</span>}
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
                            {c.qa && (
                              <div className="cap-qa">
                                <Check size={18} strokeWidth={2.4} aria-hidden="true" />
                                <p>
                                  <b>{c.qa.title}</b> {c.qa.body}
                                </p>
                              </div>
                            )}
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
      </section>

      {/* ---------------------------------------------------------------- toolbox: a strip of the landscape between two sheets */}
      <Toolbox />

      <section
        className="sheet sheet-2 has-air z-[2] pb-32 pt-20 sm:pb-52 sm:pt-28"
        style={{ "--r": "56px" } as React.CSSProperties}
        data-air="dusk"
        data-nav-section="Selected work"
      >
        <Atmosphere />
        {/* ---------------------------------------------------------------- the work; the footer then asks for the next one */}
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <SectionLabel n="→">Selected work</SectionLabel>
          <div className="mt-8 sm:mt-12">
            <WorkLayers />
          </div>
        </div>
      </section>
    </div>
  );
}
