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
| No touch/real-GPU testing | Unknown perf on low-end devices | Procedural geometry, DPR capped at 1.75, shadow map 1024; manual device check recommended | Open |

## Post-MVP / next steps

- Choose a host (e.g. Vercel or any Node host) and record a deployment run in
  `docs/operations.md`; deployment and observability adapters remain disabled until then.
- Optionally add real touch-device checks and a mid-range laptop FPS check.
- Optional future ideas from the brief: real GLB assets behind the same `HardwareId`
  contract, deep links to parts, ambient audio.
