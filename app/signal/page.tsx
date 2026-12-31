import type { Metadata } from "next";
import { SignalRoom } from "@/components/signal-room";
import { SubpageShell } from "@/components/subpage-shell";

export const metadata: Metadata = {
  title: "The Signal Room — Alpha Centauri",
  description:
    "One simulated keypress crosses the concept board in five short chapters: arrival, fetch, route, persist, reply. An illustration, not telemetry.",
};

export default function SignalPage() {
  return (
    <SubpageShell className="subpage-signal">
      <SignalRoom />
    </SubpageShell>
  );
}
