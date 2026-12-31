import type { Metadata } from "next";
import { AtlasView } from "@/components/atlas-view";
import { SubpageShell } from "@/components/subpage-shell";

export const metadata: Metadata = {
  title: "Specimen Atlas · Alpha Centauri",
  description:
    "Six annotated plates from the concept board: processor, memory, NVMe storage, chipset fabric, rear I/O and power delivery. Keyboard friendly and set up to print.",
};

export default function AtlasPage() {
  return (
    <SubpageShell className="subpage-atlas">
      <AtlasView partId="cpu" />
    </SubpageShell>
  );
}
