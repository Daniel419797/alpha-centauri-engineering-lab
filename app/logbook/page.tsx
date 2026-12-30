import type { Metadata } from "next";
import { SubpageShell } from "@/components/subpage-shell";
import { LogbookView } from "@/components/logbook-view";

export const metadata: Metadata = {
  title: "The Logbook — Alpha Centauri",
  description:
    "Six entries from the making of the Alpha Centauri observatory: the brief, the 3D machine, the Signal Room, the Specimen Atlas, the Overlord's Calibration and the hidden star.",
};

export default function LogbookPage() {
  return (
    <SubpageShell className="subpage-logbook">
      <LogbookView />
    </SubpageShell>
  );
}
