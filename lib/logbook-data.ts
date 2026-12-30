/**
 * The Logbook: an honest making-of scrapbook.
 * Every card describes what was actually built for this gift — no invented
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
    no: "001",
    date: "DEC 2026 · THE BRIEF",
    title: "Something worth taking apart.",
    kicker: "Where it started",
    body: [
      "Daniel wanted a Christmas gift for Jeffrey that felt less like a card and more like a place to think: a small observatory on the internet, built around the way Jeffrey takes systems apart.",
      "The brief was simple to say and harder to build — make it feel engineered, keep it personal, and never pretend to be a product.",
    ],
    tags: ["brief", "gift", "one of one"],
    artifact: "brief",
  },
  {
    id: "machine",
    no: "002",
    date: "DEC 2026 · THE MACHINE",
    title: "A motherboard written in code.",
    kicker: "Six specimens, zero downloads",
    body: [
      "The concept board AC-01 is drawn entirely in code: procedural geometry for the processor, memory, NVMe storage, chipset, rear I/O and power delivery, lit in the browser with React Three Fiber.",
      "There are no scanned models, no licensed meshes and no CDN fetches at runtime. Every trace, heatsink fin and pin is generated from the same typed data that feeds the inspector and the console.",
    ],
    tags: ["3D", "procedural", "6 components"],
    artifact: "machine",
  },
  {
    id: "signal",
    no: "003",
    date: "DEC 2026 · THE SIGNAL ROOM",
    title: "One thought, end to end.",
    kicker: "Five chapters, twenty-two seconds",
    body: [
      "The Signal Room follows a single simulated keypress from the edge of the board to the moment the machine replies. Arrival, Fetch, Route, Persist, Reply — each chapter moves the camera and lights the path a little further along a copper-to-lime gradient.",
      "It is a teaching model, not a measurement. Real machines are far messier and far more interesting; this one is a way to hold the whole journey in your head at once.",
    ],
    tags: ["signal", "simulated", "5 chapters"],
    artifact: "signal",
  },
  {
    id: "atlas",
    no: "004",
    date: "DEC 2026 · THE SPECIMEN ATLAS",
    title: "Six plates for the observatory wall.",
    kicker: "Field notes on parchment",
    body: [
      "Every component earned a specimen plate: a blueprint-style figure, a short field note, a strip of plates to turn through, and a print stylesheet so any page can end up on real paper.",
      "The arrow keys turn the pages. The plates share one source of truth with the 3D workbench, so the atlas and the machine can never disagree about what lives on the board.",
    ],
    tags: ["atlas", "print", "field notes"],
    artifact: "atlas",
  },
  {
    id: "calibration",
    no: "005",
    date: "DEC 2026 · THE OVERLORD'S CALIBRATION",
    title: "Three instruments and a wax seal.",
    kicker: "Certificate no. AC-2026-1225",
    body: [
      "After the note comes a small ritual: tune the clock until curiosity hums, balance the fabric so every signal has a clean road home, then press the wax seal to make it official.",
      "When all three align, the observatory draws up a Certificate of Schematic Excellence for Jeffrey Agadia, Schema Overlord — signed by Daniel and printable from the browser.",
    ],
    tags: ["ritual", "certificate", "AC-2026-1225"],
    artifact: "calibration",
  },
  {
    id: "proxima",
    no: "006",
    date: "DEC 2026 · THE NEARER STAR",
    title: "One more page, if you look up.",
    kicker: "Not on any map",
    body: [
      "Proxima Centauri is the nearest star to Alpha Centauri — faint, small, and easy to miss unless you know where to look. There is a hidden plate for it somewhere at the edge of this observatory.",
      "It is not linked from the main navigation. Look for a small star in the footer, or ask the console for `proxima`.",
    ],
    tags: ["hidden", "epilogue", "look up"],
    artifact: "proxima",
  },
];

export const LOGBOOK_ARTIFACTS = [
  { label: "Runtime telemetry", value: "None" },
  { label: "Backend / database", value: "None" },
  { label: "Fonts at runtime", value: "Self-hosted" },
  { label: "3D models", value: "Procedural, in code" },
  { label: "Simulated activity", value: "Labelled as simulated" },
  { label: "Saved progress", value: "This browser only" },
];
