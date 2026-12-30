# Handoff

- Completion state: Locally verified (EDID tasks `gift-redesign` and `observatory-expansion` complete after independent evaluation; not deployed)
- Last verified environment and date: Windows 11, Node.js (local), npm, system Google Chrome, 2026-12-30
- User-visible outcome: The Alpha Centauri gift site is a multi-page "engineering observatory" gift for Jeffrey Agadia ("Schema Overlord"). It includes the original 3D workbench and note; a five-chapter 3D Signal Room with play/scrub/step timeline and schematic fallback; a six-plate Specimen Atlas with deep links, keyboard navigation, print styles and 404 handling; the Overlord's Calibration ritual that unlocks a persistent printable certificate `AC-2026-1225`; a Logbook scrapbook; the hidden Proxima epilogue; a homepage with hero cinematic handoff, chapter rail, six-stop guided tour, note ceremony and footer colophon; and an expanded console with route commands, rich cards, Tab cycling, history and a calibrated certificate summary.

## Observatory expansion (2026-12-30)

- Routes added: `/signal`, `/atlas`, `/atlas/[part]` (six SSG plates), `/overlord`, `/logbook`, `/proxima`, plus custom not-found handling. All 16 pages are statically generated.
- Shared foundations: typed content modules; guarded versioned `localStorage` helper (`lib/progress.ts`, prefix `alpha-centauri:v2:`); local event helpers (`lib/gift-events.ts`); `SubpageShell`, `ChapterNext`, `ChapterRail`.
- Calibration state machine: clock target 72 ±2 MHz, fabric target 50 ±3, timed wax-seal hold (~700 ms; instant under reduced motion), persisted `{clock,fabric,schema,completed,completedAt,certificateId}`, printable certificate with `window.print()`, "Start over" reset.
- Homepage 2.0: hero 3D tease and handoff, chapter rail with overlap fix, six-stop guided tour with inspector sync and dimming, gauges/plate caption, midnight/star-chart interstitial, note ceremony (seal crack, envelope unfold, "Seal it again", Calibration pointer, reduced-motion safe), footer with links, serial, star map, Proxima star and off-by-default ambient sound.
- Console: `signal`, `atlas`, `overlord`, `logbook`, `proxima` commands; richer `hardware.inspect` cards; Tab cycling through completions; ↑/↓ history; calibrated summary badge and link to certificate; incomplete summary otherwise.
- Verification (2026-12-30): `npm run lint` exit 0; `npx tsc --noEmit` exit 0; production build exit 0 (16 static pages; first-load JS `/` 128 kB, `/atlas`/plates 117 kB, `/signal` 116 kB, `/overlord` 115 kB, `/proxima` 113 kB, `/logbook` 109 kB, shared 103 kB); EDID browser adapter 19 Playwright journeys passed in 8.7m (9 original `gift.spec.ts` + 10 new `observatory.spec.ts`); `npm audit --audit-level=moderate` 0 vulnerabilities (dev-only `minimatch` lockfile bump); 18 refreshed visual captures with zero horizontal overflow and no unexpected console errors. EDID independent evaluation `20261230T141334282Z-observatory-expansion`: lint, typecheck, production build, browser adapter all pass. See `docs/verification.md` for the full matrix and evidence paths.
- Fixes during verification: Atlas invalid plate route now returns a real 404 without `NoFallbackError`; console Tab cycles through offered completions; chapter rail no longer overlaps workbench/console at 1440px; Playwright per-test timeout raised to 240 s and browser adapter budget to 2400 s for the software-rendered local runner.
- Decisions recorded: ADR-5 (multi-route observatory with shared content modules), ADR-6 (guarded versioned local storage, no backend, printable certificate), ADR-7 (local HTML/CSS concept boards and procedural in-app visuals).

## Original redesign (2026-12-27)

- Built the 3D concept motherboard workbench (CPU, RAM, NVMe SSD, chipset/fabric, rear I/O, VRM) with orbit/zoom, part focus, inspector, assembled/exploded view, simulated workload and accessible 2D schematic fallback; local operator console; wax-sealed Daniel note dialog with focus trap; self-hosted fonts; responsive down to 390px and reduced-motion support.
- Verified: lint, typecheck, production build and the browser adapter (9 Playwright journeys) all passed; independent evaluation `20261227T032210353Z-gift-redesign` returned `pass`.

## Remaining risks and next actions

| Item | Impact | Next action | Status |
|---|---|---|---|
| No deployment | Site is local only | Pick hosting, deploy, record URL + checks in `docs/operations.md` and enable deployment/observability adapters | Open (owner decision) |
| 3D verified only with Chrome + software GL | Physical GPU/touch performance and real-speaker ambient audio unmeasured | Manual check on a laptop and a phone; confirm orbit/pinch, frame rate and audio | Open |
| Local build memory pressure | `next build` can fail if Windows commit charge is exhausted (e.g. dev server + heavy desktop apps) | Stop local dev servers / free memory before running production builds; `.next-verify` isolates verification builds | Environmental note |
| `postcss` override in `package.json` | Needed to clear `npm audit` without breaking Next | Re-check when Next 15.x patches its pinned postcss or when planning Next 16; remove the override then | Maintenance note |
| Git working tree uncommitted | Post-`b66d7e4` verification fixes, docs, tests, config and lockfile changes are not committed | Review `git diff`/status and commit when satisfied | Open |
