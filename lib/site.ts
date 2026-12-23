/** Where the site lives. Set NEXT_PUBLIC_SITE_URL to the final domain; Vercel's own URL is the fallback. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

export const EMAIL = "anirudhgalagali@gmail.com";

export const PROJECT_TYPES = ["Website", "Web / SaaS app", "Mobile app", "AI / RAG system", "Automation", "Business growth & support", "Not sure yet"];
export const TIMELINES = ["ASAP", "1–3 months", "3+ months", "Just exploring"];
