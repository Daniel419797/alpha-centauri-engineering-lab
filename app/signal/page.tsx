import type { Metadata } from "next";
import { SignalRoom } from "@/components/signal-room";
import { SubpageShell } from "@/components/subpage-shell";

export const metadata: Metadata = {
  title: "The Signal Room — Alpha Centauri",
  description:
    "Follow one simulated keypress through the concept motherboard in five chapters: Arrival, Fetch, Route, Persist, Reply. An illustrative 3D journey, not telemetry.",
};

export default function SignalPage() {
  return (
    <SubpageShell className="subpage-signal">
      <SignalRoom />
    </SubpageShell>
  );
}
