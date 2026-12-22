"use client";

import { Activity, Bot, Check, Cpu, Database, MessageCircle, Sparkles, Utensils } from "lucide-react";

type VisualProps = {
  id: string;
  compact?: boolean;
  className?: string;
};

/**
 * Crisp, landscape-native product preview compositions tailored to the 5 portfolio projects.
 * Sharp vector UI craft with Sky Glass restraint — zero cropped placeholder text.
 */
export function ProjectVisual({ id, compact = false, className = "" }: VisualProps) {
  switch (id) {
    case "fridzo":
      return <FridzoVisual compact={compact} className={className} />;
    case "cattleco":
      return <CattleCoVisual compact={compact} className={className} />;
    case "shreyas-instrument":
      return <ShreyasVisual compact={compact} className={className} />;
    case "nimmatechbro-web":
      return <WebPortfolioVisual compact={compact} className={className} />;
    case "ai-systems":
      return <AiSystemsVisual compact={compact} className={className} />;
    default:
      return <WebPortfolioVisual compact={compact} className={className} />;
  }
}

function FridzoVisual({ compact, className }: { compact: boolean; className: string }) {
  const items = [
    { name: "Spinach & coriander", state: "Use today", tag: "warn", done: false },
    { name: "Paneer block (200g)", state: "2 days left", tag: "soft", done: false },
    { name: "Planned: Palak Paneer", state: "Dinner", tag: "ok", done: true },
  ];
  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[linear-gradient(145deg,#ecfdf3_0%,#d9f7e6_52%,#e4f4ec_100%)] text-[#103323] ${className}`}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#34d399]/28 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-14 -left-10 h-44 w-44 rounded-full bg-[#86efac]/38 blur-3xl" />

      <div className={`relative z-10 flex h-full w-full flex-col justify-between ${compact ? "p-3.5" : "p-6 sm:p-8"}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/20 bg-white/80 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-emerald-800 backdrop-blur-md">
            <Utensils size={10} />
            Fridzo · Mobile App
          </span>
          <span className="rounded-full bg-emerald-700/10 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-emerald-800">
            Zero Waste
          </span>
        </div>

        <div className={`space-y-2 ${compact ? "my-2" : "my-4 max-w-[520px] self-center w-full"}`}>
          {items.map((item) => (
            <div
              key={item.name}
              className={`flex items-center justify-between gap-3 rounded-2xl border border-white/90 bg-white/85 shadow-[0_12px_26px_-16px_rgba(16,51,35,0.22),inset_0_1px_0_#fff] backdrop-blur-md ${compact ? "px-2.5 py-2" : "px-4 py-3"}`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`grid shrink-0 place-items-center rounded-full ${compact ? "h-4 w-4" : "h-5 w-5"} ${
                    item.done ? "bg-emerald-600 text-white" : "border border-emerald-400/60 bg-emerald-50"
                  }`}
                >
                  {item.done && <Check size={11} strokeWidth={2.8} />}
                </span>
                <p className={`truncate font-semibold tracking-[-0.015em] ${compact ? "text-[11px]" : "text-[13.5px]"} ${item.done ? "text-emerald-900/70" : "text-[#103323]"}`}>
                  {item.name}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold ${
                  item.tag === "warn"
                    ? "bg-amber-100 text-amber-800"
                    : item.tag === "ok"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-700"
                }`}
              >
                {item.state}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-emerald-900/70">
          <span>Fridge inventory</span>
          <span>Meal plan synced</span>
        </div>
      </div>
    </div>
  );
}

function CattleCoVisual({ compact, className }: { compact: boolean; className: string }) {
  const steps = ["WhatsApp", "CRM", "Order", "Payment"];
  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[linear-gradient(145deg,#092040_0%,#0f3568_52%,#1b5eb2_100%)] text-white ${className}`}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-sky-300/30 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }}
      />

      <div className={`relative z-10 flex h-full w-full flex-col justify-between ${compact ? "p-3.5" : "p-6 sm:p-8"}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-sky-100 backdrop-blur-md">
            <MessageCircle size={10} className="text-emerald-300" />
            CattleCo · Automation
          </span>
          <span className="font-mono text-[9.5px] text-emerald-300">● Workflow Active</span>
        </div>

        {/* chat bubble + n8n pipeline nodes */}
        <div className={`space-y-3 ${compact ? "my-1.5" : "my-4 max-w-[540px] self-center w-full"}`}>
          <div className={`rounded-2xl border border-white/18 bg-white/10 backdrop-blur-md ${compact ? "p-2.5" : "p-4"}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-sky-200/80">Incoming WhatsApp</p>
                <p className={`${compact ? "text-[11px]" : "text-[13.5px]"} mt-0.5 font-medium text-white`}>
                  &ldquo;Repeat last month&apos;s order &amp; send invoice&rdquo;
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-emerald-400/20 px-2 py-0.5 font-mono text-[8.5px] font-semibold text-emerald-200">
                AUTO
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-1.5">
            {steps.map((s, i) => (
              <div key={s} className="flex flex-1 items-center gap-1.5">
                <div className={`flex-1 rounded-xl border border-white/18 bg-white/[0.08] text-center font-mono font-semibold text-sky-50 ${compact ? "py-1.5 text-[8.5px]" : "py-2.5 text-[10px]"}`}>
                  {s}
                </div>
                {i < steps.length - 1 && <span className="h-px w-2 shrink-0 bg-sky-300/60" />}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-sky-100/75">
          <span>n8n Orchestration</span>
          <span>CRM + Payment Sync</span>
        </div>
      </div>
    </div>
  );
}

function ShreyasVisual({ compact, className }: { compact: boolean; className: string }) {
  const samples = [
    { id: "S1", val: "42.8 N", ok: true },
    { id: "S2", val: "43.4 N", ok: true },
    { id: "S3", val: "42.6 N", ok: true },
    { id: "AVG", val: "42.9 N", ok: true },
  ];
  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[linear-gradient(145deg,#082028_0%,#0c3642_55%,#0e5c68_100%)] text-white ${className}`}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-teal-300/24 blur-3xl" />

      <div className={`relative z-10 flex h-full w-full flex-col justify-between ${compact ? "p-3.5" : "p-6 sm:p-8"}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/30 bg-teal-300/12 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-teal-100">
            <Activity size={10} />
            Lab Force Indicator
          </span>
          <span className="rounded-full border border-emerald-300/40 bg-emerald-400/20 px-2.5 py-0.5 font-mono text-[9.5px] font-semibold text-emerald-200">
            PASS
          </span>
        </div>

        <div className={`space-y-2.5 ${compact ? "my-1.5" : "my-4 max-w-[560px] self-center w-full"}`}>
          <div className={`flex items-end justify-between rounded-2xl border border-white/15 bg-black/25 backdrop-blur-md ${compact ? "px-3 py-2" : "px-5 py-4"}`}>
            <div>
              <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-teal-200/75">Average Force Reading</p>
              <p className={`${compact ? "text-[22px]" : "text-[34px]"} font-semibold leading-none tracking-[-0.04em] text-white tabular-nums mt-1`}>
                42.9 <span className="text-[0.55em] font-medium text-teal-200">N</span>
              </p>
            </div>
            <div className="text-right font-mono text-[9.5px] text-teal-100/80">
              <p>Limit: 40.0 N min</p>
              <p className="text-emerald-300 mt-0.5">Saved · Ready to print</p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {samples.map((s) => (
              <div
                key={s.id}
                className={`rounded-xl border px-2 text-center font-mono ${compact ? "py-1.5" : "py-2.5"} ${
                  s.id === "AVG"
                    ? "border-teal-300/45 bg-teal-300/18 text-teal-50"
                    : "border-white/12 bg-white/[0.06] text-white/85"
                }`}
              >
                <p className="text-[8px] uppercase tracking-[0.1em] opacity-70">{s.id}</p>
                <p className={`${compact ? "text-[10px]" : "text-[12px]"} font-semibold tabular-nums`}>{s.val}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-teal-100/75">
          <span>Box · Paper · Fabric · Wire</span>
          <span>Certificate PDF</span>
        </div>
      </div>
    </div>
  );
}

function WebPortfolioVisual({ compact, className }: { compact: boolean; className: string }) {
  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[linear-gradient(145deg,#1d56a8_0%,#4b94e6_52%,#9ecdf7_100%)] text-white ${className}`}
    >
      <div className="pointer-events-none absolute right-[12%] top-[8%] h-40 w-40 rounded-full bg-[#fff9e2]/50 blur-3xl" />

      <div className={`relative z-10 flex h-full w-full flex-col justify-between ${compact ? "p-3.5" : "p-6 sm:p-8"}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-white/18 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md">
            <Sparkles size={10} />
            Web · 3D · Motion
          </span>
          <span className="font-mono text-[9.5px] text-white/90">React · Three.js</span>
        </div>

        {/* Floating glass card inside sky frame */}
        <div className={`mx-auto flex w-[82%] max-w-[440px] flex-col justify-between rounded-[20px] border border-white/60 bg-white/22 shadow-[0_24px_50px_-20px_rgba(11,27,51,0.45),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl ${compact ? "aspect-[1.68/1] p-3" : "aspect-[1.68/1] p-5 sm:p-6"}`}>
          <div className="flex items-center justify-between">
            <span className={`${compact ? "text-[12px]" : "text-[16px]"} font-bold tracking-[-0.05em] text-[#0b1b33]`}>
              anirudh<span className="text-[#086bd9]">.</span>
            </span>
            <span className="h-1.5 w-10 rounded-full bg-[#0b1b33]/18" />
          </div>
          <div>
            <p className={`${compact ? "text-[11px]" : "text-[16px]"} font-semibold leading-tight tracking-[-0.03em] text-[#0b1b33]`}>
              Interfaces built with craft, speed &amp; real depth.
            </p>
            <div className="mt-2 flex gap-1.5">
              {["React", "Three.js", "GSAP"].map((t) => (
                <span key={t} className="rounded-full bg-white/75 px-2 py-0.5 font-mono text-[8.5px] font-semibold text-[#0b1b33]">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-white/85">
          <span>NimmaTechBro &amp; Portfolio</span>
          <span>60fps WebGL</span>
        </div>
      </div>
    </div>
  );
}

function AiSystemsVisual({ compact, className }: { compact: boolean; className: string }) {
  const nodes = [
    { icon: Database, label: "Vector DB" },
    { icon: Cpu, label: "LangGraph" },
    { icon: Bot, label: "Assistant" },
  ];
  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[linear-gradient(145deg,#181038_0%,#2c1d63_52%,#5b3cc4_100%)] text-white ${className}`}
    >
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-violet-300/30 blur-3xl" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      <div className={`relative z-10 flex h-full w-full flex-col justify-between ${compact ? "p-3.5" : "p-6 sm:p-8"}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/30 bg-white/10 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-violet-100 backdrop-blur-md">
            <Bot size={10} />
            AI &amp; RAG Systems
          </span>
          <span className="font-mono text-[9.5px] text-violet-200">Python · LLMs</span>
        </div>

        <div className={`space-y-3 ${compact ? "my-1.5" : "my-4 max-w-[540px] self-center w-full"}`}>
          <div className="grid grid-cols-3 gap-2.5">
            {nodes.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className={`flex flex-col items-center justify-center rounded-2xl border border-white/18 bg-white/10 backdrop-blur-md ${compact ? "gap-1 py-2.5" : "gap-2 py-4"}`}
              >
                <Icon size={compact ? 14 : 19} className="text-violet-200" />
                <span className={`font-mono font-semibold text-white/95 ${compact ? "text-[9px]" : "text-[11px]"}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
          <div className={`rounded-2xl border border-white/15 bg-black/22 font-mono text-violet-100/90 ${compact ? "px-3 py-2 text-[9.5px]" : "px-4 py-3 text-[11.5px]"}`}>
            <span className="text-emerald-300">RAG&gt;</span> Retrieved 4 grounded chunks · Response ready
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.12em] text-violet-100/75">
          <span>Vortex · Smartify AI</span>
          <span>PakkaHisab</span>
        </div>
      </div>
    </div>
  );
}
