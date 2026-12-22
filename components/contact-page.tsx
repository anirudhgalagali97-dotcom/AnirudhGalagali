"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { EMAIL, IstClock, SOCIALS, SectionLabel, SiteShell } from "@/components/site-layout";
import { useReveals } from "@/components/motion/use-reveals";
import { Magnetic } from "@/components/experience/magnetic";

const TYPES = ["Website", "Web / SaaS app", "Mobile app", "AI / RAG system", "Business automation", "Not sure yet"];
const TIMELINES = ["ASAP", "1–3 months", "3+ months", "Just exploring"];

export default function ContactPage() {
  const ref = useRef<HTMLDivElement>(null);
  useReveals(ref);

  const [copied, setCopied] = useState(false);
  const [types, setTypes] = useState<string[]>([]);
  const [timeline, setTimeline] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      location.href = `mailto:${EMAIL}`;
    }
  };

  const toggle = (t: string) => setTypes((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));
  const valid = form.name.trim() && /\S+@\S+\.\S+/.test(form.email) && form.message.trim().length > 3;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    const subject = `New project: ${types.length ? types.join(", ") : "Hello"} — ${form.name}`;
    const body = [
      `Name: ${form.name}`,
      `Email: ${form.email}`,
      types.length ? `Interested in: ${types.join(", ")}` : null,
      timeline ? `Timeline: ${timeline}` : null,
      "",
      form.message,
    ]
      .filter((l) => l !== null)
      .join("\n");
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <SiteShell>
      <div ref={ref} className="mx-auto w-full max-w-[1440px] px-5 pb-28 pt-32 sm:px-10 sm:pb-40 sm:pt-40">
        <SectionLabel n="03">Contact</SectionLabel>

        <h1 className="display mt-8 text-[clamp(3.4rem,12.5vw,12rem)]" data-split>
          Let&apos;s make it <span className="text-[var(--blue)]">real.</span>
        </h1>

        <div className="mt-16 grid gap-16 sm:mt-24 lg:grid-cols-12 lg:gap-12">
          {/* ---------------------------------------------------------------- direct lines */}
          <aside className="lg:col-span-5">
            <p className="max-w-[26em] text-[19px] leading-[1.6] text-[var(--muted)]" data-fade>
              Whether you need a new website, a custom application, an AI-powered tool or an automated business workflow,
              let&apos;s discuss your project.
            </p>

            <div className="mt-12" data-fade="0.1">
              <p className="label text-[var(--muted)]">Email</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${EMAIL}`}
                  className="hover-line break-all text-[clamp(1.3rem,2.4vw,1.9rem)] font-semibold tracking-[-0.03em]"
                >
                  {EMAIL}
                </a>
                <button
                  type="button"
                  onClick={copy}
                  aria-label="Copy email address"
                  className="chip !h-10 !px-3.5 !py-0 !text-[13px]"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={copied ? "y" : "n"}
                      initial={{ y: 8, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -8, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? "Copied" : "Copy"}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>
            </div>

            <dl className="mt-12 grid grid-cols-2 border-t border-[var(--line)]" data-stagger>
              <div className="border-b border-[var(--line)] py-5 pr-4">
                <dt className="label text-[var(--muted)]">Based in</dt>
                <dd className="mt-2 font-medium">Bengaluru, India</dd>
              </div>
              <div className="border-b border-l border-[var(--line)] py-5 pl-5">
                <dt className="label text-[var(--muted)]">Local time</dt>
                <dd className="mt-2 font-medium">
                  <IstClock /> IST
                </dd>
              </div>
              <div className="border-b border-[var(--line)] py-5 pr-4">
                <dt className="label text-[var(--muted)]">Status</dt>
                <dd className="mt-2 inline-flex items-center gap-2 font-medium">
                  <span className="live-dot" aria-hidden="true" /> Available
                </dd>
              </div>
              <div className="border-b border-l border-[var(--line)] py-5 pl-5">
                <dt className="label text-[var(--muted)]">Works</dt>
                <dd className="mt-2 font-medium">Remote, worldwide</dd>
              </div>
            </dl>

            <ul className="mt-10 flex flex-wrap gap-2" data-fade>
              {SOCIALS.filter((s) => s.label !== "Email").map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="chip group">
                    {s.label}
                    <ArrowUpRight size={15} className="transition-transform duration-500 group-hover:rotate-45" />
                  </a>
                </li>
              ))}
            </ul>
          </aside>

          {/* ---------------------------------------------------------------- form */}
          <div className="lg:col-span-7" data-fade="0.15">
            <div className="relative overflow-hidden rounded-[32px] bg-white p-6 shadow-[0_40px_90px_-50px_rgba(11,27,51,0.35)] ring-1 ring-[var(--line)] sm:p-10">
              <AnimatePresence mode="wait" initial={false}>
                {sent ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -24 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="flex min-h-[480px] flex-col justify-between"
                  >
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--night)] text-[var(--paper)]">
                      <Check size={24} />
                    </span>
                    <div>
                      <p className="text-[clamp(2rem,4vw,3.2rem)] font-semibold leading-[1] tracking-[-0.045em]">
                        Your mail app should be open.
                      </p>
                      <p className="mt-4 max-w-[28em] text-[17px] leading-[1.6] text-[var(--muted)]">
                        Everything is filled in, just hit send. If nothing opened, write to {EMAIL} directly.
                      </p>
                      <button type="button" onClick={() => setSent(false)} className="label hover-line mt-8 text-[var(--night)]">
                        ← Back to the form
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={submit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -24 }}
                    transition={{ duration: 0.5 }}
                    noValidate
                  >
                    <fieldset>
                      <legend className="label text-[var(--muted)]">I&apos;m interested in</legend>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {TYPES.map((t) => (
                          <button key={t} type="button" aria-pressed={types.includes(t)} onClick={() => toggle(t)} className="chip">
                            {t}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <div className="mt-6 grid gap-2 sm:grid-cols-2 sm:gap-8">
                      <div className="field">
                        <input
                          id="name"
                          placeholder=" "
                          autoComplete="name"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                        <label htmlFor="name">Your name</label>
                      </div>
                      <div className="field">
                        <input
                          id="email"
                          type="email"
                          placeholder=" "
                          autoComplete="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                        <label htmlFor="email">Email address</label>
                      </div>
                    </div>
                    <div className="field mt-2">
                      <textarea
                        id="message"
                        rows={4}
                        placeholder=" "
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                      />
                      <label htmlFor="message">Tell me about the idea</label>
                    </div>

                    <fieldset className="mt-8">
                      <legend className="label text-[var(--muted)]">Timeline</legend>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {TIMELINES.map((t) => (
                          <button
                            key={t}
                            type="button"
                            aria-pressed={timeline === t}
                            onClick={() => setTimeline(timeline === t ? null : t)}
                            className="chip"
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
                      <p className="max-w-[20em] text-[13px] leading-[1.5] text-[var(--muted)]">
                        Opens your mail app with everything filled in. Nothing is stored on this site.
                      </p>
                      <Magnetic>
                        <button type="submit" className="btn-night" disabled={!valid}>
                          Send message <ArrowUpRight size={17} />
                        </button>
                      </Magnetic>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
