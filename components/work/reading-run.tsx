"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { FIELDS, README, SOURCE, type RunField, type RunWord } from "@/lib/starscope-run";

const UNSURE = 50; // below this chance (%), the word gets the red underline
const unsure = (w: RunWord) => w.p < UNSURE && !!w.alt?.length;

const TOTAL = FIELDS.reduce((n, f) => n + f.words.length, 0);
const STARTS = FIELDS.reduce<number[]>((s, f, i) => [...s, i ? s[i - 1] + FIELDS[i - 1].words.length : 0], []);
const fieldAt = (pos: number) => {
  let i = STARTS.length - 1;
  while (i > 0 && STARTS[i] > pos) i -= 1;
  return i;
};

/** Writes the recorded answer word by word while the element is on screen; it slows down where the model hesitated. */
function useWriter({ end, pace }: { end: number; pace: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(true);
  const seen = useRef(false);

  useEffect(() => {
    if (document.documentElement.classList.contains("reduced")) {
      setPlaying(false);
      setPos(FIELDS[0].words.length - 1);
    }
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (seen.current = e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const f = fieldAt(pos);
    const word = FIELDS[f].words[pos - STARTS[f]];
    const closing = pos === STARTS[f] + FIELDS[f].words.length - 1;
    const rest = closing ? 2200 : unsure(word) ? 560 : /[.,:]$/.test(word.t) ? 200 : 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const el = ref.current;
      const visible = seen.current && !document.hidden && (!el?.checkVisibility || el.checkVisibility({ visibilityProperty: true }));
      if (visible) setPos((p) => (p >= end ? 0 : p + 1));
      else timer = setTimeout(tick, 300);
    };
    timer = setTimeout(tick, pace + rest);
    return () => clearTimeout(timer);
  }, [playing, pos, end, pace]);

  return { ref, pos, setPos, playing, setPlaying };
}

const Page = memo(function Page({ marks }: { marks: [number, number][] }) {
  const on = new Map(marks);
  return (
    <>
      {README.map((l, i) => (
        <p key={i} data-line={i}>
          <mark data-on={on.has(i)} style={{ "--s": on.get(i) ?? 0 } as React.CSSProperties}>{l || "\u00a0"}</mark>
        </p>
      ))}
    </>
  );
});

function Words({ field, upto, picked, onPick }: { field: RunField; upto: number; picked?: number; onPick?: (i: number) => void }) {
  return (
    <>
      {field.words.slice(0, upto + 1).map((w, i) => {
        const red = unsure(w);
        return (
          <span key={i}>
            {red && onPick ? (
              <button type="button" className="read-word" data-unsure data-picked={picked === i} onClick={() => onPick(i)} onPointerEnter={(e) => e.pointerType === "mouse" && onPick(i)}>
                {w.t}
              </button>
            ) : (
              <span className="read-word" data-unsure={red || undefined}>{w.t}</span>
            )}
            {i < upto && " "}
          </span>
        );
      })}
      <i className="read-caret" aria-hidden="true" />
    </>
  );
}

/** The words the model was choosing between at one point in the answer. */
function Choices({ word }: { word?: RunWord }) {
  if (!word) return null;
  return (
    <ol className="read-choices">
      {[[word.chose ?? word.t, word.p] as [string, number], ...(word.alt ?? [])].map(([t, p], i) => (
        <li key={t} data-chosen={i === 0} style={{ "--p": `${p}%` } as React.CSSProperties}>
          <span>{t}</span>
          <b>{p}%</b>
        </li>
      ))}
    </ol>
  );
}

const lastUnsure = (f: RunField, upto: number) => {
  for (let i = upto; i >= 0; i -= 1) if (unsure(f.words[i])) return i;
  return undefined;
};

/** Small version for the project previews: the first answer only. */
export function ReadingCover() {
  const field = FIELDS[0];
  const { ref, pos } = useWriter({ end: field.words.length - 1, pace: 130 });
  const near = lastUnsure(field, pos);
  return (
    <div ref={ref} className="read read--cover" aria-hidden="true">
      <div className="read-page"><Page marks={field.look[field.words[pos].look]} /></div>
      <div className="read-answer">
        <p><Words field={field} upto={pos} /></p>
        <Choices word={near === undefined ? undefined : field.words[near]} />
      </div>
    </div>
  );
}

/** The recorded run: the README on the left, the answer being written on the right. */
export function ReadingLive() {
  const { ref, pos, setPos, playing, setPlaying } = useWriter({ end: TOTAL - 1, pace: 95 });
  const [picked, setPicked] = useState<number>();
  const view = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  const fi = fieldAt(pos);
  const field = FIELDS[fi];
  const at = pos - STARTS[fi];
  const focus = picked ?? at;
  const look = field.words[Math.min(focus, field.words.length - 1)].look;
  const marks = useMemo(() => field.look[look], [field, look]);
  const near = picked ?? lastUnsure(field, at);

  // bring the line being read into the window
  const top = marks[0]?.[0];
  useEffect(() => {
    const v = view.current;
    const s = sheet.current;
    if (!v || !s || top === undefined) return;
    const line = s.querySelector<HTMLElement>(`[data-line="${top}"]`);
    if (!line) return;
    const max = Math.max(0, s.offsetHeight - v.clientHeight);
    s.style.transform = `translateY(${-Math.min(max, Math.max(0, line.offsetTop - v.clientHeight * 0.38))}px)`;
  }, [top]);

  const open = (i: number) => {
    setPicked(undefined);
    setPos(playing ? STARTS[i] : STARTS[i] + FIELDS[i].words.length - 1);
  };
  const toggle = () => {
    setPicked(undefined);
    setPlaying(!playing);
  };
  const pick = (i: number) => {
    setPlaying(false);
    setPicked(i);
  };

  return (
    <div ref={ref} className="read read--full">
      <section className="read-source" aria-label="The README being read">
        <header>
          <b>{SOURCE.repo}</b>
          <span>README.md</span>
        </header>
        <div ref={view} className="read-window">
          <div ref={sheet} className="read-page"><Page marks={marks} /></div>
        </div>
      </section>

      <section className="read-side" aria-label="The answer being written">
        <nav className="read-fields" aria-label="Parts of the answer">
          {FIELDS.map((f, i) => (
            <button key={f.key} type="button" aria-current={i === fi} data-done={i < fi} onClick={() => open(i)}>
              {f.label}
            </button>
          ))}
        </nav>
        <p className="read-answer" data-size={field.words.length <= 4 ? "xl" : field.words.length <= 42 ? "l" : "m"}>
          <Words key={field.key} field={field} upto={at} picked={picked} onPick={pick} />
        </p>
        <div className="read-near">
          <p>
            {near !== undefined
              ? "The words it was choosing between"
              : !field.look.some((l) => l.length)
                ? "No line in the README stood out here. This is the model\u2019s own judgement."
                : "No close calls so far"}
          </p>
          <Choices word={near === undefined ? undefined : field.words[near]} />
        </div>
      </section>

      <footer className="read-foot">
        <button type="button" className="read-play" onClick={toggle} aria-label={playing ? "Pause the run" : "Play the run"}>
          {playing ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <p>
          A recorded run of {SOURCE.model} on my own PC. <mark data-on="true">Yellow</mark> is what it was looking at.{" "}
          <span className="read-word" data-unsure>Red</span> is a word it wasn&apos;t sure of.
        </p>
      </footer>
    </div>
  );
}

const STEPS = [
  ["Fetch", "Gets the project's details and README from GitHub.", "5,499 characters"],
  ["Trim", "Cuts a long README at 8,000 characters, so it can't crowd out the instructions.", "1,864 tokens sent"],
  ["Ask", "One strict prompt that names every field it wants back. Temperature is 0, to keep answers consistent.", SOURCE.model],
  ["Write", "The model writes the answer on the same computer. The README never goes to a cloud AI.", "343 tokens back"],
  ["Check", "Removes stray formatting, fills missing fields and replaces any difficulty or type that isn't on the allowed list.", "8 fields kept"],
];

const FINDINGS = [
  ["Backed by the source", "configuring full-text search", "The strongest link was to one line: \u201cConfigure SQLite full-text search\u201d. The source backs it up."],
  ["Worth checking", "the Click library", "Only 23% sure. The README text never names Click; it appears in the project's topic tags."],
  ["A judgement", "Intermediate", "No README line stood out. That's why the app only accepts a level from a fixed list."],
];

/** What the recording shows, and the steps around the model. */
export function ReadingNotes() {
  return (
    <>
      <div className="grid gap-12 md:grid-cols-3 md:gap-10">
        {FINDINGS.map(([kind, words, note]) => (
          <div key={kind} data-fade>
            <p className="text-[15px] text-[var(--muted)]">{kind}</p>
            <p className="mt-3 text-[clamp(1.5rem,2.3vw,2.1rem)] font-semibold leading-[1.15] tracking-[-0.035em]">{words}</p>
            <p className="mt-4 max-w-[30em] text-[16px] leading-[1.6] text-[var(--muted)]">{note}</p>
          </div>
        ))}
      </div>
      <ol className="mt-20 border-t border-[var(--night)] sm:mt-28">
        {STEPS.map(([name, does, figure]) => (
          <li key={name} className="grid gap-x-8 gap-y-2 border-b border-[var(--line)] py-6 md:grid-cols-12 md:items-baseline" data-fade>
            <span className="text-[clamp(1.35rem,2vw,1.75rem)] font-semibold tracking-[-0.03em] md:col-span-3">{name}</span>
            <span className="text-[16px] leading-[1.6] text-[var(--night)]/80 md:col-span-6">{does}</span>
            <span className="font-mono text-[14px] text-[var(--muted)] md:col-span-3 md:text-right">{figure}</span>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-[14px] text-[var(--muted)]">
        Figures are from the recorded run on{" "}
        <a href={SOURCE.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-[var(--night)]">{SOURCE.repo}</a>
        , an open-source project by Simon Willison ({SOURCE.license}).
      </p>
    </>
  );
}
