/** The Specimen Atlas: six plates, one per modelled component. */

import type { HardwareId } from "@/components/hardware-data";

export type AtlasMeta = { label: string; value: string };

export type AtlasPlate = {
  id: HardwareId;
  plateNo: string;
  /** Two-line display title: upright lead + italic serif second line. */
  titleLead: string;
  titleEm: string;
  subtitle: string;
  body: string;
  meta: AtlasMeta[];
  quote: string;
  quoteAttribution: string;
  /** Short name used in lists, captions and the filmstrip. */
  shortLabel: string;
};

export const ATLAS_PLATES: AtlasPlate[] = [
  {
    id: "cpu",
    plateNo: "01",
    titleLead: "Central",
    titleEm: "Processor",
    subtitle: "The part that decides what happens next.",
    body: "A processor fetches instructions, works out what they mean and carries them out. Cores, registers, caches and control logic turn a clock into decisions — billions of them a second, none of them impatient.",
    meta: [
      { label: "Role", value: "Instruction execution" },
      { label: "Socket", value: "LGA-style · FC-LGA / 01" },
      { label: "Signal", value: "Clock → fetch → retire" },
      { label: "Connects to", value: "Memory, PCIe, chipset" },
    ],
    quote:
      "It only ever does one small thing at a time, very quickly. The trick is deciding what that thing should be.",
    quoteAttribution: "Daniel · note 01",
    shortLabel: "Processor",
  },
  {
    id: "memory",
    plateNo: "02",
    titleLead: "System",
    titleEm: "Memory",
    subtitle: "The desk where the working set stays open.",
    body: "Two populated DIMMs, four slots and room to grow. RAM holds the instructions and data in use right now. It is fast, it sits close to the cores, and it forgets everything the moment the power goes.",
    meta: [
      { label: "Role", value: "Active working state" },
      { label: "Form", value: "Dual-channel DIMMs · DDR5" },
      { label: "Signal", value: "Row → bank → column" },
      { label: "Connects to", value: "Processor memory controller" },
    ],
    quote:
      "Fast, forgetful and always close at hand. More like a good desk than a filing cabinet — whatever you're working on right now stays within reach.",
    quoteAttribution: "Daniel · note 02",
    shortLabel: "Memory",
  },
  {
    id: "storage",
    plateNo: "03",
    titleLead: "NVMe",
    titleEm: "Storage",
    subtitle: "Where the answer stays after the lights go out.",
    body: "An M.2 2280 drive that talks to the processor over PCI Express. Its controller spreads requests across flash channels and commits data to NAND, so the good idea is still there tomorrow morning.",
    meta: [
      { label: "Role", value: "Persistent data" },
      { label: "Form", value: "M.2 2280 · PCIe ×4" },
      { label: "Signal", value: "Host → controller → NAND" },
      { label: "Connects to", value: "PCIe lanes · chipset" },
    ],
    quote: "Memory forgets on purpose. Storage is where the good idea is still waiting tomorrow.",
    quoteAttribution: "Daniel · note 03",
    shortLabel: "NVMe storage",
  },
  {
    id: "fabric",
    plateNo: "04",
    titleLead: "Chipset",
    titleEm: "Fabric",
    subtitle: "The crossroads every signal has to negotiate.",
    body: "The chipset fans out PCIe lanes, storage links and USB ports, while direct processor links carry the fastest traffic. Modern machines use plenty of links and protocols. There is no single universal bus.",
    meta: [
      { label: "Role", value: "Data movement" },
      { label: "Form", value: "Chipset with active cooler" },
      { label: "Signal", value: "PCIe · USB · storage links" },
      { label: "Connects to", value: "Processor · devices · edge" },
    ],
    quote: "No single road carries everything. Most of the work is choosing the right lane.",
    quoteAttribution: "Daniel · note 04",
    shortLabel: "Chipset fabric",
  },
  {
    id: "io",
    plateNo: "05",
    titleLead: "Rear",
    titleEm: "I/O",
    subtitle: "The edge where the machine meets the world.",
    body: "USB-C, USB-A, RJ45, HDMI and audio, each with its own controller and physical layer. DMA and interrupts move the bytes so the processor doesn't have to babysit every one of them.",
    meta: [
      { label: "Role", value: "External communication" },
      { label: "Form", value: "USB-C · USB-A · RJ45 · HDMI · audio" },
      { label: "Signal", value: "Device → controller → memory" },
      { label: "Connects to", value: "The outside world" },
    ],
    quote: "Every conversation with the outside world starts and ends at the edge of the board.",
    quoteAttribution: "Daniel · note 05",
    shortLabel: "Rear I/O",
  },
  {
    id: "power",
    plateNo: "06",
    titleLead: "Power",
    titleEm: "Delivery",
    subtitle: "Energy, tamed before it reaches the silicon.",
    body: "Voltage regulator modules step incoming power down into steady rails for the processor, memory and chipset. Power and heat set the ceiling on how much sustained performance is actually possible.",
    meta: [
      { label: "Role", value: "Regulated energy" },
      { label: "Form", value: "Multi-phase VRM · heatsink · caps" },
      { label: "Signal", value: "12 V in → regulated rails out" },
      { label: "Connects to", value: "Processor · memory · chipset rails" },
    ],
    quote:
      "Every fast thing on the board depends on something slower, steadier and quietly well built underneath.",
    quoteAttribution: "Daniel · note 06",
    shortLabel: "Power delivery",
  },
];

export const ATLAS_IDS: HardwareId[] = ATLAS_PLATES.map((plate) => plate.id);

export const ATLAS_BY_ID: Record<HardwareId, AtlasPlate> = Object.fromEntries(
  ATLAS_PLATES.map((plate) => [plate.id, plate]),
) as Record<HardwareId, AtlasPlate>;

export function atlasNeighbours(id: HardwareId): { prev: AtlasPlate; next: AtlasPlate } {
  const index = ATLAS_PLATES.findIndex((plate) => plate.id === id);
  const safe = index < 0 ? 0 : index;
  return {
    prev: ATLAS_PLATES[(safe - 1 + ATLAS_PLATES.length) % ATLAS_PLATES.length],
    next: ATLAS_PLATES[(safe + 1) % ATLAS_PLATES.length],
  };
}

export function isAtlasId(value: string): value is HardwareId {
  return ATLAS_IDS.includes(value as HardwareId);
}
