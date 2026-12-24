/** One small line drawing per discipline. It draws itself in when its row arrives (`is-in`), then keeps working. */
export function CapabilityGlyph({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 132 84" className="glyph" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {GLYPHS[index]}
    </svg>
  );
}

const line = { className: "glyph__line", pathLength: 1 };

const GLYPHS = [
  // web: a page laying itself out
  <g key="web">
    <rect {...line} x="14" y="8" width="104" height="68" rx="9" />
    <path {...line} d="M14 24h104" />
    <circle className="glyph__dot" cx="24" cy="16" r="1.8" />
    <circle className="glyph__dot" cx="31" cy="16" r="1.8" />
    <rect className="glyph__build" style={{ animationDelay: "0s" }} x="24" y="33" width="38" height="32" rx="4" />
    <path className="glyph__build" style={{ animationDelay: ".18s" }} d="M72 37h34" />
    <path className="glyph__build" style={{ animationDelay: ".3s" }} d="M72 47h26" />
    <rect className="glyph__build glyph__build--blue" style={{ animationDelay: ".46s" }} x="72" y="56" width="20" height="9" rx="4.5" />
  </g>,
  // software: layers that settle onto each other
  <g key="software">
    <path className="glyph__layer" style={{ animationDelay: ".3s" }} d="M66 44l38 14-38 14-38-14z" />
    <path className="glyph__layer" style={{ animationDelay: ".15s" }} d="M66 28l38 14-38 14-38-14z" />
    <path className="glyph__layer glyph__layer--blue" d="M66 12l38 14-38 14-38-14z" />
  </g>,
  // app: a phone filling up, then passing its check
  <g key="app">
    <rect {...line} x="43" y="3" width="46" height="78" rx="10" />
    <path {...line} d="M60 10h12" />
    <rect className="glyph__build" style={{ animationDelay: "0s" }} x="51" y="18" width="30" height="20" rx="4" />
    <path className="glyph__build" style={{ animationDelay: ".18s" }} d="M52 47h28" />
    <path className="glyph__build" style={{ animationDelay: ".3s" }} d="M52 55h18" />
    <g className="glyph__build" style={{ animationDelay: ".6s" }}>
      <circle cx="89" cy="66" r="11" fill="var(--blue)" stroke="var(--blue)" />
      <path d="M84 66l3.6 3.6 6.6-7" stroke="#fff" strokeWidth="2" />
    </g>
  </g>,
  // AI: signals crossing a small network
  <g key="ai">
    {["M24 22L66 14", "M24 22L66 42", "M24 62L66 42", "M24 62L66 70", "M66 14L108 42", "M66 42L108 42", "M66 70L108 42"].map((d) => (
      <path key={d} {...line} d={d} opacity=".45" />
    ))}
    {["M24 22L66 42L108 42", "M24 62L66 70L108 42", "M24 22L66 14L108 42"].map((d, i) => (
      <path key={d} className="glyph__signal" style={{ animationDelay: `${i * 0.85}s` }} pathLength={1} d={d} />
    ))}
    {[[24, 22], [24, 62], [66, 14], [66, 42], [66, 70], [108, 42]].map(([x, y], i) => (
      <circle key={i} className={`glyph__node ${i === 5 ? "glyph__node--blue" : ""}`} cx={x} cy={y} r="5.5" />
    ))}
  </g>,
  // automation: work moving through a flow
  <g key="flow">
    <path {...line} d="M36 42h22M74 42h6c8 0 6-20 14-20h4M74 42h6c8 0 6 20 14 20h4" opacity=".45" />
    <path className="glyph__signal" pathLength={1} d="M28 42h52c8 0 6-20 14-20h12" />
    <path className="glyph__signal" style={{ animationDelay: "1.2s" }} pathLength={1} d="M28 42h52c8 0 6 20 14 20h12" />
    <rect className="glyph__node" x="14" y="31" width="22" height="22" rx="7" />
    <rect className="glyph__node glyph__node--blue" x="58" y="34" width="16" height="16" rx="8" />
    <rect className="glyph__node" x="98" y="12" width="20" height="20" rx="7" />
    <rect className="glyph__node" x="98" y="52" width="20" height="20" rx="7" />
  </g>,
  // growth: the dot climbs the bars, one step at a time
  <g key="growth">
    <path {...line} d="M12 74h108" />
    {[[22, 58], [48, 46], [74, 34], [100, 22]].map(([x, y], i) => (
      <rect key={x} className={`glyph__bar ${i === 3 ? "glyph__bar--blue" : ""}`} style={{ transitionDelay: `${0.25 + i * 0.12}s` }} x={x} y={y} width="16" height={74 - y} rx="4" />
    ))}
    <circle className="glyph__climber" cx="30" cy="51" r="4.5" />
  </g>,
];
