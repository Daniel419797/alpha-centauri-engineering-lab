# EDID compact context

- Project: alpha-centauri-engineering-lab
- Task: observatory-expansion — Implement the full observatory expansion: Signal Room, Atlas, Calibration, Logbook, Proxima, homepage 2.0 and console
- Generated: 2026-12-27T04:00:52Z
- Mode: standard | Risk: medium | Status: draft
- Context budget: 4000 tokens | Estimated prompt: 3978 | Reserved overhead: 512
- Budget pruning: 2 section(s) omitted; expand only when needed.

## Task brief

- Task: observatory-expansion — Implement the full observatory expansion: Signal Room, Atlas, Calibration, Logbook, Proxima, homepage 2.0 and console
- Scope: product
- Mode: standard
- Risk: medium
- Status: draft
- Contract: .edid/contracts/observatory-expansion.json
- Dependencies: none

Use this compact pack first. Open broader EDID documents only when this pack or the task requires them.

## Acceptance requirements

- FR-1: FR-1
- FR-2: FR-2
- FR-3: FR-3
- FR-4: FR-4
- FR-5: FR-5
- FR-6: FR-6
- FR-7: FR-7
- FR-8: FR-8
- NFR-1: NFR-1
- NFR-2: NFR-2
- NFR-3: NFR-3

## Relevant paths

- .edid/contracts/observatory-expansion.json
- docs/concepts/01-signal-room.html
- docs/concepts/01-signal-room.png
- components/command-console.tsx
- docs/concepts/02-specimen-atlas.html
- docs/concepts/02-specimen-atlas.png
- docs/concepts/04-overlord-calibration.html
- docs/concepts/04-overlord-calibration.png
- docs/implementation-plan.md
- .edid.json
- .edid/Invoke-Harness.ps1
- .edid/adapter-evidence/README.md
- .edid/adapters/Invoke-Adapter.ps1
- .edid/adapters/README.md
- .edid/adapters/browser.json
- .edid/adapters/deployment.json
- .edid/adapters/observability.json
- .edid/adapters/security.json
- .edid/context.json
- .edid/context/current.md
- .edid/contracts/example.json
- .edid/contracts/gift-redesign.json
- .edid/contracts/v2-example.json
- .edid/evaluations/README.md

## Active role: builder

# Builder role
Implement exactly one ready task against its accepted contract.
Before editing:
1. Read `.edid/context/current.md` first. Expand the contract, architecture, decisions,

## Recent evidence

- No task evidence is currently selected.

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

## Source excerpt: docs/concepts/01-signal-room.html

<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Concept — The Signal Room</title>
    <link rel="stylesheet" href="concept.css" />
    <style>
      .marker.flip::after {
        left: auto;
        right: 36px;
      }
      .marker.dim {
        background: rgba(17, 21, 17, 0.88);
        color: var(--copper-hi);
        border-color: rgba(229, 155, 94, 0.55);
        box-shadow: 0 0 0 4px rgba(229, 155, 94, 0.08);
      }
      .stage-caption {
        top: 104px;
      }
    </style>
  </head>
  <body class="board board-signal">
    <div class="grain"></div>

    <header class="topbar">
      <div class="brand">
        <span class="brand-mark">α</span>
        <div>
          <strong>ALPHA CENTAURI</strong>
          <span>ENGINEERING DIVISION</span>
        </div>
      </div>
      <nav class="topnav">
        <a>THE MACHINE</a>
        <a class="active">THE SIGNAL ROOM</a>
        <a>SPECIMEN ATLAS</a>
        <a>CONSOLE</a>
        <a>THE NOTE</a>
      </nav>
      <div class="top-actions">
        <span class="status-pill"><i></i> CONCEPT · CHAPTER 02</span>
      </div>
    </header>

    <aside class="rail" aria-hidden="true">
      <span class="on">01</span>
      <div class="rail-line"><b></b></div>
      <span>05</span>
    </aside>

    <section class="signal-copy">
      <p class="eyebrow"><span>✦</span> INTERACTIVE PLATE — 02</p>
      <h1>One thought,<br /><em>end to end.</em></h1>
      <p class="lede">
        Follow a single simulated signal as it arrives, finds its way through memory, and
        leaves the machine changed.
      </p>
      <ol class="steps">
        <li class="on">
          <span>01</span>
          <div>
            <strong>Arrival</strong>
            <small>A keypress becomes an interrupt.</small>
          </div>
          <time>00:00</time>
        </li>
        <li>
          <span>02</span>
          <div>
            <strong>Fetch</strong>
            <small>The processor asks what happens next.</small>
          </div>
          <time>00:04</time>
        </li>
        <li>
          <span>03</span>
          <div>
            <strong>Route</strong>
            <small>Memory and fabric trade context.</small>
          </div>
          <time>00:09</time>
        </li>
        <li>
          <span>04</span>
          <div>
            <strong>Persist</strong>
…[excerpt]

## Source excerpt: components/command-console.tsx

"use client";

import { CornerDownLeft } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { requestOpenNote } from "@/lib/gift-events";

const WELCOME = ["Alpha Centauri operator console — v2.6", "Type `help` to see what this machine knows."];

const SUGGESTIONS = ["help", "whoami", "system.scan", "christmas.message", "note"];

const OUTPUT: Record<string, string[]> = {
  help: [
    "Available commands:",
    "  help               show this list",
    "  whoami             who this observatory belongs to",
    "  system.scan        overview of the concept machine",
    "  hardware.inspect   list the six modelled components",
    "  schema.status      check the Schema Overlord's domain",
    "  christmas.message  a seasonal transmission",
    "  note               break the seal on Daniel's note",
    "  ls                 list what lives in this corner of the internet",
    "  clear              wipe the console",
  ],
  whoami: ["Jeffrey Agadia", "Alias: Alpha Centauri", "Designation: Schema Overlord", "Status: curious"],
  "system.scan": [
    "System model: conceptual, studio-lit, fully inspectable",
    "Processor · Memory · NVMe storage · Interconnect · Rear I/O · Power",
    "Six components online. Scroll up to The Machine to turn them over.",
  ],
  "hardware.inspect": [
    "CPU     — instruction execution",
    "RAM     — active working state",
    "SSD     — persistent data",
    "FABRIC  — data movement",
    "I/O     — external communication",
    "VRM     — regulated energy",
  ],
  "schema.status": ["Constraints: enforced", "Relationships: consistent", "Integrity: intact."],
  "christmas.message": [
    "Merry Christmas, Jeffrey.",
    "Keep building things worth understanding.",
    "— Daniel",
  ],
  ls: ["machine/   console/   note.txt   README.md"],
};

const MAX_LINES = 90;

export function CommandConsole() {
  const [lines, setLines] = useState<string[]>(WELCOME);
  const [value, setValue] = useState("");
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const node = outputRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [lines]);

  function runCommand(raw: string) {
    const command = raw.trim();
    if (!command) return;
…[excerpt]

## Architecture: Recommended design

Recommended design
- Components and ownership:
- `app/page.tsx` (server) composes `SiteHeader`, `Hero`, `MachineSection`, `ConsoleSection`
(client terminal inside a server section), `NoteSection`, `SiteFooter`.
- `components/machine-section.tsx` (client) owns machine state: `activePart`, `view`,
- `components/machine-scene.tsx` (client, never SSR) owns the R3F `<Canvas>`, lights,
- `components/scene/parts-*.tsx` and `components/scene/pcb-textures.ts` own procedural
- `components/hardware-data.ts` is the single typed contract for the six components.
- `components/command-console.tsx` implements a pure in-memory command registry.
- `components/note-section.tsx` renders the sealed envelope trigger and accessible letter
- System/trust boundaries and data flow: all state is client-local React state; no data
- Persistence, migrations, consistency, and recovery: none. Recovery = R
…[summary]

## Architecture: Repository structure and dependency direction

Repository structure and dependency direction
```text
app/
layout.tsx            fonts, metadata, viewport
- Dependency direction: `app` -> `components` -> `components/scene` -> `three`/drei;
- Ownership and collaboration boundaries: one vertical task (`gift-redesign`) touching app,
- Shared-code and test-placement policy: shared content in `hardware-data.ts`; smoke and

## Architecture: Quality targets

Quality targets
Security, correctness/data integrity, and reliability are hard gates.
| Quality | Target or constraint | Evidence/verification |
|---|---|---|

## Decision: ADR-2 - Redesign as a studio-real 3D observatory gift

ADR-2 - Redesign as a studio-real 3D observatory gift
**Status.** Accepted
**Context.** The owner asked for a creative redesign with real 3D computer components so
the site feels like the best possible gift. The 2D SVG hardware lab and dashboard layout

## Decision: ADR-3 - Self-host fonts and verify with system Chrome

ADR-3 - Self-host fonts and verify with system Chrome
**Status.** Accepted
**Context.** Builds and the gift experience should not depend on runtime font CDNs;
Playwright's default browser download is unavailable/slow in some environments while

## Decision: ADR-4 - Override Next's pinned postcss with a patched release

ADR-4 - Override Next's pinned postcss with a patched release
**Status.** Accepted
**Context.** `npm audit` reported 1 moderate and 1 high advisory in `postcss` 8.4.31, which
Next 15.5.31 pins as an exact dependency. `npm audit fix --force` only offers an upgrade to

## Token telemetry

- agents: ~338 tokens
- architecture:quality-targets: ~53 tokens
- architecture:recommended-design: ~299 tokens
- architecture:repository-structure-and-dependency-direction: ~124 tokens
- decision:adr-2---redesign-as-a-studio-real-3d-observatory-gift: ~84 tokens
- decision:adr-3---self-host-fonts-and-verify-with-system-chrome: ~81 tokens
- decision:adr-4---override-next-s-pinned-postcss-with-a-patched-release: ~89 tokens
- evidence: ~14 tokens
- paths: ~264 tokens
- requirements: ~50 tokens
- role: ~61 tokens
- source:components/command-console.tsx: ~779 tokens
- source:docs/concepts/01-signal-room.html: ~798 tokens
- task: ~132 tokens
- Omitted by budget: source:docs/concepts/02-specimen-atlas.html, source:docs/concepts/04-overlord-calibration.html
- Summary/index cache: 0 hit(s), 8 miss(es)

## Expand only when needed

- Architecture: edid context --task observatory-expansion --expand architecture
- Decisions: edid context --task observatory-expansion --expand decisions
- Failed evidence: edid context --task observatory-expansion --evidence failed
- Full contract: edid context --task observatory-expansion --expand contract
- Source file: edid context --task observatory-expansion --file <path>

Do not preload unrelated repository history, old transcripts, broad documentation, or evidence logs. Retrieve them only for a concrete task need.
