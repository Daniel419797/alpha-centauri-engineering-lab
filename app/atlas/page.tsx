import type { Metadata } from "next";
import { AtlasView } from "@/components/atlas-view";
import { SubpageShell } from "@/components/subpage-shell";

export const metadata: Metadata = {
  title: "Specimen Atlas — Alpha Centauri",
  description:
    "Six specimen plates from the concept motherboard: processor, memory, NVMe storage, chipset fabric, rear I/O and power delivery — with lab notes, keyboard navigation and print-friendly drawings.",
};

export default function AtlasPage() {
  return (
    <SubpageShell className="subpage-atlas">
      <AtlasView partId="cpu" />
    </SubpageShell>
  );
}
