"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, Twitter, X } from "lucide-react";
import { SiteShell } from "@/components/site-layout";
import { Spot } from "@/components/experience/spot";
import { Magnetic } from "@/components/experience/magnetic";
import { whenIntroDone } from "@/components/experience/experience";
import { PROJECTS, type ProjectData } from "@/lib/projects";

export interface ContactSectionProps {
  title?: string;
  mainMessage?: string;
  contactEmail?: string;
  brandName?: string;
  socialLinks?: Array<{ id: string; name: string; iconSrc: string; href: string }>;
  onSubmit?: (data: { name: string; email: string; message: string; projectType: string[] }) => void;
}

const PROJECT_TYPES = [
  "Web Development",
  "Mobile App",
  "AI & Automation",
  "Software QA / Testing",
  "Product Prototyping",
  "Custom Software",
  "3D & Animation",
  "Technical Consulting",
  "Other",
];

const PROJECT_TYPE_MAP: Record<string, string[]> = {
  "nimma-tech-bro": ["AI & Automation", "Web Development"],
  "friendly-reminders": ["Mobile App", "Product Prototyping"],
  packetexpert: ["Software QA / Testing", "Custom Software"],
  "sonet-expert": ["Software QA / Testing", "Technical Consulting"],
};

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = { GitHub: Github, LinkedIn: Linkedin, X: Twitter };

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  textarea = false,
  required = true,
}: {
  id: string;
  label: string;
  value: string;
  type?: string;
  textarea?: boolean;
  required?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}) {
  const cls =
    "peer w-full rounded-2xl border border-[#d1e2f4] bg-white/85 px-4 pb-2.5 pt-6 text-[15px] text-[#0e2a4f] outline-none transition-[border-color,box-shadow,background-color] duration-300 placeholder:text-transparent focus:border-[#086bd9] focus:bg-white focus:shadow-[0_0_0_4px_rgba(8,107,217,0.12)]";
  return (
    <label htmlFor={id} className="relative block">
      {textarea ? (
        <textarea
          id={id}
          name={id}
          rows={4}
          placeholder={label}
          value={value}
          onChange={onChange}
          required={required}
          className={`${cls} resize-none`}
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          placeholder={label}
          value={value}
          onChange={onChange}
          required={required}
          className={cls}
        />
      )}
      <span className="pointer-events-none absolute left-4 top-2 text-[11px] font-semibold text-[#456c95] transition-all duration-300 peer-placeholder-shown:top-[1.05rem] peer-placeholder-shown:text-[14.5px] peer-placeholder-shown:font-medium peer-placeholder-shown:text-[#6686a9] peer-focus:top-2 peer-focus:text-[11px] peer-focus:font-semibold peer-focus:text-[#086bd9]">
        {label}
      </span>
    </label>
  );
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  title = "Let's build\nsomething\namazing\ntogether!",
  mainMessage = "Have a project in mind or want to collaborate?",
  contactEmail = "",
  socialLinks = [],
  onSubmit,
}) => {
  const [formData, setFormData] = useState({ name: "", email: "", message: "", projectType: [] as string[] });
  const [refProject, setRefProject] = useState<ProjectData | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Consume /contact?project=<id> links from the Work page
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("project");
    if (!id) return;
    const match = PROJECTS.find((p) => p.id === id);
    if (!match) return;
    setRefProject(match);
    setFormData((prev) => ({
      ...prev,
      projectType: PROJECT_TYPE_MAP[match.id] ?? prev.projectType,
      message: prev.message || `I saw your work on ${match.title} and would love to discuss something similar.`,
    }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let ctx: gsap.Context | null = null;
    const stop = whenIntroDone(() => {
      ctx = gsap.context(() => {
        if (document.documentElement.classList.contains("reduced")) {
          gsap.set("[data-reveal], .mask-line > span", { opacity: 1, y: 0, yPercent: 0 });
          return;
        }
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.fromTo(".ct-eyebrow", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.9 }, 0.04)
          .fromTo(
            ".ct-title .mask-line > span",
            { y: 0, yPercent: 112, rotate: 2.2 },
            { y: 0, yPercent: 0, rotate: 0, duration: 1.25, stagger: 0.07 },
            0.08,
          )
          .fromTo(".ct-note", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.0 }, 0.48)
          .fromTo(
            ".ct-card",
            { opacity: 0, y: 64, rotateX: 12, scale: 0.97, transformPerspective: 1400 },
            { opacity: 1, y: 0, rotateX: 0, scale: 1, duration: 1.35 },
            0.28,
          )
          .fromTo(".ct-card .ct-stag", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.85, stagger: 0.05 }, 0.65);
      }, el);
    });
    return () => {
      stop();
      ctx?.revert();
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };
  const toggle = (t: string) =>
    setFormData((p) => ({
      ...p,
      projectType: p.projectType.includes(t) ? p.projectType.filter((x) => x !== t) : [...p.projectType, t],
    }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.(formData);
    const subject = refProject
      ? `Project enquiry (${refProject.title}) from ${formData.name}`
      : `Project enquiry from ${formData.name}`;
    const body = [
      `Hi Anirudh,`,
      ``,
      formData.message,
      ``,
      formData.projectType.length ? `Interested in: ${formData.projectType.join(", ")}` : "",
      ``,
      `${formData.name}`,
      `${formData.email}`,
    ]
      .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
      .join("\n");
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const lines = title.split("\n");

  return (
    <SiteShell>
      <div ref={ref} className="grid flex-1 items-center gap-12 py-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 xl:gap-24">
        {/* left: statement */}
        <div className="flex flex-col">
          <p className="ct-eyebrow eyebrow mb-7 self-start" data-reveal>
            <span className="live-dot" /> Available for new projects
          </p>
          <h1 className="ct-title text-[clamp(2.9rem,7.2vw,6.4rem)] font-semibold leading-[0.95] tracking-[-0.058em] text-[#0e2a4f]">
            {lines.map((line, i) => (
              <span key={i} className="block">
                <span className="mask-line">
                  <span className={line.toLowerCase().includes("amazing") ? "text-sheen" : undefined}>{line}</span>
                </span>
              </span>
            ))}
          </h1>
          <p className="ct-note mt-8 max-w-[42ch] text-[15.5px] leading-[1.7] text-[#2f537a] sm:text-[16.5px]" data-reveal>
            Tell me what you&apos;re imagining: an app, a website, an AI-powered workflow or a custom tool. I&apos;ll reply with honest next steps.
          </p>
        </div>

        {/* right: glass form */}
        <Spot className="ct-card glass-strong rounded-[32px] p-7 sm:p-9 md:p-10" data-reveal>
          <div className="relative z-[1]">
            <h2 className="ct-stag text-[24px] font-semibold leading-tight tracking-[-0.035em] text-[#0e2a4f] sm:text-[28px]">
              {mainMessage}
            </h2>

            <div className="ct-stag mt-6 flex flex-wrap items-center gap-2.5">
              <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-[#d1e2f4] bg-white/85 py-1.5 pl-3.5 pr-1.5 shadow-[0_4px_14px_-10px_rgba(14,42,79,0.28)]">
                <Mail size={15} className="shrink-0 text-[#086bd9]" />
                <a
                  href={`mailto:${contactEmail}`}
                  className="truncate text-[13.5px] font-semibold text-[#0e2a4f] transition-colors hover:text-[#086bd9]"
                >
                  {contactEmail}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label="Copy email address"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[#456c95] transition-colors hover:bg-[#eef5fd] hover:text-[#0e2a4f]"
                >
                  {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                </button>
              </div>
              <div className="flex items-center gap-2">
                {socialLinks.map((l) => {
                  const Icon = ICONS[l.name];
                  return (
                    <a
                      key={l.id}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={l.name}
                      className="btn-glass grid h-11 w-11 place-items-center rounded-2xl text-[#0e2a4f]"
                    >
                      {Icon ? <Icon size={16} /> : null}
                    </a>
                  );
                })}
              </div>
            </div>

            <AnimatePresence initial={false}>
              {refProject && !submitted && (
                <motion.div
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: "auto", marginTop: 18 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  className="overflow-hidden"
                >
                  <div
                    className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium"
                    style={{
                      backgroundColor: refProject.accentBg,
                      color: refProject.accent,
                      border: `1px solid ${refProject.accentBorder}`,
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: refProject.accent }} />
                    <span>
                      Regarding <strong className="font-semibold">{refProject.title}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setRefProject(null)}
                      aria-label="Clear referenced project"
                      className="ml-0.5 rounded-full p-0.5 opacity-70 transition-opacity hover:opacity-100"
                    >
                      <X size={12} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              {submitted ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ type: "spring", stiffness: 240, damping: 24 }}
                  className="mt-8 rounded-[24px] border border-[#cfe2f6] bg-gradient-to-b from-white to-[#eef6ff] p-7 text-center"
                >
                  <motion.span
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.08 }}
                    className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gradient-to-b from-[#173f6f] to-[#0d2749] text-white shadow-[0_14px_26px_-10px_rgba(12,38,72,0.7)]"
                  >
                    <Check size={24} />
                  </motion.span>
                  <h3 className="mt-5 text-[20px] font-semibold tracking-[-0.03em] text-[#0e2a4f]">
                    Your message is ready to send
                  </h3>
                  <p className="mx-auto mt-2 max-w-[36ch] text-[14px] leading-relaxed text-[#3f648d]">
                    Your mail app opened with everything filled in, {formData.name || "friend"}. Hit send there and I&apos;ll get back to you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setRefProject(null);
                      setFormData({ name: "", email: "", message: "", projectType: [] });
                    }}
                    className="btn-glass mt-6 inline-flex h-11 items-center rounded-full px-5 text-[13px] font-semibold"
                  >
                    Write another message
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={handleSubmit} exit={{ opacity: 0, y: -10 }} className="mt-7 space-y-4">
                  <div className="ct-stag grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field id="name" label="Your name" value={formData.name} onChange={handleChange} />
                    <Field id="email" label="Email" type="email" value={formData.email} onChange={handleChange} />
                  </div>
                  <div className="ct-stag">
                    <Field
                      id="message"
                      label="Tell me about your project, idea or question"
                      textarea
                      value={formData.message}
                      onChange={handleChange}
                    />
                  </div>
                  <fieldset className="ct-stag pt-1">
                    <legend className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#456c95]">
                      I&apos;m interested in
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {PROJECT_TYPES.map((t) => {
                        const on = formData.projectType.includes(t);
                        return (
                          <motion.button
                            key={t}
                            type="button"
                            onClick={() => toggle(t)}
                            aria-pressed={on}
                            whileTap={{ scale: 0.94 }}
                            animate={{
                              backgroundColor: on ? "#0e2a4f" : "rgba(255,255,255,0.84)",
                              color: on ? "#ffffff" : "#1f4570",
                              borderColor: on ? "#0e2a4f" : "#cde0f3",
                            }}
                            transition={{ type: "spring", stiffness: 400, damping: 28 }}
                            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12.5px] font-medium"
                          >
                            <AnimatePresence initial={false}>
                              {on && (
                                <motion.span
                                  initial={{ width: 0, opacity: 0 }}
                                  animate={{ width: 14, opacity: 1 }}
                                  exit={{ width: 0, opacity: 0 }}
                                  className="inline-flex overflow-hidden"
                                >
                                  <Check size={13} />
                                </motion.span>
                              )}
                            </AnimatePresence>
                            {t}
                          </motion.button>
                        );
                      })}
                    </div>
                  </fieldset>
                  <div className="ct-stag pt-3">
                    <Magnetic className="block w-full">
                      <button
                        type="submit"
                        className="btn-ink group inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl text-[15px] font-semibold"
                      >
                        Send message
                        <ArrowUpRight size={17} className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </button>
                    </Magnetic>
                    <p className="mt-3 text-center text-[12px] text-[#4f739a]">
                      Opens your mail app with the message ready. No forms stored anywhere.
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Spot>
      </div>
    </SiteShell>
  );
};

export default ContactSection;
