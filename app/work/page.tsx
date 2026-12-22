import type { Metadata } from "next";
import WorkIndex from "@/components/work/work-index";

export const metadata: Metadata = {
  title: "Work",
  description: "Selected projects by Anirudh Galagali: AI tools, apps and test automation.",
};

export default function Page() {
  return <WorkIndex />;
}
