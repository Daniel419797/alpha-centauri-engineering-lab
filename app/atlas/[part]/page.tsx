import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AtlasView } from "@/components/atlas-view";
import { SubpageShell } from "@/components/subpage-shell";
import { ATLAS_BY_ID, ATLAS_IDS, isAtlasId } from "@/lib/atlas-data";

export function generateStaticParams() {
  return ATLAS_IDS.map((part) => ({ part }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ part: string }>;
}): Promise<Metadata> {
  const { part } = await params;
  if (!isAtlasId(part)) return { title: "Plate not found — Alpha Centauri" };
  const plate = ATLAS_BY_ID[part];
  return {
    title: `${plate.titleLead} ${plate.titleEm} — Specimen Atlas — Alpha Centauri`,
    description: `${plate.subtitle} ${plate.body}`,
  };
}

export default async function AtlasPartPage({ params }: { params: Promise<{ part: string }> }) {
  const { part } = await params;
  if (!isAtlasId(part)) notFound();
  return (
    <SubpageShell className="subpage-atlas">
      <AtlasView partId={part} />
    </SubpageShell>
  );
}
