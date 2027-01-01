# EDID compact context

- Project: alpha-centauri-engineering-lab
- Task: orbital-workshop-redesign — Redesign the site in the approved Orbital Workshop direction with a scroll-docked persistent 3D stage and new self-hosted type
- Generated: 2027-01-01T19:17:25Z
- Mode: standard | Risk: medium | Status: draft
- Context budget: 8000 tokens | Estimated prompt: 8000 | Reserved overhead: 512
- Final rendering: trimmed to the configured complete-pack budget.

## Task brief

- Task: orbital-workshop-redesign — Redesign the site in the approved Orbital Workshop direction with a scroll-docked persistent 3D stage and new self-hosted type
- Scope: product
- Mode: standard
- Risk: medium
- Status: draft
- Contract: .edid/contracts/orbital-workshop-redesign.json
- Dependencies: hardware-realism-full-build

Use this compact pack first. Open broader EDID documents only when this pack or the task requires them.

## Acceptance requirements

- FR-1: Replace the paper-and-ink Observatory Field Manual visual language site-wide with the approved Orbital Workshop system: midnight ink and graphite surfaces, warm ivory type, signal amber actions, ice blue telemetry, frosted glass HUD panels, thin rims, soft glows, orbital rings, star dust, a compact glass top bar and a bottom chapter and view dock.
- FR-2: Introduce a more distinctive self-hosted type system: Fraunces variable (roman and italic, full optical size axes) for display headlines and accents, Geist variable for UI and body copy and Geist Mono variable for telemetry and micro labels. Store the WOFF2 files and OFL licenses in the repository, wire them through next/font/local, keep zero runtime font requests and remove the superseded Instrum…
- FR-3: Make the 3D board one persistent, dynamically imported stage that spans the hero and the workbench. In the hero it is full-bleed, lit in navy with ice and amber accents, in exploded view with hero copy, telemetry card, markers and caption overlaid. It plays one load-in intro spin that finishes upright and has no continuous idle spin. As the visitor scrolls, the board descends, scales and docks int…
- FR-4: Expand the Orbital Workshop proposal and reference mockup in docs/proposals/ with the new type pairing, a scroll-descent storyboard and the detailed creative feature set (orbital telemetry card, scroll journey meter, stage markers and captions, glass dock views, living status pills, ambient star field and orbital rings, and the dossier of additional experimental ideas considered and scoped).
- FR-5: Preserve every existing gift function and content contract in Orbital Workshop: routes, warm voice, Daniel's letter, simulated-data disclosures, no em or en dashes in app/, components/ or lib/, hero handoff, six parts and inspector, Assembled / Exploded / Full build and Reset view, orbit and Ctrl+wheel zoom versus normal page scrolling, guided tour, simulated workload, keyboard and focus behaviour…
- FR-6: Restyle all supporting surfaces in the same language: Signal Room, Specimen Atlas and plates, Logbook, Overlord calibration and certificate, Proxima, command console, note ceremony (the opened letter preserves its warm ivory paper), footer and 404. Print styles for the certificate and Atlas plates remain ink-on-paper, and no runtime external assets are introduced.
- FR-7: Extend the Playwright journeys to verify the new scroll-docked stage, the single load-in intro spin and absence of idle spin, the continuous clockwise scroll turn that finishes upright at the dock, docking continuity, reverse scrolling, dock chapter and view controls, font and theme application, reduced-motion and fallback behaviour, and preserved workbench, subpage and mobile behaviour, and captu…
- FR-8: Update EDID records (decisions, verification, implementation plan, architecture, handoff and proposal status), keep lint, typecheck, copy audit, docs audit, production build and Pages export green, commit and push main, regenerate out/ and republish and verify the gh-pages mirror.
- NFR-1: Performance and resilience: three.js remains in a single lazily loaded client chunk; the scene uses demand rendering with idle animations gated and zero WebGL frames at rest, no shadow maps, bounded DPR [1, 1.35], and cached layout measurements refreshed on resize, ResizeObserver, transition/animation end and font load; scroll progress, transforms and board yaw update via requestAnimationFrame wit…
- NFR-2: Accessibility and responsiveness: visible focus, AA text contrast on dark glass, keyboard operable dock and controls, reduced-motion parity, readable fallback, semantic headings preserved, and no horizontal overflow from 390px upwards.
- NFR-3: Security and privacy: no backend, analytics, secrets, untrusted HTML or external runtime requests; the only new assets are local WOFF2 fonts with OFL license records.
- NFR-4: Maintainability: strict TypeScript and ESLint clean; shared state is lifted into one focused workshop orchestrator; presentational components stay small and the theme is isolated in a clearly marked override layer.

## Relevant paths

- app/fonts/licenses/Fraunces-OFL.txt
- app/fonts/fraunces-latin-full-normal.woff2
- app/fonts/licenses/Geist-OFL.txt
- app/fonts/fraunces-latin-full-italic.woff2
- app/fonts/geist-mono-latin-wght-normal.woff2
- app/fonts/instrument-serif-italic.woff2
- docs/proposals/orbital-workshop-hero.html
- app/fonts/geist-latin-wght-normal.woff2
- app/fonts/instrument-serif-regular.woff2
- app/fonts/jetbrains-mono-var.woff2
- docs/proposals/orbital-workshop-hero.png
- .edid/contracts/orbital-workshop-redesign.json
- app/fonts/manrope-var.woff2
- docs/proposals/orbital-workshop.md
- components/calibration-pointer.tsx
- components/chapter-rail.tsx
- components/hero-tease-scene.tsx
- components/machine-scene.tsx
- components/proxima-view.tsx
- components/workshop-experience.tsx
- app/layout.tsx
- components/atlas-art.tsx
- components/hero-tease.tsx
- components/hero.tsx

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

## Source excerpt: app/fonts/licenses/Fraunces-OFL.txt

Copyright 2018 The Fraunces Project Authors (https://github.com/undercasetype/Fraunces)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:
…[excerpt]

## Source excerpt: app/fonts/licenses/Geist-OFL.txt

Copyright 2024 The Geist Project Authors (https://github.com/vercel/geist-font.git)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:
…[excerpt]

## Source excerpt: docs/proposals/orbital-workshop-hero.html

<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Orbital Workshop — UI direction reference</title>
    <style>
      /* Final implemented pairing (Fraunces / Geist / Geist Mono) mapped onto the
         reference mockup's original family names so its layout stays comparable. */
      @font-face {
        font-family: "Instrument Serif";
        src: url("../../app/fonts/fraunces-latin-full-normal.woff2") format("woff2");
        font-style: normal;
        font-weight: 100 900;
      }
      @font-face {
        font-family: "Instrument Serif";
        src: url("../../app/fonts/fraunces-latin-full-italic.woff2") format("woff2");
        font-style: italic;
        font-weight: 100 900;
      }
      @font-face {
        font-family: "Manrope";
        src: url("../../app/fonts/geist-latin-wght-normal.woff2") format("woff2");
        font-style: normal;
        font-weight: 100 900;
      }
      @font-face {
        font-family: "JetBrains Mono";
        src: url("../../app/fonts/geist-mono-latin-wght-normal.woff2") format("woff2");
        font-style: normal;
        font-weight: 100 900;
      }

      :root {
        --ink: #050810;
        --ink-2: #091120;
        --panel: rgba(9, 17, 31, 0.68);
        --line: rgba(164, 198, 255, 0.15);
        --line-strong: rgba(164, 198, 255, 0.28);
        --ivory: #f5f0e4;
        --muted: #9caabd;
        --faint: #6f8098;
        --amber: #ffb35f;
        --amber-soft: #ffd49c;
        --ice: #8dccff;
        --blue: #5b95ff;
        --serif: "Instrument Serif", Georgia, serif;
        --sans: "Manrope", "Segoe UI", sans-serif;
        --mono: "JetBrains Mono", Consolas, monospace;
      }

      * {
        box-sizing: border-box;
      }
      html,
      body {
        margin: 0;
        padding: 0;
        background: var(--ink);
      }
      body {
        font-family: var(--sans);
        color: var(--ivory);
        -webkit-font-smoothing: antialiased;
      }

      .frame {
        position: relative;
        width: 1920px;
        height: 1080px;
        overflow: hidden;
        background: var(--ink);
        isolation: isolate;
      }

      /* ---------- atmosphere ---------- */
      .bg {
        position: absolute;
        inset: 0;
        background:
…[excerpt]

## Source excerpt: components/calibration-pointer.tsx

import { ArrowRight, Stamp } from "lucide-react";
import Link from "next/link";

/**
 * Post-note pointer: after the letter, the page quietly suggests the next ritual.
 */
export function CalibrationPointer() {
  return (
    <section
      className="post-note"
      id="calibration"
      data-chapter="calibration"
      aria-labelledby="calibration-pointer-title"
    >
      <div className="post-note-inner">
        <div className="post-note-seal" aria-hidden="true">
          <span>α</span>
        </div>
        <div className="post-note-copy">
          <p className="eyebrow">
            <span className="eyebrow-index">07</span> Calibration
          </p>
          <h2 id="calibration-pointer-title">
            A small ceremony, <em>and a certificate.</em>
          </h2>
          <p>
            Before you go: set the clock, balance the fabric, then press the wax seal until it sets.
            Do all three and your certificate as Schema Overlord is ready, signed by Daniel and
            made to be printed.
          </p>
        </div>
        <div className="post-note-actions">
          <Link className="btn btn-primary" href="/overlord">
            <Stamp size={16} aria-hidden="true" />
            The Overlord&rsquo;s Calibration
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p className="post-note-meta">Certificate AC-2026-1225 · printable · about a minute</p>
          <Link className="post-note-alt" href="/logbook">
            Read how this gift came together in the Logbook <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
…[excerpt]

## Architecture: Orbital Workshop and persistent journey stage (task `orbital-workshop-redesign`)

Orbital Workshop and persistent journey stage (task `orbital-workshop-redesign`)
### Composition and state ownership
- **`app/page.tsx` (server)** now wraps the homepage in `WorkshopExperience` and passes
the post-journey children (`SignalInterstitial`, the console section, `NoteSection`,
- **`components/workshop-experience.tsx` (client orchestrator)** owns all workbench state
- **`components/hero.tsx`** keeps the hero copy, meta and actions, adds the transparent
- **`components/machine-section.tsx`** becomes a controlled workbench: stage status and
- **`components/chapter-rail.tsx`** is the fixed bottom dock: progress rail, seven
- **`lib/board-motion.ts`** is the framework-free shared motion store: `scrollTurn`
- **`components/machine-scene.tsx`** keeps the single R3F `<Canvas>` (dynamic import in
### Scroll journey mechanics
- DOM order: `.journey` > `.journey-stage` (st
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

## Decision: ADR-14 - Orbital Workshop redesign with one persistent scroll-docked 3D stage

ADR-14 - Orbital Workshop redesign with one persistent scroll-docked 3D stage
**Status.** Accepted
**Context.** The owner approved the Orbital Workshop direction ("I love this, use it")
from `test-results/orbital-workshop-hero.html`, with one amendment: replace the mockup's
- **One committed visual language, not a theme toggle.** Root tokens in
- **Type system.** Fraunces Variable (roman + italic, full `opsz`/`wght` axes, Fontsource
- **One persistent stage.** `components/workshop-experience.tsx` (client) owns all
- **Glass bottom dock.** `components/chapter-rail.tsx` becomes a fixed bottom glass bar
- **HUD overlays.** The hero keeps its transparent `.hero-tease-frame` anchor, corners,
- **Scene and surface retint.** `components/machine-scene.tsx` uses navy fog `#070d19`,
- **Docs and evidence.** `docs/proposals/orbital-workshop.md` is expanded from proposal to

## Decision: ADR-15 - Single intro spin, scroll-driven 360-degree yaw and demand-rendered board

ADR-15 - Single intro spin, scroll-driven 360-degree yaw and demand-rendered board
**Status.** Accepted
**Context.** After reviewing the Orbital Workshop build, the owner amended the hero
motion: the board should spin once when the page loads instead of drifting continuously,
- **Shared motion store.** `lib/board-motion.ts` is a framework-free external store holding
- **Scroll-driven revolution.** Scroll turn is
- **Demand rendering and gated animation.** The single `<Canvas>` uses
- **Cached layout and CSS cost cuts.** `components/workshop-experience.tsx` caches the
- **Verification.** `tests/observatory.spec.ts` adds a dedicated journey that records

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

## Delta since previous context

- Added sections: architecture:orbital-workshop-and-persistent-journey-stage-task-orbital-workshop-redesign, decision:adr-14---orbital-workshop-redesign-with-one-persistent-scroll-docked-3d-stage, decision:adr-15---single-intro-spin-scroll-driven-360-degree-yaw-and-demand-rendered-board, source:components/calibration-pointer.tsx, source:docs/proposals/orbital-workshop-hero.html
- Changed sections: paths, requirements
- Removed sections: architecture:hardware-realism-full-build-view-and-release-guards-task-hardware-realism-full-build, decision:adr-11---warm-the-editorial-voice-and-rewrite-daniel-s-note, decision:adr-5---expand-into-a-multi-route-observatory-with-shared-content-modules, source:.edid/contracts/orbital-workshop-redesign.json, source:docs/proposals/orbital-workshop.md
- Paths added: app/fonts/instrument-serif-italic.woff2, app/fonts/instrument-serif-regular.woff2, app/fonts/jetbrains-mono-var.woff2, app/fonts/manrope-var.woff2, app/layout.tsx, components/atlas-art.tsx, components/calibration-pointer.tsx, components/chapter-rail.tsx (+7 more)
- Paths removed: .edid/state.json

## Token telemetry

- agents: ~338 tokens
- architecture:editorial-overhaul-and-github-pages-mirror-task-editorial-overhaul-pages-

…[context pack trimmed to configured token budget]
