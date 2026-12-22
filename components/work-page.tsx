"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Layers,
  LayoutGrid,
  Maximize2,
  Pause,
  Play,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { SiteShell } from "@/components/site-layout";
import { PROJECTS, type ProjectData } from "@/lib/projects";
import { useExperience } from "@/components/experience/experience";
import { Spot } from "@/components/experience/spot";
import { Magnetic } from "@/components/experience/magnetic";
import { ProjectVisual } from "@/components/project-visual";

const AUTOPLAY_MS = 6000;

const SLATE_MOTION = {
  enter: (d: number) => ({ opacity: 0, x: 76 * d, rotateY: -13 * d, scale: 0.94 }),
  center: { opacity: 1, x: 0, rotateY: 0, scale: 1 },
  exit: (d: number) => ({ opacity: 0, x: -76 * d, rotateY: 13 * d, scale: 0.94 }),
};

/** Rolling odometer digit pair for the project index. */
function OdometerIndex({ value }: { value: string }) {
  return (
    <span className="relative inline-flex h-[1.15em] overflow-hidden align-middle tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** 3D Interactive Project Slate built directly on Sky Glass tokens. */
function Project3DSlate({
  project,
  onOpenDetails,
}: {
  project: ProjectData;
  onOpenDetails: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const springConfig = { stiffness: 210, damping: 24, mass: 0.65 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateY = useTransform(smoothX, [0, 1], [-8.5, 8.5]);
  const rotateX = useTransform(smoothY, [0, 1], [8.5, -8.5]);
  const artX = useTransform(smoothX, [0, 1], [10, -10]);
  const artY = useTransform(smoothY, [0, 1], [8, -8]);
  const glareBg = useTransform(
    [smoothX, smoothY],
    ([x, y]) =>
      `radial-gradient(circle 340px at ${Number(x) * 100}% ${Number(y) * 100}%, rgba(255,255,255,0.75) 0%, transparent 65%)`,
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onOpenDetails}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenDetails();
        }
      }}
      role="button"
      tabIndex={0}
      data-cursor-label="Inspect ↗"
      aria-label={`Open ${project.title} architecture and case study`}
      className="group relative cursor-pointer rounded-[30px] outline-none [perspective:1400px] focus-visible:ring-2 focus-visible:ring-[#086bd9] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent"
    >
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="glass-strong relative overflow-hidden rounded-[30px] p-3.5 transition-shadow duration-500 group-hover:shadow-[0_54px_100px_-40px_rgba(12,38,72,0.62),inset_0_1px_0_#fff] sm:p-4"
      >
        {/* Browser chrome */}
        <div className="mb-3 flex items-center justify-between gap-2 px-1.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
          </div>

          <span className="truncate rounded-full border border-[#d4e4f5] bg-white/85 px-3 py-1 font-mono text-[10px] text-[#45688e]">
            <span className="text-[#086bd9]">anirudh.dev</span>/work/
            <b className="font-semibold text-[#0e2a4f]">{project.id}</b>
          </span>

          <span
            className="hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold sm:inline-flex"
            style={{
              backgroundColor: project.accentBg,
              color: project.accent,
              border: `1px solid ${project.accentBorder}`,
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: project.accent }} />
            {project.status}
          </span>
        </div>

        {/* Visual stage with parallax depth */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-[#0e2a4f]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]">
          <motion.div
            style={{ x: artX, y: artY }}
            className="absolute inset-[-3%] h-[106%] w-[106%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
          >
            <ProjectVisual id={project.id} />
          </motion.div>

          {/* specular glare */}
          <motion.div
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: glareBg }}
          />

          {/* inspect affordance */}
          <div className="btn-glass pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#0e2a4f] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
            <Maximize2 size={11} className="text-[#086bd9]" />
            <span>Deep Dive</span>
          </div>
        </div>

        {/* Footer caption */}
        <div className="mt-3.5 flex items-center justify-between px-1.5 text-[12px]">
          <span className="font-semibold tracking-[-0.01em] text-[#0e2a4f]">{project.title}</span>
          <span className="inline-flex items-center gap-1 font-medium text-[#3b6189] transition-colors group-hover:text-[#086bd9]">
            Inspect case study
            <ArrowUpRight size={13} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </motion.div>
    </div>
  );
}

/** Case Study & Architecture Deep-Dive Modal styled in Sky Glass. */
function ProjectModal({ project, onClose }: { project: ProjectData; onClose: () => void }) {
  const { lenis } = useExperience();
  useEffect(() => {
    lenis?.stop();
    return () => lenis?.start();
  }, [lenis]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        className="fixed inset-0 bg-[#0b2342]/48 backdrop-blur-md"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: "spring", damping: 28, stiffness: 280 }}
        data-lenis-prevent
        className="glass-strong relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[32px] bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(243,248,255,0.94))] p-6 shadow-[0_48px_100px_-30px_rgba(10,32,64,0.45)] sm:p-8"
      >
        <button
          onClick={onClose}
          type="button"
          aria-label="Close case study"
          className="btn-glass sticky top-0 z-20 float-right inline-flex h-10 w-10 items-center justify-center rounded-full text-[#31547c] hover:text-[#0e2a4f]"
        >
          <X size={17} />
        </button>

        {/* Badges */}
        <div className="mb-4 flex flex-wrap items-center gap-2 pr-12">
          <span
            className="rounded-full px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]"
            style={{
              backgroundColor: project.accentBg,
              color: project.accent,
              border: `1px solid ${project.accentBorder}`,
            }}
          >
            Case {project.number}
          </span>
          <span className="rounded-full border border-[#d3e3f4] bg-white/80 px-3 py-1 text-[11px] font-medium text-[#3b6189]">
            {project.category}
          </span>
          <span className="rounded-full border border-[#cfe5d8] bg-[#f1faf5] px-3 py-1 text-[11px] font-semibold text-[#177046]">
            {project.status}
          </span>
        </div>

        <h2
          id="modal-project-title"
          className="text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-[1.06] tracking-[-0.045em] text-[#0e2a4f]"
        >
          {project.title}
        </h2>
        <p className="mt-1.5 text-[15px] font-medium text-[#086bd9] sm:text-[16px]">{project.tagline}</p>

        {/* Visual Header */}
        <div className="mt-6 aspect-[16/9] w-full overflow-hidden rounded-[22px] border border-[#0e2a4f]/[0.08] shadow-[0_20px_40px_-24px_rgba(12,38,72,0.35)]">
          <ProjectVisual id={project.id} />
        </div>

        {/* Metrics */}
        <div className="my-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {project.metrics.map((m, i) => (
            <div
              key={i}
              className="rounded-2xl border border-[#d3e3f4] bg-white/85 p-4 shadow-[0_8px_22px_-16px_rgba(14,42,79,0.3)]"
            >
              <div
                className="text-[26px] font-semibold tracking-[-0.04em] tabular-nums"
                style={{ color: project.accent }}
              >
                {m.value}
              </div>
              <div className="mt-0.5 text-[12.5px] font-semibold text-[#0e2a4f]">{m.label}</div>
              <div className="mt-0.5 text-[11px] text-[#4f739a]">{m.hint}</div>
            </div>
          ))}
        </div>

        {/* Challenge & Solution */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#d6e5f5] bg-white/75 p-4.5">
            <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#456c95]">
              The Challenge
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.68] text-[#284a70]">{project.challenge}</p>
          </div>
          <div className="rounded-2xl border border-[#d6e5f5] bg-white/75 p-4.5">
            <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#456c95]">
              The Solution
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.68] text-[#284a70]">{project.solution}</p>
          </div>
        </div>

        {/* Architecture */}
        <div className="mt-6">
          <h3 className="mb-3 flex items-center gap-2 text-[13.5px] font-semibold tracking-[-0.015em] text-[#0e2a4f]">
            <Cpu size={15} className="text-[#086bd9]" />
            Systems &amp; Architecture Breakdown
          </h3>
          <ul className="space-y-2">
            {project.architecture.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-2xl border border-[#d6e5f5] bg-white/80 px-3.5 py-3 text-[13px] leading-[1.58] text-[#284a70]"
              >
                <span className="mt-0.5 font-mono text-[10px] font-semibold text-[#456c95] tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tech stack */}
        <div className="mt-6">
          <h3 className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#456c95]">
            Technologies &amp; Tools
          </h3>
          <div className="flex flex-wrap gap-2">
            {project.tech.map((t, idx) => (
              <span
                key={idx}
                className="rounded-full border border-[#cde0f3] bg-white/90 px-3 py-1 font-mono text-[11px] font-medium text-[#1b416c]"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#d6e5f5] pt-5 sm:flex-row">
          <p className="text-[12.5px] text-[#456c95]">
            Role: <strong className="font-semibold text-[#0e2a4f]">{project.role}</strong>
          </p>
          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              type="button"
              className="btn-glass inline-flex h-11 items-center rounded-full px-5 text-[13px] font-semibold"
            >
              Close
            </button>
            <Link
              href={`/contact?project=${project.id}`}
              className="btn-ink group inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-[13px] font-semibold"
            >
              Discuss project
              <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function WorkPage() {
  const [active, setActive] = useState(0);
  const [viewMode, setViewMode] = useState<"stage" | "grid">("stage");
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [modalProject, setModalProject] = useState<ProjectData | null>(null);

  const currentProject = PROJECTS[active % PROJECTS.length];
  const prevRef = useRef(0);
  const dirRef = useRef(1);
  if (active !== prevRef.current) {
    const n = PROJECTS.length;
    dirRef.current = (active - prevRef.current + n) % n <= n / 2 ? 1 : -1;
    prevRef.current = active;
  }
  const dir = dirRef.current;
  const dragged = useRef(false);

  // /work?p=<id> opens that project (linked from Home)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("p");
    const i = PROJECTS.findIndex((p) => p.id === id);
    if (i > 0) {
      prevRef.current = i;
      setActive(i);
    }
  }, []);

  // Auto-play timer
  useEffect(() => {
    if (!isAutoPlaying || viewMode === "grid" || modalProject) return;
    const interval = setInterval(() => {
      setActive((prev) => (prev + 1) % PROJECTS.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(interval);
  }, [isAutoPlaying, viewMode, modalProject]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modalProject) return;
      if (e.key === "ArrowRight") setActive((prev) => (prev + 1) % PROJECTS.length);
      else if (e.key === "ArrowLeft") setActive((prev) => (prev - 1 + PROJECTS.length) % PROJECTS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalProject]);

  return (
    <SiteShell>
      <div className="relative flex flex-1 flex-col justify-center pb-28 pt-2 sm:pt-4">
        {/* Eyebrow intro */}
        <div className="mb-6 flex flex-col items-center text-center sm:mb-8">
          <p className="eyebrow">
            <i /> Selected engineering &amp; product work
          </p>
        </div>

        {/* ===================== VIEW 1: SPATIAL STAGE ===================== */}
        {viewMode === "stage" && (
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Narrative column */}
            <div className="flex flex-col lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentProject.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  {/* Meta row */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] shadow-[0_6px_16px_-10px_rgba(14,42,79,0.4)] backdrop-blur-md"
                      style={{ color: currentProject.accent, border: `1px solid ${currentProject.accentBorder}` }}
                    >
                      <OdometerIndex value={String(active + 1).padStart(2, "0")} />
                      <span className="opacity-50">/ 0{PROJECTS.length}</span>
                      <span className="opacity-40">·</span>
                      <span>{currentProject.category}</span>
                    </span>

                    <span className="rounded-full border border-white/80 bg-white/60 px-3 py-1.5 text-[11.5px] font-medium text-[#31547c] backdrop-blur-sm">
                      {currentProject.role}
                    </span>
                  </div>

                  {/* Title & Tagline */}
                  <div>
                    <h1 className="text-[clamp(2.35rem,4.9vw,4.35rem)] font-semibold leading-[1] tracking-[-0.052em] text-[#0e2a4f]">
                      {currentProject.title}
                    </h1>
                    <p
                      className="mt-2.5 text-[15.5px] font-medium sm:text-[17px]"
                      style={{ color: currentProject.accent }}
                    >
                      {currentProject.tagline}
                    </p>
                  </div>

                  {/* Summary */}
                  <p className="max-w-[56ch] text-[14.5px] leading-[1.72] text-[#284a70] sm:text-[15.5px]">
                    {currentProject.summary}
                  </p>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    {currentProject.metrics.map((m, idx) => (
                      <div
                        key={idx}
                        className="glass-card rounded-2xl p-3 transition-transform duration-300 hover:-translate-y-0.5 sm:p-3.5"
                      >
                        <div
                          className="text-[19px] font-semibold tracking-[-0.035em] tabular-nums sm:text-[22px]"
                          style={{ color: currentProject.accent }}
                        >
                          {m.value}
                        </div>
                        <div className="mt-0.5 text-[11px] font-semibold text-[#0e2a4f] sm:text-[11.5px]">
                          {m.label}
                        </div>
                        <div className="mt-0.5 hidden text-[10px] text-[#4f739a] sm:block">{m.hint}</div>
                      </div>
                    ))}
                  </div>

                  {/* Highlights */}
                  <ul className="space-y-1.5 pt-0.5">
                    {currentProject.highlights.slice(0, 3).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[12.5px] font-medium leading-snug text-[#27496f] sm:text-[13px]">
                        <CheckCircle2 size={14} className="mt-0.5 shrink-0" style={{ color: currentProject.accent }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Tech pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {currentProject.tech.map((t, idx) => (
                      <span
                        key={idx}
                        className="rounded-full border border-[#c9def4] bg-white/75 px-3 py-1 font-mono text-[10.5px] font-medium text-[#1b416c]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Magnetic>
                      <Link
                        href={`/contact?project=${currentProject.id}`}
                        className="btn-ink group inline-flex h-12 items-center gap-2 rounded-full px-6 text-[13.5px] font-semibold"
                      >
                        Discuss this project
                        <ArrowUpRight size={15} className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </Link>
                    </Magnetic>
                    <button
                      type="button"
                      onClick={() => setModalProject(currentProject)}
                      className="btn-glass inline-flex h-12 items-center gap-2 rounded-full px-5 text-[13.5px] font-semibold"
                    >
                      <Layers size={14} className="text-[#086bd9]" />
                      View architecture
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Interactive 3D Slate */}
            <div className="lg:col-span-6 [perspective:1600px]">
              <AnimatePresence mode="wait" custom={dir}>
                <motion.div
                  key={currentProject.id}
                  custom={dir}
                  variants={SLATE_MOTION}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 170, damping: 24, mass: 0.85 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragStart={() => {
                    dragged.current = true;
                  }}
                  onDragEnd={(_, info) => {
                    const n = PROJECTS.length;
                    if (info.offset.x < -70 || info.velocity.x < -500) setActive((p) => (p + 1) % n);
                    else if (info.offset.x > 70 || info.velocity.x > 500) setActive((p) => (p - 1 + n) % n);
                    setTimeout(() => {
                      dragged.current = false;
                    }, 0);
                  }}
                  className="cursor-grab touch-pan-y active:cursor-grabbing"
                >
                  <Project3DSlate
                    project={currentProject}
                    onOpenDetails={() => {
                      if (!dragged.current) setModalProject(currentProject);
                    }}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* ===================== VIEW 2: 2x2 SPOTLIGHT GRID ===================== */}
        {viewMode === "grid" && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
            {PROJECTS.map((proj, idx) => (
              <motion.div
                key={proj.id}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              >
                <Spot className="glass-card group flex h-full flex-col justify-between overflow-hidden rounded-[28px] p-5 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1">
                  <div className="relative z-[1]">
                    <div className="mb-3.5 flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] tabular-nums"
                        style={{
                          backgroundColor: proj.accentBg,
                          color: proj.accent,
                          border: `1px solid ${proj.accentBorder}`,
                        }}
                      >
                        {proj.number} · {proj.category}
                      </span>
                      <span className="text-[11px] font-medium text-[#456c95]">{proj.status}</span>
                    </div>

                    {/* Visual thumbnail */}
                    <button
                      type="button"
                      onClick={() => setModalProject(proj)}
                      aria-label={`Inspect ${proj.title}`}
                      className="relative mb-4 block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[20px] border border-[#0e2a4f]/[0.08] text-left"
                    >
                      <div className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
                        <ProjectVisual id={proj.id} compact />
                      </div>
                      <span className="btn-glass absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-semibold text-[#0e2a4f]">
                        Inspect <ArrowUpRight size={11} className="text-[#086bd9]" />
                      </span>
                    </button>

                    <h3 className="text-[22px] font-semibold tracking-[-0.035em] text-[#0e2a4f]">{proj.title}</h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.62] text-[#365a82]">{proj.summary}</p>
                  </div>

                  <div className="relative z-[1] mt-5 border-t border-[#0e2a4f]/[0.07] pt-4">
                    <div className="mb-3.5 flex flex-wrap gap-1.5">
                      {proj.tech.slice(0, 4).map((t, tIdx) => (
                        <span
                          key={tIdx}
                          className="rounded-full border border-[#c9def4] bg-white/80 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#1b416c]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setModalProject(proj)}
                        className="hover-line inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#086bd9]"
                      >
                        View specs <ArrowRight size={13} />
                      </button>
                      <Link
                        href={`/contact?project=${proj.id}`}
                        className="btn-ink inline-flex h-9 items-center gap-1 rounded-full px-4 text-[12px] font-semibold"
                      >
                        Discuss <ArrowUpRight size={12} />
                      </Link>
                    </div>
                  </div>
                </Spot>
              </motion.div>
            ))}
          </div>
        )}

        {/* ===================== BOTTOM GLASS CONTROLLER DOCK ===================== */}
        <div className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-3 sm:bottom-7">
          <div className="glass-dock flex items-center gap-1.5 rounded-full p-1.5 sm:gap-2 sm:px-2.5 sm:py-2">
            {/* View Mode Toggle */}
            <div className="relative flex items-center rounded-full bg-[#0e2a4f]/[0.06] p-0.5">
              {(["stage", "grid"] as const).map((mode) => {
                const isOn = viewMode === mode;
                const Icon = mode === "stage" ? Layers : LayoutGrid;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={`relative flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12px] font-semibold transition-colors sm:px-3 ${
                      isOn ? "text-white" : "text-[#31547c] hover:text-[#0e2a4f]"
                    }`}
                    aria-pressed={isOn}
                    title={mode === "stage" ? "Stage view" : "Grid view"}
                  >
                    {isOn && (
                      <motion.span
                        layoutId="work-view-pill"
                        className="absolute inset-0 rounded-full bg-gradient-to-b from-[#173f6f] to-[#0d2749] shadow-[0_4px_12px_-4px_rgba(12,38,72,0.55)]"
                        transition={{ type: "spring", stiffness: 390, damping: 32 }}
                      />
                    )}
                    <Icon size={13} className="relative z-10" />
                    <span className="relative z-10 hidden capitalize sm:inline">{mode}</span>
                  </button>
                );
              })}
            </div>

            {viewMode === "stage" && (
              <>
                <div className="h-4 w-px bg-[#0e2a4f]/12" />

                <button
                  type="button"
                  onClick={() => setActive((prev) => (prev - 1 + PROJECTS.length) % PROJECTS.length)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#31547c] transition-colors hover:bg-[#0e2a4f]/[0.07] hover:text-[#0e2a4f]"
                  aria-label="Previous project"
                  title="Previous project (←)"
                >
                  <ArrowLeft size={14} />
                </button>

                {/* Project selector pills with autoplay fill */}
                <div className="flex items-center gap-1">
                  {PROJECTS.map((p, idx) => {
                    const isCurrent = active % PROJECTS.length === idx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActive(idx)}
                        className={`relative inline-flex items-center gap-1.5 overflow-hidden rounded-full px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
                          isCurrent ? "text-white" : "text-[#31547c] hover:bg-[#0e2a4f]/[0.06] hover:text-[#0e2a4f]"
                        }`}
                        aria-current={isCurrent ? "true" : undefined}
                      >
                        {isCurrent && (
                          <motion.span
                            layoutId="work-tab-pill"
                            className="absolute inset-0 rounded-full bg-gradient-to-b from-[#173f6f] to-[#0d2749] shadow-[0_6px_14px_-6px_rgba(12,38,72,0.6)]"
                            transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          />
                        )}
                        {isCurrent && isAutoPlaying && !modalProject && (
                          <motion.span
                            key={`prog-${active}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
                            className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#6eb6ff]"
                          />
                        )}
                        <span className="relative z-10 font-mono text-[10px] opacity-80 tabular-nums">{p.number}</span>
                        <span className="relative z-10 hidden md:inline">{p.title}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setActive((prev) => (prev + 1) % PROJECTS.length)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#31547c] transition-colors hover:bg-[#0e2a4f]/[0.07] hover:text-[#0e2a4f]"
                  aria-label="Next project"
                  title="Next project (→)"
                >
                  <ArrowRight size={14} />
                </button>

                <div className="hidden h-4 w-px bg-[#0e2a4f]/12 sm:block" />

                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((v) => !v)}
                  className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all sm:inline-flex ${
                    isAutoPlaying
                      ? "border-[#8dc5ff] bg-[#e9f4ff] text-[#086bd9]"
                      : "border-transparent text-[#456c95] hover:bg-[#0e2a4f]/[0.06] hover:text-[#0e2a4f]"
                  }`}
                  aria-pressed={isAutoPlaying}
                  title={isAutoPlaying ? "Pause auto-advance" : "Auto-advance projects"}
                >
                  {isAutoPlaying ? <Pause size={11} /> : <Play size={11} />}
                  <span>Auto</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Case study modal */}
        <AnimatePresence>
          {modalProject && <ProjectModal project={modalProject} onClose={() => setModalProject(null)} />}
        </AnimatePresence>
      </div>
    </SiteShell>
  );
}
