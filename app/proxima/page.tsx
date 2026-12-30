import type { Metadata } from "next";
import { ProximaView } from "@/components/proxima-view";
import { SubpageShell } from "@/components/subpage-shell";

export const metadata: Metadata = {
  title: "Proxima — Alpha Centauri",
  description: "A hidden epilogue at the edge of the observatory: the nearest star to Alpha Centauri.",
  robots: { index: false, follow: false },
};

export default function ProximaPage() {
  return (
    <SubpageShell className="subpage-proxima">
      <ProximaView />
    </SubpageShell>
  );
}
