"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import type { ProjectData } from "@/lib/projects";
import { ProjectVisual } from "@/components/project-visual";

/** A project as a refined glass "slate": crisp browser chrome, vector UI preview with depth, pointer tilt + glare. */
export function WorkSlate({ project, index, total }: { project: ProjectData; index: number; total: number }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current,
      card = inner.current;
    if (!el || !card || !matchMedia("(pointer: fine)").matches || document.documentElement.classList.contains("reduced")) return;
    const rx = gsap.quickTo(card, "rotateX", { duration: 0.65, ease: "power3.out" });
    const ry = gsap.quickTo(card, "rotateY", { duration: 0.65, ease: "power3.out" });
    const art = card.querySelector<HTMLElement>(".slate-art");
    const ax = art ? gsap.quickTo(art, "x", { duration: 0.85, ease: "power3.out" }) : null;
    const ay = art ? gsap.quickTo(art, "y", { duration: 0.85, ease: "power3.out" }) : null;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      rx(-y * 8.5);
      ry(x * 10);
      ax?.(-x * 10);
      ay?.(-y * 8);
      card.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
      card.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
      card.style.setProperty("--go", "1");
    };
    const leave = () => {
      rx(0);
      ry(0);
      ax?.(0);
      ay?.(0);
      card.style.setProperty("--go", "0");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <Link
      ref={ref}
      href={`/work?p=${project.id}`}
      className="slate group block shrink-0 [perspective:1400px]"
      aria-label={`${project.title}: ${project.tagline}. Open case study.`}
    >
      <div
        ref={inner}
        className="glass-strong relative overflow-hidden rounded-[28px] p-3 transition-shadow duration-500 [transform-style:preserve-3d] group-hover:shadow-[0_52px_96px_-38px_rgba(12,38,72,0.62),inset_0_1px_0_#fff] sm:p-3.5"
        style={{ ["--go" as string]: 0 }}
      >
        {/* chrome */}
        <div className="mb-3 flex items-center justify-between gap-2 px-1.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
          </div>
          <span className="truncate rounded-full border border-[#d4e4f5] bg-white/80 px-3 py-1 font-mono text-[10px] text-[#45688e]">
            <span className="text-[#086bd9]">anirudh.dev</span>/work/<b className="font-semibold text-[#0e2a4f]">{project.id}</b>
          </span>
          <span
            className="hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold sm:inline-flex"
            style={{ background: project.accentBg, color: project.accent, border: `1px solid ${project.accentBorder}` }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: project.accent }} />
            {project.status}
          </span>
        </div>

        {/* landscape-native product visual with depth */}
        <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] border border-[#0e2a4f]/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]">
          <div className="slate-art absolute inset-[-2%] h-[104%] w-[104%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]">
            <ProjectVisual id={project.id} />
          </div>
          <div
            className="pointer-events-none absolute inset-0 mix-blend-soft-light transition-opacity duration-300"
            style={{
              opacity: "var(--go)",
              background: "radial-gradient(circle 340px at var(--gx,50%) var(--gy,50%), rgba(255,255,255,0.85), transparent 60%)",
            }}
          />
        </div>

        {/* caption */}
        <div className="flex items-end justify-between gap-4 px-2 pb-1.5 pt-4">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] tabular-nums" style={{ color: project.accent }}>
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} · {project.category}
            </p>
            <h3 className="mt-1.5 text-[clamp(1.35rem,2.1vw,1.85rem)] font-semibold leading-[1.1] tracking-[-0.04em] text-[#0e2a4f]">
              {project.title}
            </h3>
            <p className="mt-1 text-[13.5px] leading-snug text-[#3d6189]">{project.tagline}</p>
          </div>
          <span className="btn-ink inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
            <ArrowUpRight size={17} className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
