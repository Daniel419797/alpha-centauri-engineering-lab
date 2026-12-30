# Handoff

- Completion state: Locally verified (EDID task `gift-redesign` completed after independent evaluation `20261227T032210353Z-gift-redesign` returned `pass`; not deployed)
- Last verified environment and date: Windows 11, Node.js (local), npm, system Google Chrome, 2026-12-27
- User-visible outcome: The Alpha Centauri gift site is now a warm, dark "engineering observatory": editorial hero, real-time 3D concept motherboard (CPU, RAM, NVMe SSD, chipset/fabric, rear I/O, VRM) with orbit/zoom, part focus camera, inspector, assembled/exploded view, simulated workload, accessible 2D schematic fallback, local operator console, wax-sealed note with accessible letter dialog, responsive down to 390px, reduced-motion support.

## Changes and verification

- Rewrote the page as a server component (`app/page.tsx`) composing `SiteHeader`, `Hero`, `MachineSection` (client), parchment console section + `CommandConsole`, `NoteSection`, `SiteFooter`. Removed the old `components/architecture-lab.tsx`.
- Added the 3D stack: `components/machine-scene.tsx` (client-only R3F `<Canvas>`, lighting, camera rig, route pulses, floor fog, context-loss hook) and `components/scene/{board,part-models,atoms,pcb-textures}.tsx` (procedural geometry and canvas textures; no downloaded assets).
- Added typed hardware content in `components/hardware-data.ts`, note-open pub/sub in `lib/gift-events.ts`, and reveal-on-scroll helper in `components/reveal.tsx`.
- Self-hosted fonts (Instrument Serif, Manrope, JetBrains Mono) in `app/fonts/` loaded via `next/font/local`; rewrote `app/globals.css` with grouped tokens/sections and responsive/reduced-motion rules.
- Added `playwright.config.ts` (system Chrome, port 3100, `webServer` via `npm run start`) and `tests/gift.spec.ts` (9 journeys, visual captures in `test-results/visual/`).
- Added npm scripts `typecheck`, `test:e2e`, `verify`; updated `.gitignore` (`test-results/`, `*.tsbuildinfo`) and README.
- Verified: `npm run lint` exit 0; `npx tsc --noEmit` exit 0; `npm run build` exit 0 (115 kB first-load JS on `/`); Playwright 9 passed via EDID browser adapter; `npm audit` 0 vulnerabilities; visual review of desktop + mobile captures. EDID evaluation `20261227T032210353Z-gift-redesign`: lint, typecheck, production build, browser adapter all pass.

## Remaining risks and next actions

| Item | Impact | Next action | Status |
|---|---|---|---|
| No deployment | Site is local only | Pick hosting, deploy, record URL + checks in `docs/operations.md` and enable deployment/observability adapters | Open (owner decision) |
| `postcss` override in `package.json` | Needed to clear `npm audit` without breaking Next | Re-check when Next 15.x patches its pinned postcss or when planning Next 16; remove the override then | Maintenance note |
| 3D verified only with Chrome + software GL | Physical GPU/touch performance unmeasured | Manual check on a laptop and a phone; confirm orbit/pinch and frame rate | Open |
| Git working tree uncommitted | No commit created by the agent | Review `git diff`/status and commit when satisfied | Open |
