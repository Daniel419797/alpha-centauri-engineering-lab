import type { Metadata } from "next";
import { SubpageShell } from "@/components/subpage-shell";
import { LogbookView } from "@/components/logbook-view";

export const metadata: Metadata = {
  title: "The Logbook — Alpha Centauri",
  description:
    "Six notes on how this Christmas gift was made: the brief, the 3D board, the Signal Room, the Atlas, the Calibration and the hidden star.",
};

export default function LogbookPage() {
  return (
    <SubpageShell className="subpage-logbook">
      <LogbookView />
    </SubpageShell>
  );
}
