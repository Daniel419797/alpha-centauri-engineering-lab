# Requirements

| ID | Requirement | Priority | Acceptance evidence |
|---|---|---|---|
| FR-1 | The page tells one gift story: a hero introducing a gift from Daniel to Jeffrey ("Schema Overlord"), a 3D machine section, a console, and a note from Daniel to Jeffrey. | Must | Browser journey + visual capture |
| FR-2 | The machine section renders a real 3D, studio-lit concept motherboard with recognizable CPU, RAM, NVMe SSD, chipset, rear I/O, and VRM models that can be orbited and zoomed. | Must | Browser journey (canvas present, status ready) + visual capture |
| FR-3 | Selecting any of the six components (chip or 3D model) focuses the camera and updates an inspector with name, role, description, and specs; Assembled/Exploded and Reset view work; Run workload animates pulses, fan, and meters for its duration, then resets. | Must | Browser journey + component state assertions |
| FR-4 | The console accepts documented commands (help, whoami, system.scan, hardware.inspect, schema.status, christmas.message, note, ls, clear) with unknown-command feedback; `note` opens the letter. | Must | Browser journey |
| FR-5 | The note opens with ceremony, can be closed by button, Escape, or backdrop, traps focus, restores focus, and preserves the original letter text. | Must | Browser journey (keyboard) |
| NFR-1 | Reliability and performance: production build succeeds; 3D is code-split with a loading state; WebGL errors/context loss show a 2D fallback without losing inspection. | Must | Build check + fallback browser test |
| NFR-2 | Accessibility and responsiveness: keyboard-operable controls with visible focus, semantic headings/landmarks, dialog semantics, reduced-motion support, no horizontal overflow at 390px, readable contrast. | Must | Playwright desktop + mobile + reduced-motion tests |
| NFR-3 | Maintainability and security: TypeScript strict passes, ESLint passes, no secrets or untrusted HTML injection, external links use `noreferrer`. | Must | `npm run lint`, `tsc --noEmit` |

## Quality requirements

| ID | Attribute | Measurable target | Acceptance evidence |
|---|---|---|---|
| NFR-1 | Performance | First-load JS does not include three.js; 3D chunk loads only on the client after initial paint; DPR capped at 1.75; no runtime font/HDRI/model downloads. | Build output + network/devtools inspection |
| NFR-2 | Reliability | Without WebGL the page still renders the hero, 3D fallback message, selectors, inspector, console, and note. | Playwright test overriding `getContext` |
| NFR-3 | Operability | All checks run locally with `npm run verify` (lint + typecheck + build + E2E). | Observed command output |

## Core workflows and recovery states

- Inspect: scroll to Machine -> click/drag 3D or press a component chip -> camera flies, inspector updates, pulses show.
- Workload: press Run -> status changes to processing, fan spins, meters animate, packets travel -> auto-resets.
- No WebGL: stage shows 2D schematic fallback; chips + inspector + workload meters still work.
- Console: submit commands; suggestions run on click; `note` opens dialog; `clear` clears output.
- Note: open from hero, nav CTA, sealed envelope, or console; Escape/backdrop/close button dismisses; focus returns.

## Observatory expansion (task `observatory-expansion`)

These requirements were approved through the four concept boards in `docs/concepts/` and
extend the original gift without changing its identity, note text or simulated-data rule.

| ID | Requirement | Priority | Acceptance evidence |
|---|---|---|---|
| FR-1 | **Signal Room** (`/signal`): a five-chapter 3D signal journey (Arrival → Fetch → Route → Persist → Reply) with play/pause, chapter step, scrub timeline, live captions, completion + replay, local progress persistence, reduced-motion stepwise mode and a labelled schematic fallback when WebGL is unavailable. Always labelled simulated. | Must | `tests/observatory.spec.ts` + signal fallback/reduced-motion journeys |
| FR-2 | **Specimen Atlas** (`/atlas`, `/atlas/[part]`): six specimen plates with deep links, `←`/`→` keyboard navigation, plate list and filmstrip, parchment field card, procedural SVG art, print-this-plate styles and a real 404 for unknown parts. | Must | `tests/observatory.spec.ts` Atlas journey |
| FR-3 | **The Overlord's Calibration** (`/overlord`): three-instrument ritual — clock 72 ± 2 MHz, fabric 50 ± 3, press-and-hold wax seal (~700 ms; one click under reduced motion) — unlocking a printable signed certificate `AC-2026-1225`, persisted locally, with Start over. | Must | `tests/observatory.spec.ts` Calibration journey |
| FR-4 | **Logbook and hidden Proxima** (`/logbook`, `/proxima`): an honest making-of scrapbook with links into the build; hidden epilogue reachable from footer star map and console with star chart, facts, simulated ping (disabled after use) and revisit state. | Must | `tests/observatory.spec.ts` Logbook/Proxima journey |
| FR-5 | **Homepage 2.0**: live 3D hero tease + cinematic handoff; chapter rail and Next-chapter links; six-stop guided workbench tour with non-selected dimming, engraved/brass gauges, drafting corners and plate caption; midnight star-chart interstitial with pull quote and plate strip; note ceremony (seal crack, envelope, unfold, Seal it again, post-note Calibration pointer); deliberate footer/colophon with star map, serial, Proxima star and off-by-default ambient sound. | Must | `tests/observatory.spec.ts` hero/tour/note + reduced-motion journeys |
| FR-6 | **Console 2.0**: `signal`, `atlas`, `overlord`, `logbook`, `proxima` route commands; rich `hardware.inspect` cards (single-card part lookup + invalid part hint); Tab completion with cycling panel; ↑/↓ history; type-on timing; calibrated badge and certificate summary via `overlord`; all original command behavior preserved. | Must | `tests/observatory.spec.ts` console journey + `tests/gift.spec.ts` |
| FR-7 | **Navigation and shell**: main nav (The Machine, Signal Room, Specimen Atlas, Console, The Note) with active states and mobile menu; Calibration discovered via note/console/footer/mobile menu; Logbook via footer/mobile menu; Proxima via footer star and console; shared subpage shell and custom 404. | Must | `tests/observatory.spec.ts` shell/mobile/footer assertions |
| FR-8 | **Continuity and invariants**: preserve Jeffrey Agadia ("Schema Overlord"), Alpha Centauri Engineering Division, Christmas 2026, Daniel's verbatim note text and engineering identity; label all activity simulated/illustrative; new routes are lazy-loaded static pages; no telemetry or backend. | Must | Code review + existing `gift.spec.ts` + network logs |
| NFR-1 | **Performance/build**: production build statically renders all 16 pages; 3D chunks stay dynamic; first-load JS stays in the ~103 kB shared + small per-route range; no runtime CDN/network assets. | Must | Build output + Playwright request logging |
| NFR-2 | **Accessibility/responsiveness**: keyboard and screen-reader semantics, focus management, reduced-motion variants, print styles, no horizontal overflow at 390px on all new routes, chapter rail never overlaps workbench/console at 1440px. | Must | Playwright desktop/mobile/rail + reduced-motion journeys |
| NFR-3 | **Maintainability/security**: strict TypeScript and ESLint clean; typed shared content modules; guarded storage access; React text rendering only; no secrets or dangerous HTML. | Must | `npm run lint`, `tsc --noEmit`, code review |
