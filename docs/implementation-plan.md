# Implementation plan

Each milestone is a vertical slice with an observable result and its own verification.

| Milestone | User-visible outcome | Requirements | Verification | Status |
|---|---|---|---|---|
| M1 Foundation | Dependencies (`three`, R3F, drei, `@types/three`, Playwright), self-hosted fonts via `next/font/local`, design tokens, metadata, page shell | NFR-1, NFR-3 | lint, typecheck, build | Complete |
| M2 Observatory shell | Editorial hero with orbital emblem and gift copy, sticky header with scroll progress, parchment console section, wax-sealed envelope + accessible letter dialog, footer | FR-1, FR-4, FR-5, NFR-2 | Playwright journeys + visual review | Complete |
| M3 3D workbench | Studio-lit procedural motherboard (`board.tsx`, `part-models.tsx`, `pcb-textures.ts`) with six inspectable components, focus camera rig, assembled/exploded, workload simulation, 2D fallback | FR-2, FR-3, NFR-1, NFR-2 | Playwright + visual captures | Complete |
| M4 Verification and handoff | Full 9-test E2E suite, visual review desktop/mobile, docs/README updated, EDID evaluate, evidence and handoff | All | lint, tsc, build, Playwright, harness Evaluate | Complete |

## Dependencies and risks

| Item | Impact | Mitigation | Status |
|---|---|---|---|
| three.js bundle size | Larger client JS | Dynamic import with `ssr: false`; three.js excluded from first-load JS (115 kB route JS) | Mitigated (no explicit size budget set) |
| Headless WebGL in CI | E2E cannot see canvas | Playwright with system Chrome (`channel: "chrome"`) + SwiftShader flags; fallback also covered | Mitigated |
| R3F/React 19 version drift | Runtime errors | Pinned `@react-three/fiber` 9.x, `@react-three/drei` 10.x, `three` 0.188; verified by production build + browser | Mitigated |
| Custom fonts offline | Build failure if remote | woff2 subsets stored in `app/fonts/` and loaded via `next/font/local` | Mitigated |
| Mobile console overflow | Terminal clipped at 390px | `minmax(0, 1fr)` grid track + `min-width: 0` on `.console-window`; regression assertion added | Resolved |
| Bundled postcss advisory (Next 15.5.31 pins postcss 8.4.31) | `npm audit` 1 moderate + 1 high (build-time) | npm `overrides` lifts postcss to 8.5.35 (8.x-compatible) instead of forcing Next 16; audit now clean; revisit on Next upgrade | Resolved (ADR-4) |
| No touch/real-GPU testing | Unknown perf on low-end devices | Procedural geometry, demand rendering with gated idle loops, no shadow maps, DPR capped at 1.35 (Orbital revision); manual device check recommended | Open |

## Post-MVP / next steps

- Choose a host (e.g. Vercel or any Node host) and record a deployment run in
  `docs/operations.md`; deployment and observability adapters remain disabled until then.
- Optionally add real touch-device checks and a mid-range laptop FPS check.
- Optional future ideas from the brief: real GLB assets behind the same `HardwareId`
  contract, deep links to parts, ambient audio.

## Hardware realism, Full build view and release hygiene (`hardware-realism-full-build`)

| Milestone | User-visible outcome | Requirements | Verification | Status |
|---|---|---|---|---|
| H1 References and dossier | 12 credited, openly licensed hardware photos stored locally and mapped to modelled details in `docs/research/hardware-realism.md` | FR-1 | Dossier review | Complete |
| H2 Scene primitives and textures | Shared Selectable/useLift/useGlow/Instances/Capacitor helpers and expanded procedural PCB/decal textures | FR-2, FR-3, NFR-1, NFR-4 | lint, typecheck | Complete |
| H3 Detailed board and parts | Rebuilt motherboard and six component models with realistic proportion, labels and small hardware | FR-2, FR-3, NFR-1 | Visual captures + browser journeys | Complete |
| H4 Full build view | Third "Full build" view mounting the selectable board in a detailed showcase tower with fans, cooler, vertical GPU, shroud and cables | FR-4, NFR-1, NFR-2 | Full build browser journeys, mobile, reduced motion, fallback | Complete |
| H5 Copy and release guards | Live source free of em/en dashes; release records current; repair packets resolved; guard scripts in `verify` | FR-5, FR-6 | `check:copy`, `check:docs`, docs review | Complete |
| H6 Final verification and mirror | Full gate suite, independent evaluation, commit/push `main`, republish `out/` to `gh-pages`, public mirror smoke | FR-7, FR-8 | Harness Evaluate + public URL checks | Complete (`gh-pages` commit `3c4becf`, 13/13 HTTP checks, 24/24 live browser checks) |

### Risks and mitigations

| Item | Impact | Mitigation | Status |
|---|---|---|---|
| Tower geometry adds software-WebGL render cost | Slower screenshots/frame rate on SwiftShader | Tower only mounts in tower mode; instancing/merged geometry; DPR cap; verify timings in Playwright | Monitoring |
| RoundedBox radius larger than half thickness | Broken/inverted geometry | Audited all RoundedBox calls and clamped radii below half minimum dimension | Resolved |
| Em/en dash regressions | Copy audit drift | `npm run check:copy` wired into `verify` and contract | Resolved |
| Stale release records | Handoff/ops drift | `npm run check:docs` wired into `verify` and contract | Resolved |

## Orbital Workshop redesign (`orbital-workshop-redesign`)

| Milestone | User-visible outcome | Requirements | Verification | Status |
|---|---|---|---|---|
| O1 Fonts and tokens | Fraunces Variable (roman + italic), Geist Variable and Geist Mono Variable self-hosted with OFL licenses; superseded fonts removed; midnight/ice/amber token layer applied | FR-1, FR-2, NFR-3 | lint, typecheck, loaded-font and token assertions, `pages-mirror` font loading | Complete |
| O2 Persistent journey stage and motion | Sticky full-viewport stage with the single dynamic `MachineScene`; exploded hero preview with one 1.2 s load-in intro spin and no idle spin; scroll-driven clockwise 360-degree yaw plus scale/translate docking into the workbench slot, upright at dock and reversible on scroll back; demand rendering, gated idle loops, cached layout and zero idle frames; deep-link and reduced-motion snap behavior | FR-3, NFR-1, NFR-2 | Orbital Workshop and dedicated intro/scroll-yaw journeys, hero/tour, reduced-motion and fallback journeys, motion probe | Complete |
| O3 Dock, telemetry and overlays | Fixed glass bottom dock with progress rail, seven chapters and view controls; orbital telemetry card; stage markers, captions, status pills and handoff glow; chapter renumbering | FR-1, FR-3, FR-5, NFR-2 | Dock and telemetry assertions in Orbital Workshop journey + captures | Complete |
| O4 Subpages, letter and print | Signal Room, Atlas, Logbook, Overlord calibration/certificate, Proxima, console, note ceremony, footer and 404 restyled; opened letter and print sheets retain paper tokens | FR-6, NFR-2 | Subpage, print and mobile journeys + refreshed captures | Complete |
| O5 Proposal and dossier | Expanded `docs/proposals/orbital-workshop.md` with final type pairing, storyboard, creative feature set and considered/deferred/rejected ideas | FR-4 | Document review | Complete |
| O6 Verification and release | Full checks and Playwright suite, independent EDID evaluation, docs updated, `main` pushed, `out/` regenerated and republished to `gh-pages`, mirror verified | FR-7, FR-8 | Contract checks, Harness Evaluate, mirror verification | In progress |

### Risks and mitigations

| Item | Impact | Mitigation | Status |
|---|---|---|---|
| Sticky transformed canvas on software WebGL | Slow slide-to-dock capture and scroll timing | Demand rendering and gated idle loops (0 draws at idle); cached layout with only scrollY read per rAF; no per-frame React state; shadows and auto-rotate off; DPR capped at 1.35; backdrop blur removed except rail; dedicated journey with generous budgets | Mitigated (verified in software-WebGL Chrome; 26.9 fps median 33.4 ms during a rapid scripted scroll; physical GPU unbenchmarked) |
| Dark tokens leaking into print or the letter | Unreadable certificate/Atlas print or letter | Scoped paper tokens for `.letter`/`.certificate`; explicit `@media print` reassertion block; print captures reviewed | Resolved |
| Fixed bottom dock overlapping stage or telemetry on 390px | Clipped board, covered telemetry or horizontal overflow | Measured dock/stage/telemetry bounds in journeys; mobile telemetry card compacted to 152px and hidden secondary rows | Resolved |
| `next dev` holding default `.next` during builds | Build fails with missing chunks (seen as `MODULE_NOT_FOUND`) | Stop dev server before `npm run build` / evaluation; `build:pages` swaps `.next` aside and restores it | Environmental note |
| GitHub Actions billing lock | Pushes do not update the public mirror | Manual `gh-pages` republish from `out/` (ADR-12) | External gate |
