import type { Metadata } from "next";
import TemplateIndex from "@/components/templates/template-index";

export const metadata: Metadata = {
  title: "Web templates",
  description: "Website, shop, portfolio and web app designs by Anirudh Galagali, each with its own loading screen.",
};

export default function Page() {
  return <TemplateIndex />;
}
