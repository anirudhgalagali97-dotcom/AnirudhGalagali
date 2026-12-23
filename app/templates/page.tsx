import type { Metadata } from "next";
import TemplateIndex from "@/components/templates/template-index";

// Standalone for now: nothing links here, so it stays out of search and the sitemap until it joins Work.
export const metadata: Metadata = {
  title: "Web templates",
  description: "Website, storefront, portfolio and web app designs by Anirudh Galagali.",
  robots: { index: false },
};

export default function Page() {
  return <TemplateIndex />;
}
