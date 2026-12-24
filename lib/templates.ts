import data from "./templates.data.json";

/** One brand-free design in the gallery at /templates. To add or change them, see scripts/import-templates.mjs. */
export interface Template {
  slug: string;
  title: string;
  line: string;
  /** What happens on its loading screen. */
  loader: string;
  /** Who this design would suit. */
  bestFor: string;
  stack: string[];
  tint: string;
}

/** Shown from Farm Goods on, in strides that keep similar designs apart. */
const first = data.findIndex((t) => t.slug === "farm-goods");
export const TEMPLATES: Template[] = data.map((_, i) => data[(first + i * 17) % data.length]);

export const templateShot = (slug: string) => `/templates/${slug}.webp`;
export const templateFilm = (slug: string) => `/templates/${slug}.mp4`;
