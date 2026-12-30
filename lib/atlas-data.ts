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
  fieldNote: string;
  quote: string;
  quoteAttribution: string;
  artCaption: string;
  artRight: [string, string, string];
  filmLabel: string;
};

export const ATLAS_PLATES: AtlasPlate[] = [
  {
    id: "cpu",
    plateNo: "01",
    titleLead: "Central",
    titleEm: "Processor",
    subtitle: "The part that decides what happens next.",
    body: "A small city of logic gates, cache, and clock trees. It fetches instructions, keeps the hot facts close, and hands the rest of the machine its marching orders.",
    meta: [
      { label: "ROLE", value: "Instruction execution" },
      { label: "SOCKET", value: "LGA-style · FC-LGA / 01" },
      { label: "SIGNAL", value: "CLOCK → FETCH → RETIRE" },
      { label: "CONNECTS TO", value: "MEMORY ↔ PCIe ↔ FABRIC" },
    ],
    fieldNote:
      "Lift the lid, and the whole machine starts asking better questions.",
    quote:
      "Lift the lid, and the whole machine starts asking better questions.",
    quoteAttribution: "SCHEMA OVERLORD · NOTE 01",
    artCaption: "PLATE 01 / PROCESSOR",
    artRight: ["FIG. 01", "SCALE 4:1", "OBSERVATORY ARCHIVE"],
    filmLabel: "Processor",
  },
  {
    id: "memory",
    plateNo: "02",
    titleLead: "System",
    titleEm: "Memory",
    subtitle: "The desk where the working set stays open.",
    body: "Two populated DIMMs, four slots and room to grow. RAM holds the instructions and data in use right now — fast, volatile, and close to the cores that need it.",
    meta: [
      { label: "ROLE", value: "Active working state" },
      { label: "FORM", value: "Dual-channel DIMMs · DDR5" },
      { label: "SIGNAL", value: "ROW → BANK → COLUMN" },
      { label: "CONNECTS TO", value: "PROCESSOR MEMORY CONTROLLER" },
    ],
    fieldNote:
      "A small desk, kept deliberately close. Whatever is being worked on lives within arm's reach.",
    quote:
      "A small desk, kept deliberately close. Whatever is being worked on lives within arm's reach.",
    quoteAttribution: "SCHEMA OVERLORD · NOTE 02",
    artCaption: "PLATE 02 / MEMORY",
    artRight: ["FIG. 02", "SCALE 3:1", "OBSERVATORY ARCHIVE"],
    filmLabel: "Memory",
  },
  {
    id: "storage",
    plateNo: "03",
    titleLead: "NVMe",
    titleEm: "Storage",
    subtitle: "Where the answer stays after the lights go out.",
    body: "An M.2 2280 drive that talks to the CPU over PCI Express. Its controller spreads requests across flash channels and commits data to NAND so nothing is lost when power goes away.",
    meta: [
      { label: "ROLE", value: "Persistent data" },
      { label: "FORM", value: "M.2 2280 · PCIe ×4" },
      { label: "SIGNAL", value: "HOST → CONTROLLER → NAND" },
      { label: "CONNECTS TO", value: "PCIe LANES · CHIPSET" },
    ],
    fieldNote:
      "Memory forgets by design. Storage is the promise that the good idea will still be there tomorrow.",
    quote:
      "Memory forgets by design. Storage is the promise that the good idea will still be there tomorrow.",
    quoteAttribution: "SCHEMA OVERLORD · NOTE 03",
    artCaption: "PLATE 03 / NVMe STORAGE",
    artRight: ["FIG. 03", "SCALE 2.5:1", "OBSERVATORY ARCHIVE"],
    filmLabel: "Storage",
  },
  {
    id: "fabric",
    plateNo: "04",
    titleLead: "Chipset",
    titleEm: "Fabric",
    subtitle: "The crossroads every signal has to negotiate.",
    body: "The chipset fans out PCIe lanes, storage links and USB ports while direct CPU links carry the fastest traffic. Modern machines use many links and protocols — never one universal bus.",
    meta: [
      { label: "ROLE", value: "Data movement" },
      { label: "FORM", value: "Chipset with active cooler" },
      { label: "SIGNAL", value: "PCIe · USB · STORAGE LINKS" },
      { label: "CONNECTS TO", value: "CPU ↔ DEVICES ↔ EDGE" },
    ],
    fieldNote:
      "No single road carries everything. The art is in knowing which lane each conversation belongs on.",
    quote:
      "No single road carries everything. The art is in knowing which lane each conversation belongs on.",
    quoteAttribution: "SCHEMA OVERLORD · NOTE 04",
    artCaption: "PLATE 04 / CHIPSET FABRIC",
    artRight: ["FIG. 04", "SCALE 3:1", "OBSERVATORY ARCHIVE"],
    filmLabel: "Fabric",
  },
  {
    id: "io",
    plateNo: "05",
    titleLead: "Rear",
    titleEm: "I/O",
    subtitle: "The edge where the machine meets the world.",
    body: "USB-C, USB-A, RJ45, HDMI and audio, each with its own controller and PHY. DMA and interrupts move bytes without making the CPU babysit every one of them.",
    meta: [
      { label: "ROLE", value: "External communication" },
      { label: "FORM", value: "USB-C · USB-A · RJ45 · HDMI · AUDIO" },
      { label: "SIGNAL", value: "DEVICE → CONTROLLER → MEMORY" },
      { label: "CONNECTS TO", value: "THE OUTSIDE WORLD" },
    ],
    fieldNote:
      "Every conversation with the outside world starts and ends right here, at the edge of the board.",
    quote:
      "Every conversation with the outside world starts and ends right here, at the edge of the board.",
    quoteAttribution: "SCHEMA OVERLORD · NOTE 05",
    artCaption: "PLATE 05 / REAR I/O",
    artRight: ["FIG. 05", "SCALE 2:1", "OBSERVATORY ARCHIVE"],
    filmLabel: "Rear I/O",
  },
  {
    id: "power",
    plateNo: "06",
    titleLead: "Power",
    titleEm: "Delivery",
    subtitle: "Energy, tamed before it reaches the silicon.",
    body: "Voltage regulator modules step incoming power down into stable rails for the CPU, memory and chipset. Power and heat set the ceiling on what sustained performance is even possible.",
    meta: [
      { label: "ROLE", value: "Regulated energy" },
      { label: "FORM", value: "Multi-phase VRM · heatsink · caps" },
      { label: "SIGNAL", value: "12 V IN → REGULATED RAILS OUT" },
      { label: "CONNECTS TO", value: "CPU · MEMORY · CHIPSET RAILS" },
    ],
    fieldNote:
      "Every fast thing on the board depends on something slower, steadier and quietly well built underneath.",
    quote:
      "Every fast thing on the board depends on something slower, steadier and quietly well built underneath.",
    quoteAttribution: "SCHEMA OVERLORD · NOTE 06",
    artCaption: "PLATE 06 / POWER DELIVERY",
    artRight: ["FIG. 06", "SCALE 3:1", "OBSERVATORY ARCHIVE"],
    filmLabel: "Power",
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
