export type HardwareId = "cpu" | "memory" | "storage" | "fabric" | "io" | "power";

export type HardwareSpec = {
  label: string;
  value: string;
};

export type HardwarePart = {
  id: HardwareId;
  index: string;
  name: string;
  short: string;
  model: string;
  role: string;
  summary: string;
  specs: HardwareSpec[];
  signal: string;
  /** One sentence used by the workbench's guided tour. */
  tour: string;
  /** Relative position on the 2D fallback schematic, in percent. */
  hotspot: { x: number; y: number };
};

export const HARDWARE: HardwarePart[] = [
  {
    id: "cpu",
    index: "01",
    name: "Processor",
    short: "CPU",
    model: "AC-01 · Socketed processor",
    role: "Instruction execution",
    summary:
      "The processor fetches instructions, decodes what they mean, and executes the operations. Cores, registers, caches and control logic turn clock cycles into decisions.",
    specs: [
      { label: "Package", value: "IHS over substrate, LGA-style socket" },
      { label: "Inside", value: "Control · registers · caches · ALUs" },
      { label: "Cycle", value: "Fetch → decode → execute → retire" },
    ],
    signal: "The heart of the machine",
    tour: "Start here. The processor fetches instructions, decodes them and turns clock cycles into decisions.",
    hotspot: { x: 34, y: 43 },
  },
  {
    id: "memory",
    index: "02",
    name: "System memory",
    short: "RAM",
    model: "AC-DDR5 · Dual-channel DIMMs",
    role: "Active working state",
    summary:
      "RAM holds the data and instructions the processor needs right now. Fast, volatile, and organised into channels, banks and rows, it keeps the working set close to the cores.",
    specs: [
      { label: "Form", value: "Two populated DIMMs · four slots" },
      { label: "Inside", value: "Channels · banks · rows" },
      { label: "Path", value: "Memory controller ↔ DRAM" },
    ],
    signal: "Close to the core",
    tour: "Right beside it: dual-channel memory keeps the working set close, so the cores rarely have to wait.",
    hotspot: { x: 59, y: 41 },
  },
  {
    id: "storage",
    index: "03",
    name: "NVMe storage",
    short: "SSD",
    model: "AC-NVMe · M.2 2280",
    role: "Persistent data",
    summary:
      "The NVMe drive keeps the operating system, applications and files when the power is gone. Its controller spreads requests across flash channels and talks to the CPU over PCI Express.",
    specs: [
      { label: "Form", value: "M.2 2280 · PCIe ×4" },
      { label: "Inside", value: "Controller · NAND flash · DRAM" },
      { label: "Path", value: "Host ↔ controller ↔ NAND" },
    ],
    signal: "Nothing lost when the lights go out",
    tour: "Below the board: the NVMe drive is where answers persist after memory forgets.",
    hotspot: { x: 34, y: 70 },
  },
  {
    id: "fabric",
    index: "04",
    name: "System interconnect",
    short: "FABRIC",
    model: "AC-Fabric · Chipset + PCIe lanes",
    role: "Data movement",
    summary:
      "The chipset fans out PCIe lanes, storage links and USB ports, while direct CPU links handle the fastest traffic. Modern systems use many links and protocols, never one universal bus.",
    specs: [
      { label: "Form", value: "Chipset with active cooler" },
      { label: "Inside", value: "PCIe · USB · storage links" },
      { label: "Path", value: "CPU ↔ chipset ↔ devices" },
    ],
    signal: "The nervous system",
    tour: "Across the board: the chipset fans out lanes and links, routing traffic to storage, USB and the edge.",
    hotspot: { x: 82, y: 66 },
  },
  {
    id: "io",
    index: "05",
    name: "Rear I/O",
    short: "I/O",
    model: "AC-I/O · Ports + controllers",
    role: "External communication",
    summary:
      "Ports and controllers connect the machine to displays, networks and peripherals. DMA and interrupts move data without the CPU having to babysit every byte.",
    specs: [
      { label: "Form", value: "USB-C · USB-A · RJ45 · HDMI · audio" },
      { label: "Inside", value: "Controllers · PHYs · DMA" },
      { label: "Path", value: "Device ↔ controller ↔ memory" },
    ],
    signal: "Where the machine meets the world",
    tour: "At the edge: USB-C, USB-A, Ethernet, HDMI and audio, each with its own controller and DMA path.",
    hotspot: { x: 11, y: 38 },
  },
  {
    id: "power",
    index: "06",
    name: "Power delivery",
    short: "VRM",
    model: "AC-VRM · Regulated rails",
    role: "Regulated energy",
    summary:
      "Voltage regulator modules step down incoming power into stable rails for the CPU, memory and chipset. Power and heat set the ceiling on what sustained performance is possible.",
    specs: [
      { label: "Form", value: "Multi-phase VRM · heatsink · caps" },
      { label: "Inside", value: "MOSFETs · inductors · capacitors" },
      { label: "Path", value: "12 V in → regulated rails out" },
    ],
    signal: "Energy, tamed",
    tour: "Last stop: the VRM steps 12 volts down into steady rails — the quiet foundation under every fast thing.",
    hotspot: { x: 34, y: 15 },
  },
];

export const HARDWARE_BY_ID: Record<HardwareId, HardwarePart> = Object.fromEntries(
  HARDWARE.map((part) => [part.id, part]),
) as Record<HardwareId, HardwarePart>;

export const IDLE_LOAD = 24;
export const RUNNING_LOAD = 92;
export const IDLE_MEMORY = 48;
export const RUNNING_MEMORY = 84;
export const WORKLOAD_DURATION_MS = 2800;
