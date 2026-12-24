import type { MetadataRoute } from "next";
import { DISCIPLINES } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/work", ...DISCIPLINES.map((d) => `/work/${d.id}`), "/templates", "/contact"].map((path) => ({ url: `${SITE_URL}${path}` }));
}
