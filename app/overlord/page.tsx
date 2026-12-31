import type { Metadata } from "next";
import { CalibrationView } from "@/components/calibration-view";
import { SubpageShell } from "@/components/subpage-shell";

export const metadata: Metadata = {
  title: "The Overlord's Calibration — Alpha Centauri",
  description:
    "Set the clock, balance the fabric and press the wax seal to issue a printable Certificate of Schematic Excellence for Jeffrey Agadia, Schema Overlord. Certificate no. AC-2026-1225.",
};

export default function OverlordPage() {
  return (
    <SubpageShell className="subpage-overlord">
      <CalibrationView />
    </SubpageShell>
  );
}
