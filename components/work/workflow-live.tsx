"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot, Code2, CreditCard, FileText, Filter, GitBranch, MessageCircle, Pause, PenLine, Play, Send, Table2, Webhook,
  type LucideIcon,
} from "lucide-react";
import { CHAT, FLOWS, NODE_COUNT, RUN, type NodeKind } from "@/lib/cattleco-flow";

const ICON: Record<NodeKind, LucideIcon> = {
  whatsapp: MessageCircle, sheets: Table2, ai: Bot, code: Code2, branch: GitBranch, webhook: Webhook,
  razorpay: CreditCard, filter: Filter, edit: PenLine, pdf: FileText, handoff: Send,
};

/* canvas units: the wires (SVG) and the nodes (HTML) share this 1000 x 640 grid */
const W = 1000;
const ROW = 160;
const H = ROW * FLOWS.length;
const nx = (i: number) => 75 + i * 170;
const ny = (f: number) => f * ROW + 72;
const R = 27;

const runIndex = (flow: number, node: number) => RUN.findIndex((s) => s.flow === flow && s.node === node);

/** Every wire, with the run step that sends data down it (-1 = not used by the sample order). */
const WIRES = FLOWS.flatMap((f, fi) => {
  const y = ny(fi);
  const inner = f.nodes.slice(1).map((n, k) => {
    const i = k + 1;
    if (n.tool) {
      // agent tools hang off the agent, not off each other
      const from = f.nodes.findIndex((x) => x.kind === "ai");
      const step = n.skipped ? -1 : runIndex(fi, i);
      if (i === from + 1) return { d: `M${nx(from) + R} ${y}H${nx(i) - R}`, step, dashed: true };
      const top = y - R - 14 - (i - from) * 5;
      return { d: `M${nx(from)} ${y - R}V${top + 10}Q${nx(from)} ${top} ${nx(from) + 10} ${top}H${nx(i) - 10}Q${nx(i)} ${top} ${nx(i)} ${top + 10}V${y - R}`, step, dashed: true };
    }
    return { d: `M${nx(i - 1) + R} ${y}H${nx(i) - R}`, step: runIndex(fi, i), dashed: false };
  });
  if (fi === FLOWS.length - 1) return inner;
  // hand-over to the next workflow: right, down, back to the left edge
  const edge = (fi + 1) * ROW;
  const last = nx(f.nodes.length - 1) + R;
  const y2 = ny(fi + 1);
  return [
    ...inner,
    {
      d: `M${last} ${y}H978Q990 ${y} 990 ${y + 12}V${edge - 12}Q990 ${edge} 978 ${edge}H24Q12 ${edge} 12 ${edge + 12}V${y2 - 12}Q12 ${y2} 24 ${y2}H${nx(0) - R}`,
      step: runIndex(fi + 1, 0),
      dashed: false,
    },
  ];
});

const LAST = RUN.length - 1;

/** Steps through the sample order while the element is on screen. */
function useRun(ms: number, hold: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (document.documentElement.classList.contains("reduced")) {
      setPlaying(false);
      setStep(LAST);
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !playing) return;
    let inView = false;
    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    let wait = 0;
    const timer = setInterval(() => {
      if (!inView || document.hidden) return;
      if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true })) return;
      if (wait > 0) {
        wait -= 1;
        return;
      }
      setStep((s) => {
        if (s >= LAST) return 0;
        if (s + 1 === LAST) wait = hold; // rest on the finished run before starting again
        return s + 1;
      });
    }, ms);
    return () => {
      clearInterval(timer);
      io.disconnect();
    };
  }, [playing, ms, hold]);

  return { ref, step, setStep, playing, setPlaying };
}

const stateOf = (i: number, step: number) => (i < 0 ? "idle" : i < step ? "done" : i === step ? "run" : "idle");

function Wires({ step }: { step: number }) {
  return (
    <svg className="flow-wires" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {WIRES.map((w) => (
        <g key={w.d} data-state={stateOf(w.step, step)}>
          <path d={w.d} className="flow-wire" strokeDasharray={w.dashed ? "4 5" : undefined} />
          <path d={w.d} className="flow-pulse" pathLength={100} />
        </g>
      ))}
    </svg>
  );
}

/** Icon-only version for the project previews. */
export function WorkflowCover() {
  const { ref, step } = useRun(420, 5);
  return (
    <div ref={ref} className="flow flow--cover" aria-hidden="true">
      <div className="flow-canvas">
        <Wires step={step} />
        {FLOWS.map((f, fi) =>
          f.nodes.map((n, i) => {
            const Icon = ICON[n.kind];
            return (
              <span key={n.name} className="flow-node" data-kind={n.kind} data-state={stateOf(runIndex(fi, i), step)} style={{ left: `${nx(i) / 10}%`, top: `${(ny(fi) / H) * 100}%` }}>
                <span className="flow-tile"><Icon strokeWidth={1.8} /></span>
              </span>
            );
          }),
        )}
      </div>
    </div>
  );
}

function Chat({ step }: { step: number }) {
  const list = useRef<HTMLDivElement>(null);
  const shown = CHAT.filter((m) => m.at <= step);
  useEffect(() => {
    const el = list.current;
    el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [shown.length]);
  return (
    <div className="flow-chat">
      <div className="flow-chat__head">
        <span className="flow-chat__avatar">C</span>
        <span>
          <b>CattleCo</b>
          <small>WhatsApp · sample order</small>
        </span>
      </div>
      <div ref={list} className="flow-chat__list">
        {shown.map((m) => (
          <div key={m.at} className="flow-msg" data-from={m.from}>
            {m.lines.map((l) => <p key={l}>{l}</p>)}
            {m.link && <span className="flow-msg__chip"><CreditCard size={13} /> {m.link}</span>}
            {m.file && <span className="flow-msg__chip"><FileText size={13} /> {m.file}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The full live run: chat on the left, all four workflows on the right. */
export function WorkflowLive() {
  const { ref, step, setStep, playing, setPlaying } = useRun(1150, 3);
  const [picked, setPicked] = useState<{ flow: number; node: number } | null>(null);
  const current = picked ?? RUN[step];
  const flow = FLOWS[current.flow];
  const node = flow.nodes[current.node];
  const number = FLOWS.slice(0, current.flow).reduce((n, f) => n + f.nodes.length, 0) + current.node + 1;

  const pick = (fi: number, i: number) => {
    const at = runIndex(fi, i);
    setPlaying(false);
    setPicked({ flow: fi, node: i });
    if (at >= 0) setStep(at);
  };
  const toggle = () => {
    setPicked(null);
    if (!playing && step >= LAST) setStep(0);
    setPlaying(!playing);
  };

  return (
    <div ref={ref} className="flow flow--full">
      <div className="flow-head">
        <span>CattleCo · n8n</span>
        <span className="flow-live" data-on={playing}>{playing ? "Sample run playing" : "Paused"}</span>
      </div>

      <Chat step={step} />

      {/* large screens: every workflow on one canvas */}
      <div className="flow-stage">
        <div className="flow-canvas">
          <Wires step={step} />
          {FLOWS.map((f, fi) => (
            <div key={f.title}>
              <p className="flow-title" data-on={current.flow === fi} style={{ top: `${((fi * ROW + 13) / H) * 100}%` }}>
                <b>{fi + 1}</b> {f.title}
              </p>
              {f.next && (
                <span className="flow-next" data-state={stateOf(runIndex(fi + 1, 0), step)} style={{ top: `${(((fi + 1) * ROW) / H) * 100}%` }}>
                  {f.next}
                </span>
              )}
              {f.nodes.map((n, i) => {
                const Icon = ICON[n.kind];
                return (
                  <button
                    key={n.name}
                    type="button"
                    className="flow-node"
                    data-kind={n.kind}
                    data-state={stateOf(runIndex(fi, i), step)}
                    data-picked={picked?.flow === fi && picked.node === i}
                    style={{ left: `${nx(i) / 10}%`, top: `${(ny(fi) / H) * 100}%` }}
                    onClick={() => pick(fi, i)}
                    aria-label={`${n.name}: ${n.does}`}
                  >
                    <span className="flow-tile"><Icon strokeWidth={1.7} /></span>
                    <span className="flow-label">
                      {n.name}
                      <small>{n.type}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* small screens: one workflow at a time */}
      <div className="flow-list">
        <div className="flow-tabs">
          {FLOWS.map((f, fi) => (
            <button key={f.title} type="button" data-on={current.flow === fi} onClick={() => pick(fi, 0)} aria-label={`Workflow ${fi + 1}: ${f.title}`}>
              {fi + 1}
            </button>
          ))}
          <span>{flow.title}</span>
        </div>
        <ol>
          {flow.nodes.map((n, i) => {
            const Icon = ICON[n.kind];
            return (
              <li key={n.name}>
                <button type="button" className="flow-row" data-kind={n.kind} data-state={stateOf(runIndex(current.flow, i), step)} data-picked={picked?.flow === current.flow && picked.node === i} onClick={() => pick(current.flow, i)}>
                  <span className="flow-tile"><Icon strokeWidth={1.7} /></span>
                  <span className="flow-row__name">{n.name}</span>
                  <small>{n.type}</small>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flow-foot">
        <button type="button" className="flow-play" onClick={toggle} aria-label={playing ? "Pause the run" : "Play the run"}>
          {playing ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <p>
          <b>{node.name}</b> {node.does}
        </p>
        <span className="flow-count">Node {number} of {NODE_COUNT}</span>
      </div>
    </div>
  );
}

/** Plain list of every node, for reading at your own pace. */
export function WorkflowNodes() {
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2">
      {FLOWS.map((f, fi) => (
        <div key={f.title} data-fade>
          <div className="border-t border-[var(--night)] pt-4">
            <h3 className="text-[clamp(1.35rem,2vw,1.75rem)] font-semibold tracking-[-0.03em]">
              <span className="mr-3 text-[#0757b5]">{fi + 1}</span>
              {f.title}
            </h3>
            <p className="mt-2 text-[15px] leading-[1.6] text-[var(--muted)]">{f.role}</p>
          </div>
          <ol className="mt-5">
            {f.nodes.map((n) => {
              const Icon = ICON[n.kind];
              return (
                <li key={n.name} className="flow-item" data-kind={n.kind}>
                  <span className="flow-tile"><Icon strokeWidth={1.8} /></span>
                  <div>
                    <p className="flex flex-wrap items-baseline gap-x-3 text-[16px] font-semibold tracking-[-0.01em]">
                      {n.name}
                      <span className="text-[13px] font-medium text-[var(--muted)]">{n.type}</span>
                    </p>
                    <p className="mt-0.5 text-[15px] leading-[1.5] text-[var(--muted)]">{n.does}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
