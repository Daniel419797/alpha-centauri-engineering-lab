/**
 * The Signal Room: one simulated keypress, told in five chapters.
 * Timecodes are the chapter start positions on the 22-second illustrative timeline.
 */

export type SignalChapterId = "arrival" | "fetch" | "route" | "persist" | "reply";

export type SignalChapter = {
  id: SignalChapterId;
  index: string;
  title: string;
  subtitle: string;
  /** Chapter start on the timeline, e.g. "00:09". */
  timeLabel: string;
  startMs: number;
  endMs: number;
  /** Where the camera settles for this chapter. */
  focus: "cpu" | "memory" | "storage" | "fabric" | "io" | "power";
  /** Full range on the shared signal curve (0-1), used by the 3D scene. */
  curve: [number, number];
  /** Live caption announced when the chapter becomes active. */
  caption: string;
  /** One-line technical footnote for the chapter card. */
  path: string;
  /** Short marker label shown over the stage. */
  marker: string;
};

export const SIGNAL_TOTAL_MS = 22000;

export const SIGNAL_CHAPTERS: SignalChapter[] = [
  {
    id: "arrival",
    index: "01",
    title: "Arrival",
    subtitle: "A keypress becomes an interrupt.",
    timeLabel: "00:00",
    startMs: 0,
    endMs: 4000,
    focus: "io",
    curve: [0, 0.16],
    caption:
      "A keypress lands at the edge of the machine. The I/O controller raises an interrupt: something needs attention, now.",
    path: "Rear I/O → interrupt controller → processor",
    marker: "REAR I/O",
  },
  {
    id: "fetch",
    index: "02",
    title: "Fetch",
    subtitle: "The processor asks what happens next.",
    timeLabel: "00:04",
    startMs: 4000,
    endMs: 9000,
    focus: "cpu",
    curve: [0.16, 0.34],
    caption:
      "The processor wakes, fetches the next instruction and decodes what it means. A few hundred gates agree on the question.",
    path: "Program counter → instruction cache → decode",
    marker: "PROCESSOR",
  },
  {
    id: "route",
    index: "03",
    title: "Route",
    subtitle: "Memory and fabric trade context.",
    timeLabel: "00:09",
    startMs: 9000,
    endMs: 14000,
    focus: "memory",
    curve: [0.34, 0.62],
    caption:
      "Memory answers with the working set while the fabric routes context to the lanes that need it. Nothing travels alone.",
    path: "Processor ↔ memory ↔ chipset fabric",
    marker: "SYSTEM MEMORY",
  },
  {
    id: "persist",
    index: "04",
    title: "Persist",
    subtitle: "The answer is written down to stay.",
    timeLabel: "00:14",
    startMs: 14000,
    endMs: 18000,
    focus: "storage",
    curve: [0.62, 0.8],
    caption:
      "The result is written to NVMe storage — committed to flash so it survives the lights going out.",
    path: "Host → NVMe controller → NAND flash",
    marker: "NVMe STORAGE",
  },
  {
    id: "reply",
    index: "05",
    title: "Reply",
    subtitle: "The signal leaves through the edge.",
    timeLabel: "00:18",
    startMs: 18000,
    endMs: 22000,
    focus: "fabric",
    curve: [0.8, 1],
    caption:
      "The answer leaves through the chipset and the edge of the board. One thought, end to end — and the machine is changed.",
    path: "Chipset fabric → PCIe lanes → the outside world",
    marker: "CHIPSET FABRIC",
  },
];

export function chapterIndexForMs(ms: number): number {
  const clamped = Math.min(SIGNAL_TOTAL_MS, Math.max(0, ms));
  for (let index = SIGNAL_CHAPTERS.length - 1; index >= 0; index -= 1) {
    if (clamped >= SIGNAL_CHAPTERS[index].startMs) return index;
  }
  return 0;
}

export function formatSignalMs(ms: number): string {
  const totalSeconds = Math.floor(Math.min(SIGNAL_TOTAL_MS, Math.max(0, ms)) / 1000);
  const seconds = totalSeconds % 60;
  return `00:${String(seconds).padStart(2, "0")}`;
}

/** Linear interpolation from copper to signal-lime along the path (0-1). */
export function signalColor(t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  const from = [255, 194, 125];
  const to = [201, 227, 107];
  const mixed = from.map((channel, index) => Math.round(channel + (to[index] - channel) * clamped));
  return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
}
