# EDID compact context

- Project: alpha-centauri-engineering-lab
- Task: hardware-realism-full-build — Overhaul 3D hardware realism, add a full PC build view, clean live copy punctuation and refresh release docs
- Generated: 2026-12-31T16:58:21Z
- Mode: standard | Risk: medium | Status: complete
- Context budget: 8000 tokens | Estimated prompt: 8000 | Reserved overhead: 512
- Final rendering: trimmed to the configured complete-pack budget.

## Task brief

- Task: hardware-realism-full-build — Overhaul 3D hardware realism, add a full PC build view, clean live copy punctuation and refresh release docs
- Scope: product
- Mode: standard
- Risk: medium
- Status: complete
- Contract: .edid/contracts/hardware-realism-full-build.json
- Dependencies: editorial-overhaul-pages-mirror

Use this compact pack first. Open broader EDID documents only when this pack or the task requires them.

## Acceptance requirements

- FR-1: Collect open-licensed photographic references for the motherboard, CPU socket, DDR5 DIMMs, M.2 NVMe drive, rear I/O, GPU, CPU cooler and tower interior, store a credited dossier with local reference plates under docs/research/hardware-realism/, and record which details each informed.
- FR-2: Rebuild the motherboard/PCB artwork and geometry with visibly richer realistic detail: multi-layer solder mask and silkscreen, copper traces and vias, mounting screws, LGA socket with retention hardware, DIMM and PCIe slots with latches, armored slots, M.2 sockets and standoffs, 24-pin and 8-pin power connectors, SATA and fan headers, chipset heatsink, VRM hardware, audio section and detailed rear…
- FR-3: Rebuild the six selectable component models (processor, memory, NVMe storage, chipset/fabric, rear I/O, power delivery) with reference-informed detail: realistic materials, IHS markings, substrate SMDs, DIMM heat spreaders, DRAM/PMIC packages, M.2 controller/NAND layout, chipset fan and fins, VRM chokes and capacitors, and labeled rear I/O ports.
- FR-4: Add a third workbench view, Full build, that places the same selectable motherboard inside a detailed mid-tower showcase PC (case frame, tempered glass, vertical GPU with fans, tower CPU cooler, front/top/rear fans, PSU shroud, braided cables, lighting) while preserving Assembled/Exploded behavior, orbit/zoom, reset, component focus, guided tour, workload simulation, reduced motion, WebGL fallback and mobile layout.
- FR-5: Remove em dashes and en dashes from live user-facing copy in app/, components/ and lib/ (metadata, labels, captions, console lines, letters and data modules) without changing the warm gift voice, identity strings, simulated-data disclosures or meaning; update affected tests.
- FR-6: Refresh release records so they match reality: fill docs/operations.md, update docs/handoff.md to the current locally verified plus public mirror state, resolve stale open repair JSON records, and update requirements, architecture, implementation plan, decisions and verification.
- FR-7: Extend browser journeys to cover the Full build view, camera reset, component selection from the full build, mobile overflow, reduced motion and the schematic fallback, and capture new desktop/mobile visual evidence for the detailed board, exploded and full build views.
- FR-8: Keep lint, strict typecheck, production build and static Pages export green; republish the regenerated out/ tree to the gh-pages branch and verify the public mirror loads the updated build.
- NFR-1: Performance and code splitting: three.js/R3F stays dynamically imported, repeated detail uses instancing/low segment counts and canvas textures, render cost stays reasonable under software WebGL, and no runtime CDN or external image requests are introduced.
- NFR-2: Accessibility and responsiveness: keyboard controls, pressed states, focus handling, reduced-motion behavior, 2D fallback and 390px mobile layout without horizontal overflow continue to work for both board and full build views.
- NFR-3: Security and privacy: no backend, telemetry, secrets, untrusted HTML or unguarded storage; all new visuals are procedural or local; simulated-data disclosures remain.
- NFR-4: Maintainability: strict TypeScript and ESLint clean; scene helpers and materials are shared modules with consistent naming and small, readable components.

## Relevant paths

- docs/research/hardware-realism.md
- .edid/evidence/20261231T164515222Z-hardware-realism-full-build/results.json
- docs/research/hardware-realism/cpu-socket-lga1200.jpg
- docs/research/hardware-realism/cpu-tower-cooler.jpg
- .edid/contracts/hardware-realism-full-build.json
- docs/research/hardware-realism/atx-case-interior.jpg
- docs/research/hardware-realism/ddr5-udimm.jpg
- docs/research/hardware-realism/motherboard-asrock-trx50.png
- docs/research/hardware-realism/tower-interior-2025.jpg
- docs/research/hardware-realism/tower-interior-2026.jpg
- docs/research/hardware-realism/ddr5-vengeance-rgb.jpg
- docs/research/hardware-realism/gpu-strix-rtx4090.jpg
- docs/research/hardware-realism/io-plate-detail.jpg
- docs/research/hardware-realism/m2-nvme-2280.jpg
- components/scene/case-fan.tsx
- components/scene/pcb-textures.ts
- components/scene/tower-build.tsx
- docs/research/hardware-realism/m2-connector.jpg
- components/calibration-view.tsx
- components/scene/board.tsx
- components/scene/part-models.tsx
- docs/research/capture-references.mjs
- docs/research/data/layouts.mjs
- docs/research/references-manifest.json

## Active role: builder

# Builder role
Implement exactly one ready task against its accepted contract.
Before editing:
1. Read `.edid/context/current.md` first. Expand the contract, architecture, decisions,

## Recent evidence

- [pass] tests: Exit code 0; expected 0 (.edid/evidence/20261231T164515222Z-hardware-realism-full-build/lint.log)
- [pass] tests: Exit code 0; expected 0
- [pass] tests: Exit code 0; expected 0 (.edid/evidence/20261231T164515222Z-hardware-realism-full-build/copy-punctuation-audit.log)
- [pass] tests: Exit code 0; expected 0 (.edid/evidence/20261231T164515222Z-hardware-realism-full-build/docs-records-audit.log)
- [pass] tests: File check passed: docs/research/hardware-realism.md
- [pass] build: Exit code 0; expected 0 (.edid/evidence/20261231T164515222Z-hardware-realism-full-build/production-build.log)
- [pass] build: Exit code 0; expected 0 (.edid/evidence/20261231T164515222Z-hardware-realism-full-build/pages-static-export.log)
- [pass] browser: Exit code 0; expected 0 (.edid/evidence/20261231T164515222Z-hardware-realism-full-build/browser-journeys.log)

## Project agent instructions

# Project instructions
This project uses Evidence-Driven Iterative Development (EDID).
## Required workflow
- Work follows Discover, Specify, Plan, Execute, Evaluate, Repair, Release, and Learn.
- Narrow fixes use the smallest cohesive change and proportional verification.
- Read applicable project records under `docs/` before broad implementation.
- Keep `docs/decisions.md` append-only and record observed evidence in
- Proceed automatically on safe reversible decisions. Ask only for destructive, paid,
## Architecture and quality
## Completion language
- Treat `.edid` as the executable control plane. Run `Status` and `Validate`, then generate
- The compact context is the bootstrap. Do not independently preload the full methodology,
- Prefer `edid context --task <id>` when the v2 CLI is installed; otherwise use the harness
- Complete tasks only after their acceptance contract passes. Standard and high-assurance
- Configure security evidence for substantive projects, browser evidence for user-facing

## Source excerpt: .edid/evidence/20261231T164515222Z-hardware-realism-full-build/results.json

{
    "id":  "20261231T164515222Z-hardware-realism-full-build",
    "task_id":  "hardware-realism-full-build",
    "builder_id":  "opencode-builder",
    "evaluator_id":  "opencode-evaluator",
    "independent":  true,
    "verdict":  "pass",
    "results":  [
                    {
                        "check_id":  "lint",
                        "type":  "command",
                        "required":  true,
                        "evidence_kind":  "tests",
                        "result":  "pass",
                        "summary":  "Exit code 0; expected 0",
                        "artifact_path":  ".edid/evidence/20261231T164515222Z-hardware-realism-full-build/lint.log"
                    },
                    {
                        "check_id":  "typecheck",
                        "type":  "command",
                        "required":  true,
                        "evidence_kind":  "tests",
                        "result":  "pass",
                        "summary":  "Exit code 0; expected 0",
                        "artifact_path":  null
                    },
                    {
                        "check_id":  "copy-punctuation-audit",
                        "type":  "command",
                        "required":  true,
                        "evidence_kind":  "tests",
                        "result":  "pass",
                        "summary":  "Exit code 0; expected 0",
                        "artifact_path":  ".edid/evidence/20261231T164515222Z-hardware-realism-full-build/copy-punctuation-audit.log"
                    },
                    {
                        "check_id":  "docs-records-audit",
                        "type":  "command",
                        "required":  true,
                        "evidence_kind":  "tests",
                        "result":  "pass",
                        "summary":  "Exit code 0; expected 0",
                        "artifact_path":  ".edid/evidence/20261231T164515222Z-hardware-realism-full-build/docs-records-audit.log"
                    },
                    {
                        "check_id":  "hardware-reference-dossier",
                        "type":  "file",
                        "required":  true,
                        "evidence_kind":  "tests",
                        "result":  "pass",
…[excerpt]

## Source excerpt: components/scene/case-fan.tsx

"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useGlow } from "./atoms";

/**
 * Reusable case / cooler / GPU fan. Repeated blades and frame bars are merged
 * into single geometries so a dozen spinning fans stay cheap on software WebGL.
 */

const BLADE_COUNT = 9;
const bladeCache = new Map<number, THREE.BufferGeometry>();
const frameCache = new Map<number, THREE.BufferGeometry>();

function getRotorGeometry(radius: number): THREE.BufferGeometry {
  const key = Math.round(radius * 100);
  const cached = bladeCache.get(key);
  if (cached) return cached;

  const hubRadius = radius * 0.3;
  const inner = hubRadius * 0.82;
  const outer = radius * 0.88;
  const bladeLength = outer - inner;
  const parts: THREE.BufferGeometry[] = [];
  for (let index = 0; index < BLADE_COUNT; index += 1) {
    const blade = new THREE.BoxGeometry(bladeLength, radius * 0.24, radius * 0.032);
    // pitch the blade like a propeller around its radial axis, then sweep it slightly
    blade.rotateX(0.58);
    blade.rotateY(0.16);
    blade.translate(inner + bladeLength / 2, 0, 0);
    blade.rotateZ((index * Math.PI * 2) / BLADE_COUNT);
    parts.push(blade);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((part) => part.dispose());
  bladeCache.set(key, merged);
  return merged;
}

function getFrameGeometry(radius: number, depth: number): THREE.BufferGeometry {
  const key = Math.round(radius * 100) * 1000 + Math.round(depth * 100);
  const cached = frameCache.get(key);
  if (cached) return cached;

  const half = radius * 1.07;
  const clear = radius * 0.94;
  const bar = half - clear;
  const center = clear + bar / 2;
  const bars: [number, number, number, number, number][] = [
    [0, center, half * 2, bar, depth],
    [0, -center, half * 2, bar, depth],
    [center, 0, bar, clear * 2, depth],
    [-center, 0, bar, clear * 2, depth],
  ];
  const parts = bars.map(([x, y, width, height, thickness]) => {
    const geometry = new THREE.BoxGeometry(width, height, thickness);
    geometry.translate(x, y, 0);
    return geometry;
  });
  // structural ribs across the open corners so the frame reads as moulded plastic
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
…[excerpt]

## Source excerpt: components/scene/tower-build.tsx

"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { HardwareId } from "@/components/hardware-data";
import { Instances, Selectable, useGlow, type InstanceTransform } from "./atoms";
import { CaseFan } from "./case-fan";
import {
  createBraidedTexture,
  createCoolerBadgeTexture,
  createFanHubTexture,
  createGlassTexture,
  createGpuStripTexture,
  createPsuLabelTexture,
} from "./pcb-textures";

/**
 * Full-build showcase tower. The selectable board assembly is mounted upright
 * inside this case by machine-scene; everything here lives in tower world
 * coordinates so camera presets and effects stay simple.
 */

export const TOWER_BOARD_ORIGIN: [number, number, number] = [-1.0, 17.6, -1.85];
export const TOWER_BOARD_ROTATION: [number, number, number] = [Math.PI / 2, 0, 0];

/** Camera targets in tower world space. Board local (x, y, z) maps to (X + x, Y - z, Z + y). */
export const TOWER_FOCUS_VIEWS: Record<
  HardwareId,
  { target: [number, number, number]; offset: [number, number, number] }
> = {
  cpu: { target: [-3.2, 18.0, 0.45], offset: [1.8, 1.2, 12.4] },
  memory: { target: [1.1, 18.3, -0.2], offset: [1.8, 1.2, 11.0] },
  storage: { target: [-2.9, 14.9, -1.35], offset: [0.7, 1.0, 4.9] },
  fabric: { target: [4.65, 14.85, -1.0], offset: [2.2, 1.5, 9.8] },
  io: { target: [-7.58, 19.5, -1.1], offset: [-2.4, 1.2, 9.8] },
  power: { target: [-4.4, 20.8, -1.0], offset: [-1.1, 1.7, 10.2] },
};

const CASE = {
  left: -10.6,
  right: 11.2,
  bottom: 0,
  top: 29.8,
  back: -2.9,
  glass: 5.0,
};
const CASE_CX = (CASE.left + CASE.right) / 2;
const CASE_W = CASE.right - CASE.left;
const CASE_CZ = 1.1;
const CASE_D = 8.0;

const SHELL = "#15181e";
const SHELL_MID = "#151820";
const METAL_DARK = "#1c2027";
const RUBBER = "#06070a";

/* -------------------------------------------------------------------------- */
/*  Case frame, tray and glass                                                */
/* -------------------------------------------------------------------------- */

function CaseFrame() {
  const feet: [number, number][] = [
    [CASE.left + 1.4, -1.6],
    [CASE.right - 1.4, -1.6],
    [CASE.left + 1.4, 3.5],
    [CASE.right - 1.4, 3.5],
  ];
  const cornerScrews: [number, number][] = [
    [CASE.left + 0.55, 1.0],
    [CASE.right - 0.55, 1.0],
…[excerpt]

## Source excerpt: components/calibration-view.tsx

"use client";

import { ArrowRight, Check, Lock, Printer, RotateCcw, Stamp } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CERTIFICATE_COPY,
  CERTIFICATE_ID,
  CLOCK_INSTRUMENT,
  FABRIC_INSTRUMENT,
  isClockInTune,
  isFabricBalanced,
} from "@/lib/calibration";
import { clearCalibrationProgress, readCalibrationProgress, writeCalibrationProgress } from "@/lib/progress";

const SEAL_HOLD_MS = 700;
const CLOCK_TICKS = 26;
const FABRIC_TICKS = 21;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

function TickMeter({
  value,
  min,
  max,
  count,
  tone,
  target,
  tolerance,
  done,
}: {
  value: number;
  min: number;
  max: number;
  count: number;
  tone: "cobalt" | "yellow";
  target: number;
  tolerance: number;
  done: boolean;
}) {
  const ratio = (Math.min(max, Math.max(min, value)) - min) / (max - min);
  const lit = Math.round(ratio * (count - 1));
  const targetStart = ((target - tolerance - min) / (max - min)) * 100;
  const targetWidth = ((tolerance * 2) / (max - min)) * 100;
  return (
    <div
      className={`tick-meter tick-meter-${tone} ${done ? "is-done" : ""}`.trim()}
      aria-hidden="true"
      style={{ ["--target-start" as string]: `${targetStart}%`, ["--target-width" as string]: `${targetWidth}%` }}
    >
      <span className="tick-meter-band" />
      {Array.from({ length: count }, (_, index) => (
        <i key={index} className={index <= lit ? "on" : undefined} />
      ))}
    </div>
  );
}

export function CalibrationView() {
  const [clock, setClock] = useState<number>(CLOCK_INSTRUMENT.start);
  const [fabric, setFabric] = useState<number>(FABRIC_INSTRUMENT.start);
  const [clockDone, setClockDone] = useState(false);
  const [fabricDone, setFabricDone] = useState(false);
  const [schemaDone, setSchemaDone] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [completedAt, setCompletedAt] = useState<string | undefined>(undefined);
  const [holding, setHolding] = useState(false);
  const [holdPct, setHoldPct] = useState(0);
  const [sealMsg, setSealMsg] = useState("Press and hold the wax seal to make it official.");
…[excerpt]

## Architecture: Hardware realism, Full build view and release guards (task `hardware-realism-full-build`)

Hardware realism, Full build view and release guards (task `hardware-realism-full-build`)
### Reference pipeline and scene structure
- **Research inputs:** `docs/research/hardware-realism.md` credits twelve Wikimedia Commons
reference plates stored in `docs/research/hardware-realism/` (960 px thumbnails, study
- **Shared primitives (`components/scene/atoms.tsx`):** `Selectable` centralises pointer
- **Textures (`components/scene/pcb-textures.ts`):** canvas-drawn artwork for multi-layer
- **Board and parts:** `components/scene/board.tsx` (PCB, mounting holes/screws, LGA socket
### Full build view (`MachineView = "assembled" | "exploded" | "tower"`)
- **Coordinates:** board-local `(x, y, z)` maps to tower world `(X + x, Y − z, Z + y)` with
- **Failure/reduced-motion:** the 2D schematic fallback ignores tower geometry and keeps
- **Performance:** `TowerBuild` is only mounted i
…[summary]

## Architecture: Editorial overhaul and GitHub Pages mirror (task `editorial-overhaul-pages-mirror`)

Editorial overhaul and GitHub Pages mirror (task `editorial-overhaul-pages-mirror`)
### What changed and why
- **Visual system (ADR-8, ADR-10):** `app/globals.css` was replaced with a token-driven
paper-and-ink stylesheet (~5,160 lines / ~102 KB) using warm paper `#f4efe2`, light paper
- **Copy:** all routes, components, console responses, metadata, footer and hidden-page
- **Structure and behaviour:** route map, semantic class contracts, state machines, storage
### Hosting topology and delivery
- `next.config.ts` keeps `NEXT_DIST_DIR` support for verification builds and enables
- `scripts/build-pages.mjs` is a cross-shell wrapper around `next build` plus `.nojekyll`
- **Current Pages source (ADR-12):** the GitHub account has an Actions billing lock, so the
- **Why GitHub Pages:** the public Vercel hostname resolved to healthy edge addresses from
### Verification strategy f
…[summary]

## Architecture: Observatory expansion (task `observatory-expansion`)

Observatory expansion (task `observatory-expansion`)
### Routes and ownership
| Route / surface | Render mode | Owner |
|---|---|---|
### Shared contracts and state
- **Typed content:** `lib/signal-data.ts` (5 chapters, 22 s duration, beacons/captions),
- **Progress persistence:** `lib/progress.ts` is the single storage boundary. Keys are
- **Events:** `lib/gift-events.ts` keeps the cross-island pub/sub (`OPEN_NOTE_EVENT`,
- **3D scenes:** `HeroTeaseScene` (homepage hero), existing `MachineScene` (workbench), and
- **Reduced motion:** CSS disables decorative animation; Signal Room replaces continuous
- **Print:** `@media print` isolates the Atlas plate (`.atlas-main`) and the Calibration
### Calibration state machine
### Security, reliability and tradeoffs
- **Security/privacy:** static rendering only; no API routes, secrets, cookies, analytics or
- **Correctness:** Atlas s
…[summary]

## Decision: ADR-13 - Reference-informed procedural realism, Full build tower view and copy punctuation guard

ADR-13 - Reference-informed procedural realism, Full build tower view and copy punctuation guard
**Status.** Accepted
**Context.** Review feedback on the editorial rebuild said the 3D models still read as
recognisable procedural approximations rather than convincing hardware, the workbench
- **Reference dossier:** twelve openly licensed Wikimedia Commons photographs (motherboard,
- **Scene rebuild:** shared helpers (`Selectable`, `useLift`, `useGlow`, `Instances`,
- **Full build view:** `MachineView` becomes `"assembled" | "exploded" | "tower"`; the
- **Copy punctuation:** em/en dashes are removed from `app/`, `components/` and `lib/`
- **Release records:** `scripts/check-docs.mjs` (`npm run check:docs`) fails on unfilled

## Decision: ADR-8 - Move to a paper-and-ink workshop manual design and plain editorial voice

ADR-8 - Move to a paper-and-ink workshop manual design and plain editorial voice
**Status.** Accepted
**Context.** A review of the shipped observatory against real-world design writing
(slopstrap-style "AI tells" critiques on dev.to, nxtlevelcode and buildtolaunch; editorial
- Warm paper canvas (`#f4efe2`), lighter paper cards, an ink (`#1a1813`) reading colour,
- Instrument Serif upright for display headings (italic only for signatures or true
- Remove the orbital emblem, radial glows, film grain, gridline backgrounds, drafting
- Layout follows editorial print: asymmetric two-column spreads, hairline rules, generous
- Copy is rewritten across routes, components, console lines, metadata and footer in a
- Preserve every functional invariant: simulated/illustrative labels, no backend or

## Decision: ADR-2 - Redesign as a studio-real 3D observatory gift

ADR-2 - Redesign as a studio-real 3D observatory gift
**Status.** Accepted
**Context.** The owner asked for a creative redesign with real 3D computer components so
the site feels like the best possible gift. The 2D SVG hardware lab and dashboard layout

## Decision: ADR-11 - Warm the editorial voice and rewrite Daniel's note

ADR-11 - Warm the editorial voice and rewrite Daniel's note
**Status.** Accepted
**Context.** ADR-8 moved the site from a promotional AI-slop register to a plain, specific,
dry-humoured editorial voice and kept Daniel's original note text verbatim. On review the

## Delta since previous context

- Added sections: architecture:editorial-overhaul-and-github-pages-mirror-task-editorial-overhaul-pages-mirror, architecture:hardware-realism-full-build-view-and-release-guards-task-hardware-realism-full-build, decision:adr-11---warm-the-editorial-voice-and-rewrite-daniel-s-note, decision:adr-13---reference-informed-procedural-realism-full-build-tower-view-and-copy-punctuation-guard, decision:adr-8---move-to-a-paper-and-ink-workshop-manual-design-and-plain-editorial-voice, source:.edid/evidence/20261231T164515222Z-hardware-realism-full-build/results.json, source:components/calibration-view.tsx, source:components/scene/case-fan.tsx (+1 more)
- Changed sections: evidence, paths, requirements, task
- Removed sections: architecture:recommended-design, architecture:repository-structure-and-dependency-direction, decision:adr-4---override-next-s-pinned-postcss-with-a-patched-release, decision:adr-6---keep-progress-local-with-guarded-versioned-storage-and-no-backend, decision:adr-7---use-local-html-css-concept-boards-and-procedural-in-app-visuals, source:.edid/context/current.md, source:.edid/contracts/editorial-overhaul-pages-mirror.json, source:.edid/state.j

…[context pack trimmed to configured token budget]
