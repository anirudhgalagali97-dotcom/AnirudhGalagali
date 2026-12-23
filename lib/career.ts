/** My history, newest first, for the window in About. `from` and `to` are months counted from January 2022. */
export type CareerEntry = {
  title: string;
  place: string;
  dates?: string;
  text: string;
  names?: string[];
  from?: number;
  to?: number;
};

/** The timeline runs from January 2022 to the end of 2026. */
export const CAREER_MONTHS = 60;
export const CAREER_YEARS = [2022, 2023, 2024, 2025, 2026];

export const CAREER: CareerEntry[] = [
  {
    title: "AI Engineer & Software Developer",
    place: "Independent",
    dates: "2026 — Now",
    text: "Taking products from first sketch to working software, and shaping Aarna Labs, an early AI venture.",
    names: ["Shreyas QC Lab", "Fridzo", "NimmaTechBro", "CattleCo", "StarScope"],
    from: 48,
    to: 60,
  },
  {
    title: "Generative AI & Machine Learning",
    place: "IIT Kanpur, Professional Certificate",
    dates: "May 2025 — Jan 2026",
    text: "Six applied projects, from predicting loan defaults to a capstone on vehicle detection.",
    from: 40,
    to: 49,
  },
  {
    title: "Software Test Engineer",
    place: "GL Communications",
    dates: "Mar 2022 — Feb 2025",
    text: "Automated regression testing, validated 4G LTE end to end and tested networks from 1G to 100G. Mentored junior testers.",
    from: 2,
    to: 38,
  },
  {
    title: "Electronics & Communication",
    place: "B.E., VTU",
    text: "Also founded TeamKrypto, a small crypto-mining operation. Certified in LLMs, blockchain and UI/UX design.",
  },
];
