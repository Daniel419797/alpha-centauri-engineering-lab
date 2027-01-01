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

## Editorial overhaul and GitHub Pages mirror (task `editorial-overhaul-pages-mirror`)

> **Revision 2 (2026-12-31, owner request).** The first pass set a dry-humoured editorial
> voice and kept Daniel's original note verbatim. The owner asked for warmer copy that feels
> like a Christmas gift from a friend, and for a better letter from Daniel. FR-1 and FR-4 are
> amended accordingly: the letter body is rewritten as a sincere personal letter (not dry or
> jokey), identity strings and Daniel's signature stay, and the "note text verbatim" clause
> applies only to earlier tasks. All functional, accessibility and hosting requirements stand.

| ID | Requirement | Priority | Acceptance evidence |
|---|---|---|---|
| FR-1 | **Voice**: all route and component copy (hero, workbench, console, note frame, interstitial, calibration pointer, footer, Signal Room, Atlas, Calibration, Logbook, Proxima, 404, metadata, console lines) is rewritten in one warm, personal, gift-letter editorial voice — sincere and human, never dry-jokey or AI-slop — while preserving Jeffrey Agadia ("Schema Overlord"), Alpha Centauri Engineering Division and Christmas 2026. | Must | Code review + Playwright journeys |
| FR-2 | **Visual system**: replace the dark green/copper/lime observatory with a paper-and-ink workshop-manual system (warm paper, ink, cobalt, vermilion, highlighter yellow; upright serif display; plain sentence-case labels; square controls); remove orbital rings, radial glows, film grain, wallpaper grids, mono all-caps kickers and decorative FIG/PLATE chrome. | Must | Visual captures + CSS review |
| FR-3 | **Homepage hero**: framed 3D board tease on a colored plate with plain caption and meta; preserves live 3D tease, handoff to workbench and WebGL fallback. | Must | Playwright journeys + captures |
| FR-4 | **Homepage sections**: workbench, cobalt signal band + plate strip, console, envelope note ceremony, calibration pointer and footer are restyled and recopied; all interactions, focus management and the note ceremony are preserved, and Daniel's letter is rewritten as a warmer personal Christmas letter (revision 2). | Must | `tests/gift.spec.ts` + `tests/observatory.spec.ts` |
| FR-5 | **Subpages**: Signal Room, Atlas plates, Calibration certificate, Logbook, Proxima epilogue and 404 use the new system and copy while preserving simulation labels, keyboard navigation, local progress, print styles and reduced-motion behaviour. | Must | Playwright subpage journeys |
| FR-6 | **Ornament removal**: decorative orbit SVGs, star-chart interstitial sky, drafting corners and certificate orbit chrome are removed from the DOM; the interstitial becomes a solid cobalt typographic band with the six Atlas links. | Must | Code review + captures |
| FR-7 | **Accessibility and resilience**: readable contrast on paper and ink surfaces, visible focus, no horizontal overflow at 390px on all routes, reduced-motion overrides, print isolation and WebGL fallbacks continue to pass. | Must | Playwright desktop/mobile/reduced-motion/fallback/print checks |
| FR-8 | **Tests, docs and assets**: test expectations that referenced decorative copy are updated to the new copy; favicon, metadata, requirements, decisions, architecture, verification log and README reflect the new direction and mirror. | Must | Repo review + passing checks |
| FR-9 | **Permanent GitHub Pages mirror**: `npm run build:pages` emits a static export under `/alpha-centauri-engineering-lab` with `.nojekyll`; a GitHub Actions Pages workflow builds and deploys it; the public mirror URL loads all routes and assets, and the temporary hosts workaround is removed. | Must | `build:pages` log + local static-mirror smoke + public URL check |
| NFR-1 | **Build and performance**: lint, typecheck, production build and Pages export pass; first-load JS stays code-split with three.js deferred; no runtime external requests or CDN assets. | Must | Build logs + Playwright request logging |
| NFR-2 | **Browser verification**: every Playwright journey passes against the production server with screenshots captured at 1440px and 390px. | Must | Browser adapter evidence |
| NFR-3 | **Security and privacy**: no secrets, telemetry, backend, unguarded storage or untrusted HTML injection; external links keep `rel="noreferrer"`. | Must | Lint/typecheck + code review |
| NFR-4 | **Operational continuity**: Vercel deployment remains valid and the Pages mirror is served from `main` by CI without manual build artifacts committed. | Must | Workflow run + public URL check |

## Hardware realism, Full build view and release hygiene (task `hardware-realism-full-build`)

| ID | Requirement | Priority | Acceptance evidence |
|---|---|---|---|
| FR-1 | **Reference dossier**: open-licensed photographic references for motherboard, CPU socket, DDR5, M.2, rear I/O, GPU, CPU cooler and tower interiors are stored locally with credits in `docs/research/hardware-realism.md` and mapped to modelled details; plates are study-only and never bundled or fetched at runtime. | Must | Dossier file + `out/` inspection |
| FR-2 | **Detailed motherboard/PCB**: multi-layer mask/silkscreen, traces/vias, mounting screws, LGA socket + retention, DIMM/PCIe slots with latches, armored slots, M.2 sockets/standoffs, 24-pin/EPS/SATA/fan headers, chipset heatsink, VRM inductors/capacitors, audio section, detailed rear I/O and silkscreen. | Must | Browser journey + visual captures |
| FR-3 | **Detailed component models**: processor, memory, NVMe storage, chipset/fabric, rear I/O and power delivery rebuilt with reference-informed shape, materials, labels and small parts; repeated geometry instanced. | Must | Browser journey + visual captures |
| FR-4 | **Full build view**: third segmented view places the same selectable board in a detailed mid-tower showcase PC (frame, glass, vertical GPU with fans, tower cooler, six case fans, PSU shroud, braided cables, lighting) while preserving orbit/zoom, Reset view, focus camera, guided tour, workload simulation, reduced motion, fallback and mobile layout. | Must | `tests/gift.spec.ts` Full build journeys |
| FR-5 | **Copy punctuation**: no U+2013/U+2014 in `app/`, `components/` or `lib/`; voice, identity strings, note, simulated-data disclaimers and meaning unchanged; tests updated. | Must | `npm run check:copy` + Playwright |
| FR-6 | **Release records**: `docs/operations.md` filled; `docs/handoff.md` reflects locally verified plus public mirror state; stale open repair packets resolved; requirements, architecture, plan, decisions and verification updated. | Must | `npm run check:docs` + review |
| FR-7 | **Verification coverage**: Playwright journeys cover Full build toggle, caption, component focus, reset, PSU shroud click, workload, return to board, 390px overflow, reduced motion and fallback; refreshed captures include tower views. | Must | Playwright suite + screenshots |
| FR-8 | **Build and mirror**: lint, strict typecheck, copy/docs audits, production build and Pages export pass; regenerated `out/` is republished to `gh-pages` and the public mirror serves the new build. | Must | Contract checks + public URL smoke |
| NFR-1 | **Performance / no external assets**: three.js stays dynamically imported; tower geometry only mounts in Full build; instancing/merged geometry/canvas textures used; no CDN, image or font requests added. | Must | Build output + Playwright request logging |
| NFR-2 | **Accessibility / responsiveness**: segmented group labelled "Machine view" with `aria-pressed`, keyboard focus, reduced-motion instant transitions, 2D fallback, no horizontal overflow at 390px for Full build. | Must | Playwright journeys + captures |
| NFR-3 | **Security / privacy**: no backend, telemetry, secrets, untrusted HTML or unguarded storage; all visuals procedural or local; simulated disclosures retained. | Must | lint/typecheck + request logging |
| NFR-4 | **Maintainability**: strict TypeScript and ESLint clean; shared scene helpers and materials; small readable components. | Must | lint + typecheck |

## Orbital Workshop redesign (task `orbital-workshop-redesign`)

Direction approved by the owner from the local reference mockup, amended with a new
self-hosted type pairing (Fraunces Variable, Geist Variable, Geist Mono Variable) and
implemented as the site's single visual language. Full proposal and creative dossier:
`docs/proposals/orbital-workshop.md`; architecture decision: ADR-14.

| ID | Requirement | Priority | Acceptance evidence |
|---|---|---|---|
| FR-1 | **Orbital Workshop visual system**: midnight ink/graphite surfaces, warm ivory type, signal amber actions, ice-blue telemetry, frosted glass HUD panels, thin rims, soft glows, orbital rings, star dust, compact glass top bar and a fixed bottom chapter and view dock across the site. | Must | Theme tokens and dock computed-style assertions in `tests/observatory.spec.ts` + visual captures |
| FR-2 | **Type system**: Fraunces Variable (roman + italic, full axes) for display and accents, Geist Variable for UI/body, Geist Mono Variable for telemetry and micro labels; WOFF2 files and OFL licenses stored in the repo, wired via `next/font/local`, zero runtime font requests, old Instrument Serif / Manrope / JetBrains Mono files removed. | Must | `app/fonts/`, `app/layout.tsx`, loaded-font assertions, `pages-mirror.spec.ts` font loading |
| FR-3 | **Persistent scroll-docked stage and motion**: one dynamically imported 3D stage spans hero and workbench; exploded hero preview with copy, telemetry, markers and caption overlaid plays one load-in intro spin that ends upright and never spins in idle; scroll descent scales and docks the board into the workbench slot while driving one continuous clockwise 360-degree yaw around its vertical axis that finishes upright exactly at docking and reverses smoothly on scroll back; no second WebGL scene; deep links to `#machine` open docked and upright; reduced motion skips the intro spin and animated turn and snaps directly between hero and docked resting states; WebGL failure keeps hero fallback and schematic workbench. | Must | "Orbital Workshop theme carries the persistent board from hero to docked workbench", "the board plays one intro spin and a continuous clockwise scroll turn that docks upright", hero/tour, reduced-motion and fallback journeys |
| FR-4 | **Expanded proposal and dossier**: `docs/proposals/orbital-workshop.md` records the new type pairing, scroll-descent storyboard, creative feature set (telemetry card, journey meter, stage markers/captions, glass dock views, living status pills, ambient star field/orbits) and the dossier of considered, deferred and rejected experimental ideas. | Must | Document review |
| FR-5 | **Preserved functionality**: routes, warm voice, Daniel's letter, simulated-data disclosures, no em/en dashes in `app/`, `components/`, `lib/`, hero handoff, six parts and inspector, Assembled / Exploded / Full build and Reset view, orbit and Ctrl+wheel zoom vs page scroll, guided tour, workload, keyboard/focus, reduced motion, fallback, 390px without horizontal overflow, static export under the Pages subpath. | Must | `tests/gift.spec.ts`, `tests/observatory.spec.ts`, `tests/pages-mirror.spec.ts`, `check:copy` |
| FR-6 | **Subpage restyle and print**: Signal Room, Atlas and plates, Logbook, Overlord calibration and certificate, Proxima, console, note ceremony (opened letter keeps warm ivory paper), footer and 404 share the Orbital language; certificate and Atlas plates print ink-on-paper; no runtime external assets. | Must | Subpage journeys, print captures, request logging |
| FR-7 | **Verification coverage**: Playwright journeys verify the scroll-docked stage, intro spin, scroll-driven clockwise yaw ending upright at dock, docking continuity, reverse scroll, zero idle frames, reduced-motion and fallback behavior, dock chapters/views, font and theme application, and preserved behavior; refreshed desktop, mobile, print and reduced-motion captures reviewed. | Must | Full Playwright suite + `test-results/visual/orbital/` |
| FR-8 | **Release records and mirror**: decisions, verification, implementation plan, architecture, handoff and proposal status updated; lint, typecheck, copy audit, docs audit, production build and Pages export green; `main` committed/pushed; `out/` regenerated and republished to `gh-pages`; live mirror verified. | Must | Contract checks, EDID evaluation, mirror verification |
| NFR-1 | **Performance and resilience**: three.js stays in one lazily loaded client chunk; scene uses demand rendering with gated idle effects and zero WebGL frames at rest; shadow maps and auto-rotate are off; DPR is bounded to [1, 1.35]; layout is cached and refreshed on resize/ResizeObserver/transition/font load, with only scrollY read per rAF; scroll progress, transforms and yaw write CSS variables/data attributes/transforms without per-frame React renders; CSS backdrop filters are limited to the chapter rail and animated glow blur is replaced; export works offline from local assets. | Must | Build output, code review, request logging, motion probe, new Playwright motion journey |
| NFR-2 | **Accessibility and responsiveness**: visible focus, AA contrast on dark glass, keyboard-operable dock and controls, reduced-motion parity, readable fallback, semantic headings, no horizontal overflow from 390px upward. | Must | Playwright desktop/mobile/reduced-motion/print journeys |
| NFR-3 | **Security and privacy**: no backend, analytics, secrets, untrusted HTML or external runtime requests; only local WOFF2 fonts and OFL license records added. | Must | lint, typecheck, request logging, code review |
| NFR-4 | **Maintainability**: strict TypeScript and ESLint clean; shared workbench state lifted into one workshop orchestrator; small presentational components; theme isolated in a clearly marked override layer. | Must | lint, typecheck, code review |
