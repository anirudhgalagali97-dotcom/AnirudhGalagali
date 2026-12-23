import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DISCIPLINES } from "@/lib/projects";
import DisciplinePage from "@/components/work/discipline-page";

export function generateStaticParams() {
  return DISCIPLINES.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const d = DISCIPLINES.find((x) => x.id === id);
  return d ? { title: d.title, description: `${d.title} by Anirudh Galagali, built with ${d.stack.join(", ")}.` } : {};
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = DISCIPLINES.findIndex((x) => x.id === id);
  if (index < 0) notFound();
  return <DisciplinePage key={id} index={index} />;
}
