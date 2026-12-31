/**
 * The Logbook: an honest making-of scrapbook.
 * Every card describes what was actually built for this gift, with no invented
 * biography, no fake telemetry, no imaginary screenshots.
 */

export type LogbookEntry = {
  id: string;
  no: string;
  date: string;
  title: string;
  kicker: string;
  body: string[];
  tags: string[];
  artifact?: "brief" | "machine" | "signal" | "atlas" | "calibration" | "proxima";
};

export const LOGBOOK_ENTRIES: LogbookEntry[] = [
  {
    id: "brief",
    no: "01",
    date: "December 2026",
    title: "Something worth taking apart.",
    kicker: "The brief",
    body: [
      "I wanted to give you a Christmas gift that felt less like a card and more like a place to think: a small corner of the internet built around the way you take systems apart.",
      "The brief was easy to say and harder to build: make it feel engineered, keep it personal, and never let it read like a product.",
    ],
    tags: ["brief", "gift", "one of one"],
    artifact: "brief",
  },
  {
    id: "machine",
    no: "02",
    date: "December 2026",
    title: "A motherboard written in code.",
    kicker: "The machine",
    body: [
      "The concept board AC-01 is drawn entirely in code: procedural geometry for the processor, memory, NVMe storage, chipset, rear I/O and power delivery, lit in the browser with React Three Fiber.",
      "There are no scanned models, licensed meshes or CDN fetches at runtime. Every trace, heatsink fin and pin comes from the same typed data that feeds the inspector and the console, so the whole board stays in step.",
    ],
    tags: ["3D", "procedural", "6 parts"],
    artifact: "machine",
  },
  {
    id: "signal",
    no: "03",
    date: "December 2026",
    title: "One thought, end to end.",
    kicker: "The Signal Room",
    body: [
      "The Signal Room follows a single simulated keypress from the edge of the board to the moment the machine replies. Arrival, Fetch, Route, Persist, Reply: each chapter moves the camera and lights a little more of the path from cobalt to yellow.",
      "It's a teaching model, not a measurement. Real machines are messier and much more interesting; this one just holds the whole journey in your head at once.",
    ],
    tags: ["signal", "simulated", "5 chapters"],
    artifact: "signal",
  },
  {
    id: "atlas",
    no: "04",
    date: "December 2026",
    title: "Six plates from one board.",
    kicker: "The Specimen Atlas",
    body: [
      "Every part earned a plate: a drawing made from shapes and lines, a short field note from me, a list of plates to turn through, and a print stylesheet so any page can end up on real paper.",
      "The arrow keys turn the pages. The plates share one source of truth with the 3D workbench, so the Atlas and the machine always agree about what lives on the board.",
    ],
    tags: ["atlas", "print", "field notes"],
    artifact: "atlas",
  },
  {
    id: "calibration",
    no: "05",
    date: "December 2026",
    title: "Three settings and a wax seal.",
    kicker: "The Overlord's Calibration",
    body: [
      "After the note comes a small ritual. Set the clock to 72 MHz, centre the fabric at 50, then hold the wax seal until it sets.",
      "When all three line up, the page issues a Certificate of Schematic Excellence for Jeffrey Agadia, Schema Overlord, signed by Daniel and ready to print.",
    ],
    tags: ["ritual", "certificate", "AC-2026-1225"],
    artifact: "calibration",
  },
  {
    id: "proxima",
    no: "06",
    date: "December 2026",
    title: "One more page, if you look up.",
    kicker: "The nearer star",
    body: [
      "Proxima Centauri is the nearest star to Alpha Centauri: faint, small and easy to miss unless you know where to look. There's a hidden page for it at the edge of this site, just for people who look a little closer.",
      "It isn't in the main navigation. Find the small star in the footer, or ask the console for `proxima`.",
    ],
    tags: ["hidden", "epilogue", "look up"],
    artifact: "proxima",
  },
];

export const LOGBOOK_ARTIFACTS = [
  { label: "Runtime telemetry", value: "None" },
  { label: "Backend or database", value: "None" },
  { label: "Fonts at runtime", value: "Self-hosted" },
  { label: "3D models", value: "Procedural, in code" },
  { label: "Simulated activity", value: "Labelled as simulated" },
  { label: "Saved progress", value: "This browser only" },
];
