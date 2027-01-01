# Verification

All checks below were run locally on Windows against the working tree on 2026-12-27.
This section is a historical record of that build: deployment status has since changed
(the public GitHub Pages mirror is live; see the 2026-12-31 sections below), while runtime
monitoring still does not exist by design.

## Acceptance matrix

| Requirement | Evidence | Environment | Result | Date |
|---|---|---|---|---|
| FR-1 Gift story (hero, machine, console, note) | `tests/gift.spec.ts` "hero, observatory sections…"; visual captures `test-results/visual/desktop-01-hero.png`, `desktop-03-console.png`, `desktop-04-note.png` | Next production build + Chrome 1440×900, 390×844 | Pass | 2026-12-27 |
| FR-2 Real 3D studio-lit motherboard (6 parts, orbit/zoom) | `expectSceneReady` asserts a sized WebGL canvas and loader removal; visual captures `desktop-02-machine-overview.png`, `desktop-05-memory-focus.png`, `desktop-06-exploded.png`, `desktop-07-exploded-reset.png`; six focus presets rendered in the 3D scene | Chrome (system channel) with SwiftShader flags | Pass | 2026-12-27 |
| FR-3 Component selection, focus, inspector, assembled/exploded, reset, workload simulation | "component chips drive the inspector and the 3D view controls"; "the simulated workload runs, announces status and resets to idle" (meters 92/84, status text, disabled button, auto-reset, focus return); `desktop-08-workload-running.png` | Chrome 1440×900 | Pass | 2026-12-27 |
| FR-4 Console commands, chips, unknown input, `note` opens letter | "console answers typed commands, chips and unknown input, and clears" (`help`, `whoami`, `SCHEMA.STATUS` case-insensitive, `hardware.inspect`, chip click, unknown command, `sudo`, `christmas.message`, `note`, `ls`, `clear`, `help`) | Chrome 1440×900 | Pass | 2026-12-27 |
| FR-5 Note ceremony, closes via button/Escape/backdrop, focus trap + restore, original letter text | "Daniel's note opens from the hero and the envelope, traps focus and closes" (verbatim letter assertions, Shift+Tab wrap, Escape + backdrop + close button, focus restore, body scroll lock); `desktop-09-note-dialog.png`, `mobile-06-note-dialog.png` | Chrome 1440×900 and 390×844 | Pass | 2026-12-27 |
| NFR-1 Build, code-split 3D, loading state, WebGL fallback | Production build (first-load JS for `/` is 115 kB; three.js only in the lazy 3D chunk); "WebGL failure falls back to an accessible, fully working 2D schematic" (`getContext` override → `machine-fallback` visible, 6 hotspots, RAM selection, simulated workload, no canvas); `desktop-11-fallback.png`, `desktop-12-fallback-workload.png` | Node build + Chrome | Pass | 2026-12-27 |
| NFR-1 Performance targets (DPR cap 1.75, no runtime asset CDN) | Code review: `dpr={[1, 1.75]}`, procedural geometry/canvas textures, `<Environment>` with local `<Lightformer>`s, `next/font/local` fonts in `app/fonts/`; network log has only same-origin static assets | Code review + browser | Pass (no FPS benchmark on physical GPU) | 2026-12-27 |
| NFR-2 Accessibility and responsiveness | Skip link test; keyboard chip activation (`Enter`); `aria-pressed` and `role="meter"` assertions; dialog semantics/focus trap; reduced-motion test; mobile 390px test (no horizontal overflow, console window fits, envelope + dialog usable); visual captures | Chrome, `reducedMotion: "reduce"`, 390×844 viewport | Pass | 2026-12-27 |
| NFR-3 Maintainability and security | `npm run lint` exit 0; `npx tsc --noEmit` exit 0; no `dangerouslySetInnerHTML`; React text rendering for terminal output; external GitHub link uses `rel="noreferrer"`; no secrets | Local toolchain | Pass | 2026-12-27 |

## Automated gates

| Command | Observed result | Date |
|---|---|---|
| `npm.cmd run lint` | Exit 0, no ESLint errors or warnings | 2026-12-27 |
| `npx.cmd tsc --noEmit` | Exit 0, no type errors | 2026-12-27 |
| `npm.cmd run build` | Next.js 15.5.31 compiled successfully; static routes `/`, `/_not-found`, `/icon.svg`; `/` 12.4 kB page, 115 kB first load JS (shared 103 kB) | 2026-12-27 |
| `npx.cmd playwright test` | 9 passed (system Chrome, production server on port 3100) — hero/story, component + view controls, workload lifecycle, console, note dialog, stage wheel scrolling, mobile 390px, reduced motion, WebGL fallback | 2026-12-27 |
| `npx.cmd playwright test` (inside EDID harness browser adapter) | 9 passed in 2.7m; adapter result `pass` | 2026-12-27 |
| `npm.cmd audit` | 0 vulnerabilities after overriding Next's bundled `postcss` 8.4.31 → 8.5.35 (was 1 moderate + 1 high; forcing the npm fix would have upgraded to Next 16) | 2026-12-27 |

Notes:

- The initial E2E run exposed two failures that were fixed: a stale footer assertion
  (`no hardware is measured or monitored`) and workload focus restore firing while the
  button was still disabled. The focus effect now waits for `running` to become false
  before returning focus.
- Visual QA exposed a mobile console overflow (the terminal window rendered 448px wide
  inside the 390px viewport and was clipped by the parchment section). Fixed with
  `grid-template-columns: minmax(0, 1fr)` and `min-width: 0` / `width: 100%` on
  `.console-window`; the mobile test now asserts the console window's right edge stays
  within 390px.
- The hero coordinate annotation was moved out from under the "FIG. 01" tag, and a scene
  fog fades the far floor edge into the stage background.

## Runtime scenarios

| Scenario | Ground truth | Observed result | Result |
|---|---|---|---|
| Desktop first load | Hero visible, no console errors, no failed requests | Hero rendered with orbital emblem; 3D canvas mounted at 1280×~700 inside the stage; status "System ready"; zero console/page errors | Pass |
| Component inspection | Selecting a chip or 3D model focuses the camera and updates inspector | RAM click → inspector "System memory / Active working state", specs include "Two populated DIMMs", `aria-pressed` moved from CPU to RAM; keyboard Enter on "System interconnect" selected it; all six parts verified | Pass |
| Exploded / Assembled / Reset view | Toggles update `aria-pressed` and sub-assemblies lift; reset returns camera to overview | Verified via assertions and captures `desktop-06-exploded.png`, `desktop-07-exploded-reset.png` | Pass |
| Simulated workload | Run disables button, meters jump to 92%/84%, status changes, then auto-resets and refocuses Run | Assertions passed; auto-reset after `WORKLOAD_DURATION_MS` (2800ms); focus returns to Run; "illustrative simulation" fineprint present | Pass |
| Console | Documented commands and errors behave per registry; `note` opens dialog | All commands and unknown/`sudo` paths verified; `clear` shows empty state; `note` opens dialog and Escape closes it | Pass |
| Note dialog | Opens from hero button, envelope, console; focus trap; Escape/backdrop/close; focus restored | Verified in desktop and 390px tests | Pass |
| Mouse wheel over 3D stage | Plain wheel scrolls page; Ctrl+wheel is captured for zoom | Plain wheel scrolled the page (>150px); Ctrl+wheel left `scrollY` within 10px | Pass |
| Mobile 390px | No horizontal overflow, every section usable, modal within viewport | `scrollWidth - clientWidth` ≤ 1 at hero, workbench, workload, console, note, footer; dialog width ≤ 390 | Pass |
| Reduced motion | Animations off, reveals immediately visible, interactions still work | Orbit animation `none`; reveal opacity 1/transform none; note dialog and workload still work | Pass |
| No WebGL | 2D schematic replaces canvas, hotspots/inspector/workload remain usable | Fallback visible, status "Schematic mode", 6 hotspots, RAM selectable, workload runs against schematic | Pass |
| Visual review | Editorial polish at 1440px and 390px | Captures reviewed in `test-results/visual/`: hero, machine overview, memory focus, exploded/reset, workload running, console, envelope, note dialog, fallback, mobile hero/stage/console/note/dialog | Pass |

## Unresolved evidence

- **Deployment / observability adapters:** not run. No hosting target has been chosen, and
  there is no deployed URL, telemetry, or production monitoring yet. `docs/operations.md`
  is intentionally unfilled until hosting is decided.
- **Real-device / physical GPU performance:** 3D was verified in Chrome with software GL
  (SwiftShader flags) and no FPS or bundle-size budget measurement on physical hardware.
- **Touch gestures:** orbit/zoom is standard `OrbitControls` pointer handling; automated
  coverage is mouse-based plus zoom hint copy, not a real touch device.
- **External security review:** not performed. The dependency audit is clean and the app has
  no backend, auth, secrets, or user input reaching a server, but no third-party pen test
  or security adapter run has been recorded.

## Current completion state

Locally verified. Not deployed. EDID task `gift-redesign` completed after an independent
evaluation (`20261227T032210353Z-gift-redesign`, verdict `pass`): lint, typecheck,
production build, and the browser adapter (9 Playwright journeys) all passed. Evidence is
stored under `.edid/evidence/` and `.edid/adapter-evidence/`.

# Observatory expansion verification (2026-12-30)

All checks below were run locally on Windows against the working tree on 2026-12-30.
The verification build used `NEXT_DIST_DIR=.next-verify` so it did not disturb the existing
`next dev` `.next` folder. No deployment, hosting, analytics or external monitoring exists.

## Acceptance matrix — task `observatory-expansion`

| Requirement | Evidence | Environment | Result | Date |
|---|---|---|---|---|
| FR-1 Signal Room (5 chapters, play/step/scrub, captions, completion, restore, fallback, reduced motion) | `tests/observatory.spec.ts`: "signal room plays, scrubs, completes and remembers its place" (chapter jump, range scrub, play/pause, complete + Replay, localStorage `{chapter:4,furthest:4,completed:true}`, reload restore, next link `/overlord`); "signal room shows its schematic fallback when WebGL is unavailable" (`getContext` override → `[data-testid='signal-fallback']`, no canvas, Route chapter caption); reduced-motion test (Play steps one chapter per click, clock stays `00:04`); no external requests | Production build + Chrome, reduced-motion media, 1440×900 | Pass | 2026-12-30 |
| FR-2 Specimen Atlas (6 plates, deep links, `←`/`→`, lab card, filmstrip, print, 404) | "specimen atlas deep-links, turns with arrow keys, prints and handles unknown plates": default cpu, 6 plate links + 6 strip cards, note text, ArrowRight/Left wrap-around, `/atlas/memory` deep link, plate-link navigation to storage, prev/next hrefs, print button calls `window.print()` once, print media hides header/side/filmstrip/actions and keeps plate + art + card, `/atlas/not-a-part` HTTP 404 with 404 page and return links | Production build + Chrome, screen + print media | Pass | 2026-12-30 |
| FR-3 Overlord's Calibration (3 instruments, hold seal, certificate, persistence, reset, reduced motion) | "the Overlord's Calibration unlocks a persistent printable certificate": defaults 58/34 and disabled seal, 60 MHz rejected ("12 MHz off"), 70 MHz in tune + slider lock, 50 fabric balanced + seal armed, early release message + no certificate, ~950 ms hold issues certificate AC-2026-1225 with copy/name/signature/serial, localStorage payload `{clock,fabric,schema,completed,certificateId}`, print button calls `window.print()` once, reload keeps certificate, Start over clears storage + defaults; reduced-motion test confirms one click seals instantly and certificate animation-name is `none` | Production build + Chrome, reduced motion | Pass | 2026-12-30 |
| FR-4 Logbook + hidden Proxima (scrapbook links, star chart, ping, revisit) | "logbook, hidden Proxima and footer links connect the observatory": 6 `.log-entry`, 6 facts, 5 visit links with hrefs `/`, `/#machine`, `/signal`, `/atlas`, `/overlord`; `/proxima` 7 stars in the sky, labelled star chart image, 4 facts incl. 4.2465 light-years, ping disables and changes label, ping ring + photons note, storage `{visited:true}`, reload shows "Welcome back."; footer Proxima star link navigates to `/proxima`; ambient toggle defaults off, toggles on/off | Production build + Chrome | Pass | 2026-12-30 |
| FR-5 Homepage 2.0 (hero tease + handoff, chapter rail/next links, tour, gauges/caption, interstitial, note ceremony, footer) | "hero hands off to the workbench and the guided tour walks all six stops": hero tease canvas/markers/fig, signal interstitial quote + 6 plate chips with `/atlas/cpu` first, Explore handoff observed via MutationObserver (`is-handoff` + `is-receiving`), hash/scroll, tour stops 1→6 with inspector sync/dimming/caption, finish refocuses start button, chapter rail right of workbench and console boxes at 1440, Next-chapter links `#console`/`#note`, post-note `/overlord` + `/logbook` links; "note ceremony seals again, persists the cracked seal and points to calibration": envelope hint, cracked state, Seal it again clears storage + re-forms envelope, close persists `{opened:true}`, reload honors cracked state; original gift note/letter text still passes `tests/gift.spec.ts` | Production build + Chrome 1440×900 | Pass | 2026-12-30 |
| FR-6 Console 2.0 (route commands, cards, Tab, history, calibrated summary) | "console supports new commands, rich cards, tab completion, history and the certificate summary": 6 cards + memory single card with atlas links, `gpu` invalid hint, Tab completion single match + `s` cycles `system.scan → schema.status → signal` with completions panel/Escape, ↑/↓ history + draft restore, incomplete `overlord` message + link, seeded completed calibration → `CALIBRATED · AC-2026-1225` badge + certificate summary lines + "View and print your certificate", commands `signal`/`atlas`/`logbook`/`proxima` navigate to their pages; original command test still passes in `tests/gift.spec.ts` | Production build + Chrome 1440×900 | Pass | 2026-12-30 |
| FR-7 Navigation/shell (header/mobile menu/footer/404, active states) | Hero/console/footer journeys cover header links, chapter navigation, footer links and Proxima star; mobile test opens menu, verifies `/overlord` and `/logbook` links, Escape closes, menu link navigates to `/logbook`; 404 journey checks return links | Production build + Chrome 1440/390 | Pass | 2026-12-30 |
| FR-8 Continuity/invariants (identity, original note, simulated labels, static routes, no telemetry) | Original `tests/gift.spec.ts` 9 journeys still pass unchanged (hero copy "For the mind…", Schema Overlord meta, original verbatim letter text, console legacy messages, footer "Made by Daniel" + "no hardware is measured or monitored", fallback invariants); Atlas/Signal/Calibration/Logbook/Proxima copy labels simulations; all 16 routes static in build; new journeys assert no external requests | Code review + existing + new Playwright journeys | Pass | 2026-12-30 |
| NFR-1 Performance/build (static routes, lazy 3D, no runtime CDN) | Production build: 16/16 static pages; first-load JS `/` 128 kB, `/atlas` (+ plate) 117 kB, `/signal` 116 kB, `/overlord` 115 kB, `/proxima` 113 kB, `/logbook` 109 kB, shared 103 kB; 3D scenes client-only dynamic imports; all tested pages log zero external requests; fonts self-hosted | Node build + browser request logging | Pass (no physical-GPU FPS benchmark) | 2026-12-30 |
| NFR-2 Accessibility/responsiveness (keyboard, reduced motion, print, 390px, rail non-overlap) | Mobile subpages test at 390×844: `/signal`, `/atlas`, `/atlas/memory`, `/overlord`, `/logbook`, `/proxima` all overflow ≤ 1px; signal stage + issued certificate stay within viewport; mobile menu accessible; reduced-motion test covers Signal stepping, instant wax seal, note dialog animation none, Proxima red dwarf animation none; Atlas keyboard/print journey; hero test asserts rail box starts at/after workbench and console right edges at 1440; visual captures show compact rail labels (hover/focus reveal, permanent only ≥1680px) | Chrome 1440×900 + 390×844 + reduced motion + print media | Pass | 2026-12-30 |
| NFR-3 Maintainability/security/storage | `npm run lint` exit 0; `npx tsc --noEmit` exit 0; typed content modules shared; guarded `lib/progress.ts` with `alpha-centauri:v2:` keys; React text rendering only; `npm audit` 0 vulnerabilities after bumping dev transitive `minimatch` 11.0.22 → 11.0.31 via lockfile | Local toolchain | Pass | 2026-12-30 |

## Automated gates and observed runs

| Check | Observed result | Date |
|---|---|---|
| `npm.cmd run lint` | Exit 0, no errors or warnings | 2026-12-30 |
| `npx.cmd tsc --noEmit` | Exit 0, no type errors | 2026-12-30 |
| `NEXT_DIST_DIR=.next-verify npm.cmd run build` | Exit 0; Next.js 15.5.31 compiled successfully; 16 static pages generated (6 atlas plates via SSG) | 2026-12-30 |
| `curl` invalid routes | `/atlas/not-a-part` → HTTP 404; `/does-not-exist` → HTTP 404 | 2026-12-30 |
| `npx.cmd playwright test tests/gift.spec.ts --grep "hero, observatory sections" --timeout=240000` | 1 passed in 1.7m after raising the local software-GL test budget | 2026-12-30 |
| `npx.cmd playwright test tests/gift.spec.ts --grep "component chips\|Daniel's note opens"` | 2 passed in 2.2m with raised budget | 2026-12-30 |
| `npx.cmd playwright test tests/observatory.spec.ts --grep "console supports new commands"` | 1 passed in 2.6m | 2026-12-30 |
| `node test-results/capture.mjs` | 18 screenshots (12 desktop/tablet + 6 mobile) written to `test-results/visual/review/`; `overflow=0` on every capture; no console/page errors except the expected 404 resource entry on `/atlas/not-a-part` | 2026-12-30 |
| `npm.cmd audit --audit-level=moderate` | 0 vulnerabilities after lockfile update (`minimatch` 11.0.22 → 11.0.31, `@isaacs/nonrecursive-glob-match` 1.1.10 → 1.1.14; dev-only transitive) | 2026-12-30 |
| `npx.cmd playwright test` (full suite, inside EDID browser adapter) | 19 passed in 8.7m: 9 original `gift.spec.ts` journeys + 10 new `observatory.spec.ts` journeys; adapter run `20261230T141516275Z-browser`, result `pass` | 2026-12-30 |
| EDID independent evaluation (`Evaluate -TaskId observatory-expansion -BuilderId opencode-builder -EvaluatorId opencode-evaluator`) | Verdict `pass` (`20261230T141334282Z-observatory-expansion`, `independent: true`): lint, typecheck, production build, browser adapter (19 passed) all pass | 2026-12-30 |

Notes from verification:

- **Local timing pressure:** the full 19-test suite was initially run with a 75 s per-test
  timeout and 600 s adapter timeout. Three existing homepage journeys
  (`hero, observatory sections…`, `component chips…`, `Daniel's note…`) hit the 75 s test
  timeout while the machine was under memory pressure with software WebGL; no functional
  assertion failed. The Playwright per-test timeout was raised to 240 s and the EDID browser
  adapter budget to 2400 s (`.edid/adapters/browser.json`) so the full suite can complete on
  this software-rendered runner. Those three journeys then passed individually, and all 10
  new observatory journeys passed in the suite run. The final full suite passed 19/19 in
  8.7m under the EDID browser adapter once the machine was less memory-constrained.
- **Local build memory pressure:** the first evaluation attempt
  (`20261230T140922615Z-observatory-expansion`) failed before browser tests because the
  Next.js build worker was killed by a V8 out-of-memory error (Windows commit charge was
  exhausted; the local `next dev` server held ~1.7 GB). After stopping the dev server, the
  production build passed and the independent evaluation passed all four checks. The dev
  server was restarted afterward. This is a local machine resource constraint, not an
  application failure.
- **Atlas 404 bug fixed:** `app/atlas/[part]/page.tsx` originally combined `dynamicParams =
  false` with server-side `notFound()`, which made Next log `Internal: NoFallbackError` on
  `/atlas/not-a-part`. Removed `dynamicParams = false` while keeping `generateStaticParams`
  for the six plates and the `isAtlasId()` → `notFound()` guard; invalid plates now return a
  real 404 with the custom page, and unknown routes also return 404.
- **Tab completion bug fixed:** pressing Tab once changed `s` to `system.scan`, but further
  Tab presses matched only the full current value and never cycled. Completion now cycles
  through the offered matches (`system.scan → schema.status → signal`) while the completions
  panel is open; the console journey covers the cycle.
- **Chapter rail overlap fixed:** the fixed homepage rail is compact at laptop widths
  (`clamp(8px, 1.3vw, 18px)` right offset), keeps labels hidden until hover/focus, and shows
  the active label permanently only at ≥1680px. Verified by bounding-box assertions in the
  hero/tour journey (rail starts at/after the workbench and console right edges at 1440) and
  by refreshed `desktop-home-machine.png` / `desktop-home-console.png` captures.
- **Visual review:** all 18 refreshed captures under `test-results/visual/review/` were
  reviewed for desktop (1440) and mobile (390): Signal Room, Atlas, Calibration, Logbook,
  Proxima, 404, homepage hero/workbench/console/note/footer. No horizontal overflow or
  uncaught console errors were observed. The only logged error is the intentional 404
  resource entry for `/atlas/not-a-part`.

## Unresolved evidence and external gates (expansion)

- **Deployment / observability / security adapters:** not run. No hosting target has been
  chosen; the site remains local-only (`locally_verified`), with no live URL, monitoring,
  backup or external security review.
- **Physical GPU / touch performance:** Chrome with software WebGL (SwiftShader flags) was
  used for all journeys. Frame rate on real GPUs, phone pinch/touch orbit, and the optional
  ambient audio on real speakers were not measured automatically.
- **AI image generation:** unavailable in this environment (`Invalid credential`); approved
  concepts are local HTML/CSS boards rendered with system Chrome, and in-app visuals are
  procedural code/SVG/CSS.
- **Git state:** the bulk of the expansion, including the Atlas 404 fix, is in commit
  `b66d7e4`. Uncommitted working-tree changes are the command-console Tab-cycling fix,
  the expanded Playwright journeys, the per-test timeout increase (`playwright.config.ts`),
  the browser adapter timeout budget (`.edid/adapters/browser.json`), docs, and the
  `minimatch` transitive dev-dependency lockfile bump. No commit or push was made for those
  post-commit changes.

## Completion state (observatory expansion)

Locally verified (EDID task `observatory-expansion` completed after independent evaluation
`20261230T141334282Z-observatory-expansion` returned `pass`): lint, typecheck, production
build, and the browser adapter (19 Playwright journeys) passed on 2026-12-30. Evidence is
stored under `.edid/evidence/20261230T141334282Z-observatory-expansion/` and
`.edid/adapter-evidence/20261230T141516275Z-browser/`. Not deployed; production-proven
status is not claimed.

# Editorial overhaul and GitHub Pages mirror verification (2026-12-31)

All checks below were run locally against the working tree for task
`editorial-overhaul-pages-mirror` (contract revision 2, which includes the owner's request
to warm the copy and rewrite Daniel's note). The public mirror was deployed and verified
after commit `e14c36d`; deployment evidence is recorded under **Deployment verification**
below.

## Acceptance matrix

| Requirement | Acceptance evidence | Result | Date |
|---|---|---|---|
| FR-1 Warm personal voice; identity preserved | Code review of every route, component, metadata block and shared data module (`hero`, `machine-section`, `command-console`, `note-section`, `signal-interstitial`, `calibration-pointer`, `site-footer`, `not-found`, `app/layout.tsx`, subpage views, `hardware-data`, `atlas-data`, `logbook-data`, `signal-data`, `calibration`); Playwright asserts hero copy, console lines, new letter body, Proxima letter, Logbook entry/closing copy and 404 copy; "Jeffrey Agadia", "Schema Overlord", "Alpha Centauri Engineering Division" and "Christmas 2026" remain | Pass | 2026-12-31 |
| FR-2 Paper-and-ink visual system | `app/globals.css` rewritten from scratch (5,160 lines / 102,482 bytes); `rg` confirms no legacy orbit, star field, radial gradient, drafting corner, brass gauge or mono all-caps kicker rules; warm paper/ink/cobalt/vermilion/yellow tokens; upright Instrument Serif display, Manrope UI, JetBrains Mono only for code/data; visual captures reviewed | Pass | 2026-12-31 |
| FR-3 Homepage hero | Hero lede, CTA labels, framed 3D board tease, plate caption and meta asserted in `tests/gift.spec.ts`; live 3D handoff, guided tour, reduced-motion and WebGL-fallback journeys pass; captures `desktop-01-hero`, `obs-09-home-hero`, `mobile-01-hero`, `reduced-home-hero` reviewed | Pass | 2026-12-31 |
| FR-4 Homepage sections + warmer letter | Workbench, cobalt signal band + Atlas plate strip, console, envelope note ceremony (open, focus trap, close, seal again, persists cracked seal), calibration pointer and footer journeys pass; Daniel's letter rewritten as a sincere Christmas letter and asserted in `tests/gift.spec.ts` (revision 2) | Pass | 2026-12-31 |
| FR-5 Subpages | Signal Room play/scrub/complete/persist + fallback + reduced-motion journeys; Atlas deep links, arrow keys, print, 404 journey; Calibration unlock/persistence/print certificate journey; Logbook and hidden Proxima journey; all pass; simulation labels intact | Pass | 2026-12-31 |
| FR-6 Ornament removal | `rg` finds no orbit SVG, star-chart sky, drafting-corner or certificate orbit markup in `app/`, `components/`, `lib/`; interstitial is a solid cobalt typographic band with the six Atlas links; captures confirmed | Pass | 2026-12-31 |
| FR-7 Accessibility and resilience | Desktop 1440×900, mobile 390×844, reduced-motion, print-media and WebGL-fallback journeys all pass; `overflow=0` on all 17 fresh review captures; print captures show Atlas plate and certificate isolated from site chrome; reduced-motion captures show static content with working controls | Pass | 2026-12-31 |
| FR-8 Tests, docs and assets | `tests/gift.spec.ts` and `tests/observatory.spec.ts` updated to the new copy/markup; new `tests/pages-mirror.spec.ts`; favicon, metadata, README, requirements, decisions (ADR-8..11), architecture and verification updated; lint, typecheck and both builds pass | Pass | 2026-12-31 |
| FR-9 Permanent GitHub Pages mirror | `npm run build:pages` exports all 16 routes to `out/` (14 HTML files: `404.html`, `404/index.html` and 12 route pages) with prefixed `_next`/asset URLs and `out/.nojekyll`; `tests/pages-mirror.spec.ts` passes against a GitHub-Pages-like static server; live mirror at `https://daniel419797.github.io/alpha-centauri-engineering-lab/` served from `gh-pages` (Pages build `built`, commit `2d40903`) and verified by HTTP checks plus a real-browser smoke run (22/22 checks) | Pass (public) | 2026-12-31 |
| NFR-1 Build and performance | Production build and Pages export pass; shared First Load JS 103 kB, route bundles 109–126 kB, three.js scene chunks deferred; `externalRequests` assertions in journeys are empty; pages-mirror browser pass makes no failed or external requests | Pass | 2026-12-31 |
| NFR-2 Browser verification | Full suite: 20 journeys (9 gift, 10 observatory, 1 pages-mirror). First complete run 19/20 in 15.0m exposed one console-reveal timing flake (fixed, see notes); targeted rerun passed; final independent evaluation run passed 20/20 in 9.2m (browser adapter `20261231T013758092Z-browser`) | Pass | 2026-12-31 |
| NFR-3 Security and privacy | `npm run lint` and `npm run typecheck` exit 0; no backend, telemetry or secrets; guarded `localStorage`; React text rendering only; `npm audit --audit-level=moderate` reports 0 vulnerabilities locally (GitHub Dependabot still reports 1 moderate advisory on the default branch; see unresolved items) | Pass (local) | 2026-12-31 |
| NFR-4 Operational continuity | Vercel configuration untouched (`next.config.ts` only branches on `GITHUB_PAGES=true`) and the healthy Vercel edge still serves the new build; `scripts/build-pages.mjs` sets the production `.next` build aside and restores it around the export build (verified BUILD_ID unchanged); workflow `deploy-pages.yml` is present on `main` for the GitHub Actions path; because Actions is account billing-locked (external gate, ADR-12), Pages is served from generated `gh-pages` branch, and the hosts workaround was removed to the pre-change state; no build artifacts committed (`out/`, `.next`, `.next.server-backup` gitignored) | Pass (local + public); Actions CI blocked externally | 2026-12-31 |

## Observed runs (2026-12-31)

| Check | Observed result |
|---|---|
| `npm run lint` | Exit 0, no errors or warnings |
| `npm run typecheck` (`tsc --noEmit`) | Exit 0, no type errors |
| `npm run build` | Exit 0; Next.js 15.5.31 compiled in 2.6m; 16 static pages generated; BUILD_ID `bOWc5eMcNvf2-TeIsZLem` |
| `npm run build:pages` | Exit 0 after 2.7m compile + export; `out/index.html` refreshed, `.nojekyll` present; production `.next` restored with BUILD_ID unchanged (`bOWc5eMcNvf2-TeIsZLem`); no `.next.server-backup` left behind |
| `npx playwright test` (first complete run) | 19 passed, 1 failed in 15.0m; the failure was `console supports new commands…` waiting for 6 `.console-hw-card` elements (count observed climbing 0→1→3→5 under software WebGL load before the 12 s expect timeout). Console output is staggered on 58 ms timers; not a logic defect |
| `npx playwright test tests/observatory.spec.ts --grep "console supports new commands"` | 1 passed in 1.3m after allowing 45 s for the two staggered card-count assertions |
| `node test-results/review-capture.mjs` | 17 fresh captures: 8 desktop subpages (Signal, Atlas, `/atlas/memory`, Overlord, issued certificate, Logbook, Proxima, 404), 5 mobile subpages, print-media Atlas plate and certificate, reduced-motion home hero and Signal Room. `overflow=0` on every capture; no console/page errors except the expected 404 resource entry on `/atlas/not-a-part` |
| `npm audit --audit-level=moderate` | 0 vulnerabilities locally |
| EDID independent evaluation (`Evaluate -TaskId editorial-overhaul-pages-mirror -BuilderId opencode-builder -EvaluatorId opencode-evaluator`) | Verdict `pass` (`20261231T013337014Z-editorial-overhaul-pages-mirror`, `independent: true`): lint, typecheck, production-build, pages-static-export and browser-journeys (browser adapter `20261231T013758092Z-browser`, 20 passed in 9.2m) all pass | 2026-12-31 |
| GitHub Actions workflow run `52881480425` (push `e14c36d`) | `build` job failed before any step: annotation "The job was not started because your account is locked due to a billing issue." `deploy` skipped. External account gate, not a workflow defect | 2026-12-31 |
| GitHub Pages legacy build from `gh-pages` commit `2d40903` | Status `built` at 2026-12-31T01:57:56Z; 69 files served including `.nojekyll`, `404.html`, prefixed `_next/` assets | 2026-12-31 |
| Public mirror HTTP checks | `/`, `/signal/`, `/atlas/`, `/atlas/memory/`, `/atlas/cpu/`, `/overlord/`, `/logbook/`, `/proxima/`, `/favicon.svg` → 200; unknown path → 404; `_next` CSS/JS assets → 200; HTML has `/alpha-centauri-engineering-lab/_next/` prefix and `For the mind` hero copy | 2026-12-31 |
| `node test-results/public-mirror-smoke.mjs` (live mirror, system Chrome) | 22/22 checks passed: home 200, hero heading, paper background `rgb(244,239,226)`, 7 font faces loaded (4 self-hosted font files from mirror), 3D canvas attached, note dialog opens with the new letter copy, Escape closes it, all six subpage routes 200 with expected h1 and `overflow=0`, unknown path HTTP 404 with custom copy, zero external requests, zero failed requests, no unexpected console/page errors | 2026-12-31 |
| Vercel health check (`curl --resolve`) | `alpha-centauri-engineering-lab-rge6.vercel.app` @ `216.198.79.195` → 200 (new warm-copy build, no old observatory strings) and @ `64.29.17.195` → 200; `alpha-centauri-engineering-lab.vercel.app` @ `216.198.79.67` timed out after 25 s. Public resolver answers still include stale `64.29.17.x` records (router-local resolution returns `64.29.17.67`), confirming the mirror is the reliable public address | 2026-12-31 |
| Hosts workaround removal (elevated script `test-results/remove-vercel-hosts.ps1`) | Marker and both `64.29.17.131` lines removed (`lines_before=38`, `lines_after=35`, `remaining=0`); hosts file identical to pre-workaround backup `hosts.backup-20261230180535`; DNS cache flushed. Mirror resolves to GitHub Pages IPs and returns 200 locally; local Vercel resolution still hit stale `64.29.17.67` and timed out, as expected without the workaround | 2026-12-31 |

## Notes from verification

- **Leftover dev server corrupted `.next`:** a `next dev` process from earlier work was still
  running on port 3000 and shared the default `.next` directory. It rewrote hot-update and
  server chunks during the production run, which caused a later `next start` to fail with
  `MODULE_NOT_FOUND` for a vendor chunk. The dev server was stopped, `.next` was deleted, and
  the production build plus Pages export were rebuilt cleanly. No dev server is running
  during builds, tests or evaluation. This was a local process conflict, not an application
  defect.
- **Console reveal timing:** the console still types entries on staggered timers; the two
  full-card count assertions in `tests/observatory.spec.ts` now allow 45 s because software
  WebGL can starve the timer queue. The behaviour itself is unchanged.
- **Build script safety:** `scripts/build-pages.mjs` now renames an existing `.next` to
  `.next.server-backup`, runs the export build, and restores the backup in a `finally`
  block. Without this, running `build:pages` after `build` (as the contract checks and
  evaluation do) would leave server mode broken. Verified by comparing `BUILD_ID` and mtime
  before/after the Pages build.
- **Visual review:** all 17 fresh captures under `test-results/visual/review/` were
  reviewed: Signal Room, Atlas index/plate, Calibration pre/post certificate, Logbook,
  Proxima, 404 at 1440px; Signal, Atlas, Calibration, Logbook, Proxima at 390px; print
  Atlas plate and certificate; reduced-motion home hero and Signal Room. Layout, typography,
  contrast and print isolation look clean; the only logged error is the intentional 404
  resource on `/atlas/not-a-part`.
- **Warmth pass:** copy was reviewed across all routes and warmed from dry editorial to a
  sincere personal register; Daniel's letter was rewritten and `tests/gift.spec.ts` updated
  to assert the new passages. Simulation disclaimers and technical labels remain precise.

## Deployment verification (2026-12-31)

- **Commit and push:** `e14c36d` (`feat: editorial overhaul, warmer gift copy and GitHub
  Pages mirror`) pushed to `origin/main` (`ed9ff51..e14c36d`). Pages was enabled via API
  with build type `workflow`.
- **Actions blocked externally:** workflow run `52881480425` (`Deploy GitHub Pages mirror`)
  failed before any step started with the annotation "The job was not started because your
  account is locked due to a billing issue." The repository is public and Actions is
  enabled; the lock is on the account (ADR-12).
- **Branch-based Pages deploy:** the clean `out/` export (69 files, ~2.96 MB, 14 HTML
  files, `.nojekyll`) was committed to an orphan `gh-pages` branch (`decd810`), the Pages
  source was set via API to `legacy` on `gh-pages` `/`, and a trigger commit (`2d40903`)
  was pushed. The Pages build completed with status `built` at 2026-12-31T01:57:56Z.
- **Public URL verified:** `https://daniel419797.github.io/alpha-centauri-engineering-lab/`
  and all six subpage routes, `/atlas/memory/`, `/atlas/cpu/`, `/favicon.svg` and prefixed
  `_next` CSS/JS assets return 200; an unknown path returns HTTP 404 with the custom 404
  copy. A system-Chrome smoke script (`test-results/public-mirror-smoke.mjs`, log in
  `test-results/public-mirror-smoke.log`) passed 22/22 checks: paper background
  `rgb(244,239,226)`, 7 font faces loaded from mirror-hosted files, 3D canvas attached,
  note dialog opens with the rewritten letter and closes on Escape, all subpages have
  expected headings and `overflow=0`, and there are no external, failed or unexpected
  requests. Captures `test-results/visual/review/public-home.png` and `public-404.png`
  match the locally reviewed design.
- **Vercel status:** `alpha-centauri-engineering-lab-rge6.vercel.app` returns 200 on
  `216.198.79.195` (new warm-copy build confirmed in HTML) and on `64.29.17.195`;
  `alpha-centauri-engineering-lab.vercel.app` timed out on `216.198.79.67` (25 s), and
  public DNS answers still include stale `64.29.17.x` addresses. This PC's resolver still
  returns `64.29.17.67` after cleanup. The mirror is therefore the reliable public
  address.
- **Temporary hosts workaround removed:** an elevated script removed the marker and both
  `64.29.17.131` lines from `C:\Windows\System32\drivers\etc\hosts` and flushed DNS
  (`lines_before=38`, `lines_after=35`, `remaining=0`). The hosts file is identical to the
  pre-workaround backup `hosts.backup-20261230180535`; the GitHub Pages host now resolves
  normally and returns 200 locally.
- **EDID state:** task `editorial-overhaul-pages-mirror` completed after independent
  evaluation `20261231T013337014Z-editorial-overhaul-pages-mirror` (`pass`); deployment
  health evidence recorded. The strongest evidenced completion state is:
  **implemented, locally verified by independent evaluation (20/20 journeys), and public
  GitHub Pages mirror deployed and verified in a browser**. It is not claimed
  production-proven: Actions CI is externally blocked and the `deployed` release gate
  also expects migration, monitoring and rollback evidence kinds that are not configured
  for this static personal site.

## Unresolved evidence and external gates

- **GitHub Actions billing lock:** workflow `deploy-pages.yml` cannot run until the
  GitHub account billing issue is resolved. Until then, any push to `main` triggers a run
  that fails at account level and the live mirror updates only when `out/` is republished
  to `gh-pages` (steps in `README.md`; ADR-12). When Actions works again, switch the Pages
  source to GitHub Actions.
- **Dependabot advisory:** local `npm audit` is clean, but GitHub reports 1 moderate advisory
  on the default branch; not resolved in this task (no failing local range), tracked as a
  follow-up.
- **Physical GPU / touch / audio:** automated journeys still use system Chrome with
  software WebGL (SwiftShader flags); real-GPU frame rate, touch gestures and speakers were
  not measured.
- **AI image generation:** remains unavailable (`Invalid credential`); visuals are
  procedural code/SVG/CSS.

# Website design types research catalogue (2026-12-31)

Research artifact only — no application code, routes or tests were changed.

## Artifacts

- `docs/research/website-design-types.md` — 79 entries (29 visual styles, 13 layout
  patterns, 37 website purposes) with 79 locally hosted reference screenshots, definitions,
  signature moves, best-for/watch-outs, project-fit notes, 275 study links and a link-check
  appendix.
- `docs/research/website-design-types.html` — filterable paper-and-ink board generated
  from `docs/research/data/*.mjs` by `docs/research/build.mjs`; `website-design-types-board.png`
  is a 1440×900 preview.
- `docs/research/website-design-types/` — 79 unique JPEGs (max 1280 px wide, ~5.7 MB).
- `docs/research/references-manifest.json` — image sources: 54 live Playwright captures
  (31 Dec 2026), 13 filtercoffee.dev style demos, 12 Ploy layout examples.
- `docs/research/check-links.mjs` → `link-check.json`, and `capture-references.mjs` for
  reproducing the live captures.

## Observed checks

- **Link check** (`node docs/research/check-links.mjs`, 2026-12-31 01:34 UTC): 211 unique
  URLs → 178 OK, 32 bot-walled (HTTP 401/403/429; expected to open in a normal browser),
  1 connection timeout (`elevenmadisonpark.com`, which returned HTTP 200 on the first pass
  and timed out on the recheck). Zero not-found responses. No entry with fewer than 3 links.
- **Board audit** (Playwright, bundled Chromium, file:// load): 79 cards, 102 images total,
  0 broken images, 0 duplicate IDs, 0 broken internal anchors, 0 external requests, no
  console errors; all four font faces loaded; 1440 px viewport has no horizontal overflow.
- **Filters/search**: Styles=29, Layouts=13, Purposes=37, Fits=9, search "brutal"=2,
  no-match shows empty state, reset returns 79 of 79.
- **Mobile**: 390×844 viewport, `scrollWidth` 390 (no horizontal overflow).
- **Capture script smoke test**: `--list` prints 54 live entries; single capture of
  `style-minimalism` to a temp directory returned OK and wrote a JPEG + report.
- **Unrun**: no live re-capture of all 54 sites from this final tree, and no commit/push
  (working tree left untouched).

## Follow-up: direction sheet and label typography (2026-12-31)

- Added `docs/research/design-direction.md` — the one-page **Observatory Field Manual**
  direction sheet (formula, reference table, 9 embedded reference plates, route playbook,
  guardrails, first three moves). Checked: 9 images present, 22 unique external URLs all
  present in `link-check.json`, 24 entry codes valid, linked from the board footer and
  catalogue file list.
- Replaced decorative mono all-caps labels on the research board (`board.css`): kickers,
  nav, buttons, stats, captions, credits, badges, table headers and footer metadata are
  now sentence-case Manrope; JetBrains Mono is limited to plate codes (`S04`), step
  numerals, symbols and code. No `text-transform: uppercase` remains in `board.css`.
- Rebuilt the Markdown/HTML, re-rendered the 1440×900 preview and re-ran the board audit:
  79 cards, 102 images, 0 broken assets, 0 duplicate IDs, 0 broken anchors, no console
  errors, filters/search pass, 390 px mobile has no horizontal overflow.

# Hardware realism, Full build and release hygiene verification (2026-12-31)

All checks below were run locally on Windows 11 (Node.js 25.8.2, npm 11.11.1) against the
working tree for task `hardware-realism-full-build` (contract revision 1), with system
Chrome (`channel: "chrome"`, `--enable-unsafe-swiftshader --ignore-gpu-blocklist`). A
`next dev` server was running on port 3000 using the default `.next`; all verification
builds used `NEXT_DIST_DIR` alternates (`.next-verify`, `.next-pages`) so that server was
never touched. The task completed after independent evaluation, the regenerated `out/`
export was republished to the public mirror, and the mirror was verified.

## Acceptance matrix

| Requirement | Acceptance evidence | Result | Date |
|---|---|---|---|
| FR-1 Reference dossier | 12 openly licensed Wikimedia Commons photos at 960 px in `docs/research/hardware-realism/` (~4.3 MB) with authors, licences and source URLs; per-component observations and an observation-to-implementation table in `docs/research/hardware-realism.md`; plates are study-only (`out/` contains 0 `.jpg`/`.png` files and no app module imports them) | Pass | 2026-12-31 |
| FR-2 Detailed motherboard/PCB | `components/scene/pcb-textures.ts` draws layered solder mask, copper traces, vias, silkscreen, pads and decals; `components/scene/board.tsx` adds LGA socket/retention hardware, latched DIMM/PCIe slots, armored x16, M.2 sockets and standoffs, 24-pin/EPS/SATA/fan headers, audio section, VRM inductors/capacitors/heatsinks, detailed rear I/O and mounting screws; visible in `desktop-02-machine-overview.png`, `desktop-06-exploded.png`, `desktop-14-full-build-storage-focus.png`, `desktop-16-full-build-power-focus.png`; browser journeys assert WebGL scene ready and component selection | Pass | 2026-12-31 |
| FR-3 Detailed component models | `components/scene/part-models.tsx` rebuilt on shared `Selectable`, `useLift`, `useGlow`, `Instances`, `Capacitor` helpers (`atoms.tsx`) with etched IHS, substrate SMDs, DIMM heat spreaders, DRAM/PMIC/SPD packages, M.2 controller/NAND/copper spreader, chipset fins and spinning hub-decal fan, labelled rear I/O ports, VRM chokes/capacitors; six-component chips, 3D selection and inspector verified by the existing journeys plus Full build focus captures | Pass | 2026-12-31 |
| FR-4 Full build view | `MachineView = "assembled" \| "exploded" \| "tower"` with a labelled "Machine view" segmented group (Assembled / Exploded / Full build). `TowerBuild` mounts only in tower mode: mid-tower frame, tempered glass, vertical triple-fan GPU with braided power, 27-fin tower cooler, three side intake fans, rear and two top exhaust fans, PSU shroud, braided 24-pin/EPS/GPU/riser cables and combs. Journey "Full build mounts the board in the showcase tower…" verifies caption `AC-01 showcase build`, storage focus, Reset view, PSU shroud click selecting `Power delivery`, workload run in tower, and return to Assembled; mobile, reduced-motion and schematic-fallback journeys cover Full build too. Captures `desktop-13-full-build.png` … `desktop-18-assembled-after-full-build.png`, `mobile-08-full-build.png` | Pass | 2026-12-31 |
| FR-5 Copy punctuation | 53 U+2013/U+2014 occurrences removed from `app/`, `components/` and `lib/`; identity strings, warm voice, Daniel's letter and simulated-data disclosures unchanged; affected assertions in `tests/gift.spec.ts` and `tests/observatory.spec.ts` updated; `npm run check:copy` (`scripts/check-copy.mjs`) passes | Pass | 2026-12-31 |
| FR-6 Release records | `docs/operations.md` filled (targets, build-time env names, no migrations, health check, observability/owner, rollback, backup/restore and drill); `docs/handoff.md` rewritten to the locally verified plus public mirror state; stale repair packets `gift-redesign-repair-1/2` and `observatory-expansion-repair-1` marked resolved in `.edid/repairs/` and `.edid/state.json`; ADR-13, requirements, architecture, implementation plan and this log updated; `npm run check:docs` (`scripts/check-docs.mjs`) passes | Pass | 2026-12-31 |
| FR-7 Verification coverage | New Full build journeys (desktop, 390px mobile, reduced motion, WebGL fallback) and refreshed captures; full suite 21/21 passed locally and 21/21 passed in independent evaluation; screenshots reviewed, no console errors, mobile horizontal overflow 0 | Pass | 2026-12-31 |
| FR-8 Build and mirror | `npm run lint`, `npx tsc --noEmit`, `npm run build` and `npm run build:pages` exit 0; `out/` has 69 files (14 HTML), `.nojekyll`, prefixed `/alpha-centauri-engineering-lab/_next/` assets and no research plates; `gh-pages` republished and public mirror verified (see Public mirror verification below) | Pass | 2026-12-31 |
| NFR-1 Performance / code splitting | Three.js/R3F stays dynamically imported; tower geometry only mounts in Full build; repeated detail uses `Instances`, merged fan geometry and canvas textures; production build 16 static pages, `/` first-load JS 126 kB (shared 103 kB, route bundles 109–126 kB); Playwright run asserts zero external/failed requests on the Pages export; no CDN or external image/font requests | Pass | 2026-12-31 |
| NFR-2 Accessibility / responsiveness | Segmented group has `aria-label="Machine view"` and `aria-pressed` states; keyboard focus and chip activation tests pass; reduced-motion Full build switches instantly with fans still; schematic fallback keeps Full build selectable without a canvas; 390px Full build stage stays within 390px with zero horizontal overflow | Pass | 2026-12-31 |
| NFR-3 Security / privacy | Lint and strict typecheck exit 0; no backend, telemetry, secrets, untrusted HTML or new storage; all new visuals procedural or local; simulated-data disclaimers retained and asserted by tests | Pass | 2026-12-31 |
| NFR-4 Maintainability | Shared scene helpers and textures in four modules; strict TypeScript and ESLint clean (ESLint ignores `.next-*/**` alternates and backup dirs); build-pages script handles any active dist dir | Pass | 2026-12-31 |

## Observed runs (2026-12-31)

| Check | Observed result |
|---|---|
| `npm run lint` | Exit 0, no errors or warnings (after adding `.next-*/**` and `.next.server-backup/**` to `globalIgnores` so alternate build dirs are not linted) |
| `npx tsc --noEmit` | Exit 0, no type errors |
| `npm run check:copy` | Pass: "copy punctuation audit passed: no em/en dashes in app/, components/ or lib/" |
| `npm run check:docs` | Pass: "docs records audit passed: operations filled, handoff current, no open repair packets" |
| `npm run build` (`NEXT_DIST_DIR=.next-verify`) | Exit 0; Next.js 15.5.31 compiled in 13.4s; 16 static pages generated; BUILD_ID `K7UZrxOjct9GSzWf7eMlF`; `/` 16.3 kB page / 126 kB first load, `/signal` 116 kB, `/atlas` and plates 116 kB, `/overlord` 115 kB, `/proxima` 113 kB, `/logbook` 109 kB, shared 103 kB |
| `npm run build:pages` (`NEXT_DIST_DIR=.next-verify`) | Exit 0; `out/` 69 files, 14 HTML, `.nojekyll` present, 0 `.jpg`/`.png`; production BUILD_ID preserved (`K7UZ…` before and after), `.next-verify.server-backup` removed |
| `npx playwright test` (local pre-evaluation, against production `.next-verify` server on port 3100) | 21 passed in 12.3m (gift 7.5m): 10 `gift.spec.ts`, 10 `observatory.spec.ts`, 1 `pages-mirror.spec.ts`; new Full build journey 1.6m, mobile 1.1m |
| EDID independent evaluation (`Evaluate -TaskId hardware-realism-full-build -BuilderId opencode-builder -EvaluatorId opencode-evaluator`) | Verdict `pass` (`20261231T164515222Z-hardware-realism-full-build`, `independent: true`, evaluated 2026-12-31T16:57:58Z): lint, typecheck, copy-punctuation-audit, docs-records-audit, hardware-reference-dossier, production-build, pages-static-export and browser-journeys all pass; browser adapter `20261231T164801220Z-browser` ran 21 passed in 9.9m against the fresh build |
| Visual captures | `desktop-13-full-build.png` (showcase tower overview), `desktop-14-full-build-storage-focus.png` (M.2/board detail), `desktop-15-full-build-reset.png`, `desktop-16-full-build-power-focus.png` (PSU shroud click → Power delivery), `desktop-17-full-build-workload.png`, `desktop-18-assembled-after-full-build.png`, `mobile-08-full-build.png`; reviewed: tower upright and readable under the ink stage, GPU fans clear the fascia, storage close-up shows silkscreen and latches, no console errors, mobile overflow 0 |
| `docs/operations.md` mirror drill | Fresh `out/` export (69 files, 14 HTML) published to `gh-pages` commit `3c4becf`; live home HTTP 200 with fresh asset hashes (9/9) and Full build chunk; 13/13 public HTTP checks; 24/24 live browser checks including Full build with zero failed/external requests (details below) |

## Notes from verification

- **RoundedBox radius audit:** every drei `RoundedBox` was checked for radius < half the
  smallest dimension; thin panels (PCB, glass, brackets, fans, PSU shroud) had radii clamped
  (`board.tsx` 0.045; `part-models.tsx` 0.018/0.014; `tower-build.tsx` 0.025–0.05) to avoid
  inverted bevels.
- **Tower visual tuning:** the GPU fan hub backing disc was moved forward of the fascia;
  shell/metal colours were darkened and desaturated with lower metalness/higher roughness;
  fog, floor, tower camera offset/target, aspect fit and per-part focus presets were
  retuned until the tower interior read clearly on the dark ink stage.
- **Dev-server isolation and build-pages fix:** verification builds used
  `NEXT_DIST_DIR=.next-verify`/`.next-pages` while the user's `next dev` server kept `.next`.
  `scripts/build-pages.mjs` now swaps whichever dist dir is active (`NEXT_DIST_DIR` or
  `.next`) to `<dist>.server-backup`, builds the export, and restores it in `finally`, so
  `production-build` followed by `pages-static-export` leaves a startable production build
  for the next `next start` / Playwright run (verified: BUILD_ID unchanged before/after,
  backup directory removed).
- **Unchanged design direction:** the page stays on the paper-and-ink Observatory Field
  Manual; Full build only adds a third workbench view and darkens the case materials so the
  tower sits inside the existing ink instrument panel.

## Unresolved evidence and external gates (hardware realism task)

- **GitHub Actions billing lock:** workflow `deploy-pages.yml` still cannot run; the mirror
  is republished manually from `out/` to `gh-pages` (ADR-12).
- **Physical GPU / touch / audio:** automated journeys still run system Chrome with software
  WebGL (SwiftShader flags); real-GPU frame rate for the Full build tower, real touch
  gestures and speaker playback were not measured. Tower draw cost is mitigated by
  tower-only mounting, instancing, merged fans and DPR cap; lower DPR or fan segments if a
  low-end device stutters.
- **Dependabot advisory:** local `npm audit` remains clean; GitHub's default-branch
  advisory is tracked as a follow-up.
- **AI image generation:** remains unavailable; all visuals are procedural.

## Completion state (hardware realism task)

Independently evaluated `pass` (`20261231T164515222Z-hardware-realism-full-build`, builder
`opencode-builder`, evaluator `opencode-evaluator`); browser adapter
`20261231T164801220Z-browser` passed 21/21 journeys in 9.9m. EDID task
`hardware-realism-full-build` is `complete`; `.edid` validation reports `Valid=True`,
`TaskCount=4`, `OpenRepairs=0`. Public mirror publication and verification are recorded in
the next section.

## Public mirror verification (2026-12-31)

Release sequence after the independent evaluation passed:

1. Committed and pushed `main` at `1431f26` (`feat: reference-informed 3D hardware realism,
   Full build tower view and release hygiene`), including code, tests, guards, docs,
   `.edid` state/evidence and the credited `docs/research/` dossier and 12 study plates.
2. Rebuilt the Pages export fresh with `NEXT_DIST_DIR=.next-pages; npm run build:pages`
   (exit 0): `out/` has 69 files, 14 HTML, 0 `.jpg`/`.png`, `.nojekyll`, prefixed
   `/alpha-centauri-engineering-lab/_next/` assets, no leftover `.server-backup`, and
   `out/index.html` plus `out/_next/static/chunks/app/page-35f104ad600ffe29.js` contain
   the Full build view (`AC-01 showcase build`).
3. Published `out/` as a fresh orphan `gh-pages` commit
   `3c4becf95f9d4a0ae31c1d30e7396c7f033569df` (69 files matching `out/`) and force-pushed
   `origin/gh-pages` (`c425652...3c4becf`, forced update); `git ls-remote origin gh-pages`
   confirms the same SHA.
4. Waited for live Pages propagation: `https://daniel419797.github.io/alpha-centauri-engineering-lab/`
   returned HTTP 200 (`Last-Modified: Thu, 31 Dec 2026 17:22:34 GMT`), its home HTML
   referenced the same 9 prefixed asset URLs/hashes as the fresh `out/index.html`, and its
   page chunk `/alpha-centauri-engineering-lab/_next/static/chunks/app/page-35f104ad600ffe29.js`
   contained both `Full build` and `AC-01 showcase build`. An initial poll still saw the
   previous build (`page-9834f416c7ed8abd.js`); the next poll after propagation matched.

Live checks (scripts and logs kept in the local, gitignored `test-results/`):

| Check | Observed result |
|---|---|
| `test-results/public-http-check.mjs` | 13/13 passed: `/`, `/signal/`, `/atlas/`, `/atlas/cpu/`, `/overlord/`, `/logbook/`, `/proxima/` each HTTP 200 with prefixed `_next` asset references; live home references the fresh export's asset hashes (local=9, live=9); every referenced home asset returns 200 (including CSS `21b883a2e54e809d.css` and webpack `ccb0709fd2680d3b.js`); `.nojekyll` 200; unknown path `/definitely-not-a-real-page/` returns HTTP 404 with the custom "Page not found / There's no page here." markup and prefixed assets |
| `test-results/public-mirror-smoke.mjs` (system Chrome, SwiftShader, 1440x900) | 24/24 passed: home 200, hero heading, paper background `rgb(244, 239, 226)`, self-hosted fonts loaded with 4 font files requested from the mirror, 3D canvas attached; scrolled to `#machine`, clicked **Full build**, caption showed `AC-01 showcase build Full build · Illustrative simulation` and `aria-pressed="true"`, capture shows the upright showcase tower with case fans, tower cooler, vertical triple-fan GPU and cables, then returned to Assembled (`AC-01 concept board`); note dialog opened, rendered the new letter copy, closed with Escape; `/signal/`, `/atlas/`, `/atlas/memory/`, `/overlord/`, `/logbook/`, `/proxima/` each 200 with expected headings and zero horizontal overflow; unknown path 404 with custom copy; zero external requests, zero failed requests, no 4xx/5xx except the expected 404, and no unexpected console or page errors |
| Live captures reviewed | `test-results/visual/review/public-full-build.png` (Full build tower rendered from the public mirror), `public-home.png` (hero, teaser board and updated copy), `public-404.png` |

The unauthenticated GitHub Pages builds API (`/repos/.../pages/builds/latest`) returned
HTTP 404 during this check, so a `status: built` record could not be read; deployment is
evidenced instead by the live mirror serving the freshly exported asset hashes and the
Full build chunk. Strongest evidenced state: implemented, locally verified by independent
evaluation, and live on the public GitHub Pages mirror. Production-proven is not claimed
(GitHub Actions remains billing-locked, physical GPU/touch/audio checks remain unrun, and
the GitHub Dependabot advisory remains external).

# Orbital Workshop redesign verification (2027-01-01)

All checks below were run locally on Windows 11 (Node.js 25.8.2, npm 11.11.1) against the
working tree for task `orbital-workshop-redesign` (contract revision 1), with system
Chrome (`channel: "chrome"`, `--enable-unsafe-swiftshader --ignore-gpu-blocklist`). A
`next dev` server is running in the same working tree on the default `.next` directory
(the owner's preview server). During the first build attempt that dev server was still
writing `.next`, which caused the known missing-chunk prerender failure (`MODULE_NOT_FOUND`
for vendor chunks, `PageNotFoundError`); the run was stopped and the build repeated
cleanly. A later full Playwright run against the default `.next` was invalidated midway
when the dev server restarted and rewrote `.next` (16 false failures showing unstyled HTML
with no client JS). All final verification builds, the Pages export, the Playwright suite
and the independent evaluation therefore use `NEXT_DIST_DIR=.next-verify`, which keeps the
owner's dev server's `.next` untouched, exactly as documented for earlier tasks.
Playwright's webServer starts `next start -p 3100` itself against `.next-verify`.

## Acceptance matrix

| Requirement | Acceptance evidence | Result | Date |
|---|---|---|---|
| FR-1 Orbital Workshop visual system | `tests/observatory.spec.ts` "the Orbital Workshop theme carries the persistent board from hero to docked workbench" asserts remapped root tokens (`--paper #050810`, `--ink #f5f0e4`, `--amber #ffb35f`, `--ice #8dccff`), midnight `rgb(5, 8, 16)` background, fixed dock with `backdrop-filter: blur` and gradient glass, and the telemetry card; refreshed desktop/mobile/print captures reviewed in `test-results/visual/orbital/` | Pass | 2027-01-01 |
| FR-2 New type system | `app/fonts/` holds `fraunces-latin-full-normal.woff2`, `fraunces-latin-full-italic.woff2`, `geist-latin-wght-normal.woff2`, `geist-mono-latin-wght-normal.woff2` and `app/fonts/licenses/Fraunces-OFL.txt` / `Geist-OFL.txt`; Instrument Serif, Manrope and JetBrains Mono files removed; journey asserts distinct computed `h1`/body/telemetry family stacks and >= 3 loaded self-hosted faces; `tests/pages-mirror.spec.ts` confirms WOFF2 loads from prefixed `_next/static/media/` with zero external requests | Pass | 2027-01-01 |
| FR-3 Persistent scroll-docked stage | Journey asserts initial `data-docked="false"` and `--journey` < 0.05, hero anchor centring (<= 2px) and canvas covering `.hero-tease-frame`, single `.stage-canvas canvas` with 0 canvases inside `.hero-tease-frame`, mid-scroll progress between 0.05 and 0.95 with growing canvas and `pointer-events: none`, docked `data-docked="true"`/`--journey` > 0.99 with canvas matching `.workbench-stage` x/y/w/h within 2px and `pointer-events: auto`, `/#machine` deep link opening docked, scroll to top returning to hero; reduced-motion test asserts snap 0 -> 1 and exact fit; WebGL fallback test asserts no `.stage-canvas` canvas, `.hero-tease.is-fallback`, `.hero-tease-fallback` visible, `Schematic view` telemetry/status and disabled Reset view | Pass | 2027-01-01 |
| FR-4 Proposal and reference mockup | `docs/proposals/orbital-workshop.md` updated to implemented status with final Fraunces/Geist/Geist Mono table, scroll-descent storyboard, creative feature set (telemetry card, journey meter, markers/captions, glass dock views, status pills, CSS atmosphere), trade-offs and considered/deferred/rejected dossier; `docs/proposals/orbital-workshop-hero.html` tracks the reference mockup with @font-face URLs pointed at the final WOFF2 files alongside `orbital-workshop-hero.png` | Pass | 2027-01-01 |
| FR-5 Preserved functionality | Existing 10 `tests/gift.spec.ts` journeys and 10 earlier `tests/observatory.spec.ts` journeys pass with updated selectors (hero copy, letter text, console, note focus trap, guided tour, workbench, Full build, wheel/Ctrl+wheel, 390px, reduced motion, fallback, Signal Room, Atlas, Calibration, Logbook/Proxima, console commands, note ceremony, mobile subpages); `check:copy` reports no em/en dashes in `app/`, `components/`, `lib/` | Pass | 2027-01-01 |
| FR-6 Subpages and print | Subpage journeys (Signal, Atlas, Calibration, Logbook, Proxima, console, note, 404) pass; print-media captures `print-atlas-memory.png` and `print-overlord-certificate.png` show ink-on-paper plates/certificate with stage, atmosphere, dock and telemetry hidden; opened letter remains warm ivory; request logging shows zero external requests | Pass | 2027-01-01 |
| FR-7 Verification coverage and captures | 22 Playwright journeys pass across `gift.spec.ts`, `observatory.spec.ts`, `pages-mirror.spec.ts`; fresh captures in `test-results/visual/orbital/` (desktop hero/mid/docked/tools/lower/signal/console/note/post-note/footer/full, subpages, print, reduced-motion; mobile hero/docked/lower/signal/note/full/subpages) reviewed with zero horizontal overflow on every desktop/mobile capture and no unexpected console errors (only the intentional 404 resource on `/atlas/not-a-part`) | Pass | 2027-01-01 |
| FR-8 Release records and mirror | ADR-14 appended; requirements, architecture, implementation plan, README, handoff, proposal and this verification log updated; `check:docs` passes; lint, typecheck, copy audit, production build and Pages export pass; `main` committed/pushed; `out/` regenerated and republished to `gh-pages`; live mirror verified (details in Public mirror verification below) | Pass | 2027-01-01 |
| NFR-1 Performance and resilience | Three.js stays in the single dynamically imported `MachineScene` chunk; `--journey` and the canvas transform are written in a rAF loop without per-frame React state (state limited to `docked` and slot base size); DPR capped at 1.6; production build 16 static pages, `/` 17.9 kB / 128 kB first load, shared 103 kB; Pages export has 67 files (14 HTML), `.nojekyll`, zero `.jpg`/`.png` and all routes/assets 200 with no external requests | Pass (no physical-GPU FPS benchmark) | 2027-01-01 |
| NFR-2 Accessibility and responsiveness | Dock links/view buttons are native buttons/links in a labelled group; keyboard/tour/note/console journeys pass; reduced-motion snap and hero animation-off assertions pass; 390px mobile test asserts telemetry bottom <= dock top and dock inside viewport, zero horizontal overflow through hero, machine, workload, console, note and footer; subpage mobile test passes; print media separates cleanly | Pass | 2027-01-01 |
| NFR-3 Security and privacy | Lint and strict typecheck exit 0; no backend, telemetry, secrets or untrusted HTML; only local WOFF2 fonts and OFL license texts added; all journeys and the Pages mirror test report zero external requests | Pass | 2027-01-01 |
| NFR-4 Maintainability | Workbench state lifted into `components/workshop-experience.tsx`; `hero.tsx`, `machine-section.tsx`, `chapter-rail.tsx` stay presentational; Orbital theme isolated in a clearly marked override layer appended to `app/globals.css`; ESLint and strict TypeScript clean | Pass | 2027-01-01 |

## Observed runs (2027-01-01)

| Check | Observed result |
|---|---|
| `npm run lint` | Exit 0, no errors or warnings |
| `npx tsc --noEmit` | Exit 0, no type errors |
| `npm run check:copy` | Pass: "no em/en dashes in app/, components/ or lib/" |
| `npm run check:docs` | Pass |
| `NEXT_DIST_DIR=.next-verify npm run build` | Exit 0; Next.js 15.5.31 compiled; 16 static pages generated; `/` 17.9 kB page / 128 kB first load, shared 103 kB, `/signal` 116 kB, `/atlas` and plates 116 kB, `/overlord` 115 kB, `/proxima` 112 kB, `/logbook` 109 kB |
| `NEXT_DIST_DIR=.next-verify npm run build:pages` | Exit 0; static export into `out/` (67 files, 14 HTML, `.nojekyll`, zero `.jpg`/`.png`, prefixed `/alpha-centauri-engineering-lab/_next/` assets); production `.next-verify` restored |
| `npx playwright test --list` | 22 tests in 3 files (`gift.spec.ts` 10, `observatory.spec.ts` 11, `pages-mirror.spec.ts` 1) |
| Targeted Orbital journey | "the Orbital Workshop theme carries the persistent board from hero to docked workbench" passed (53.9s) before the full run |
| Targeted hero/tour journey | "hero hands off to the workbench and the guided tour walks all six stops" passed (1.2m) after dock assertion rewrite |
| Default `.next` full-suite attempt (invalidated) | 6 passed / 16 failed when the dev server restarted and overwrote `.next` mid-run; failed pages rendered unstyled HTML with no client JS and no code assertion had failed beforehand |
| Isolated `.next-verify` full-suite attempt (pre-fix) | 19 passed / 3 failed: Daniel's note backdrop click hit the fixed header, mobile "Close note" was covered by the fixed dock, and "Seal it again" was covered by the later Calibration section. Root cause: the Orbital rule giving `.note-section` `position: relative; z-index: 2` created a stacking context that trapped the fixed `.note-backdrop` (z 120) inside it. Fixed by rendering the backdrop and letter through `createPortal(..., document.body)` in `components/note-section.tsx` so the dialog joins the root stacking context at z 120 while keeping warm-paper tokens, focus trap and dismissal behaviour |
| Targeted note reruns after portal fix | "Daniel's note opens from the hero and the envelope, traps focus and closes", "mobile layout / 390px viewport has no horizontal overflow and every section stays usable" and "note ceremony seals again, persists the cracked seal and points to calibration" (see final full-suite row) |

# Hero motion and smoothness refinement verification (2027-01-01)

The Orbital Workshop verification above records the contract revision 1 run. This section
records the owner-approved motion amendment and final release verification against
contract revision 2, superseding the earlier test count, DPR cap, bundle sizes and
performance claims for the released build. Environment: Windows 11, Node.js 25.8.2, npm
11.11.1, system Chrome (`channel: "chrome"`,
`--enable-unsafe-swiftshader --ignore-gpu-blocklist`), isolated `NEXT_DIST_DIR=.next-verify`
so the owner's `next dev` preview server on default `.next` is untouched.

## Acceptance matrix

| Requirement | Acceptance evidence | Result | Date |
|---|---|---|---|
| Motion: single intro spin, no idle spin | "the board plays one intro spin and a continuous clockwise scroll turn that docks upright" logs `data-intro-state`/`data-yaw` with a MutationObserver: states contain `running` and end `done` (not `skipped`), sampled yaw rises monotonically to >= 359.99 and settles at 360.00 / mod 0.00; after settling, instrumented WebGL `draw*` and `clear` counts are 0 across a 350 ms poll and a further 600 ms wait. Reduced-motion, fallback, mobile and Orbital journeys deny any idle/extra intro. Motion probe confirms intro yaw samples 61 -> 147 -> ... -> 360 with `running`/`done`, then `idleDraws { draws: 0, clears: 0 }` and 61.0 fps. | Pass | 2027-01-01 |
| Motion: continuous clockwise scroll-driven 360-degree yaw ending upright at dock | Dedicated journey samples 8 positions from 0 through 0.25/0.5/0.75/0.9 of `dockY` to `dockY - 25` and `dockY + 40`; `data-scroll-yaw` matches `clamp(y/dockY)*360` within 1.5 degrees at every sample, `data-yaw = 360 + scrollYaw` within 0.05 degrees, turns are strictly increasing, and at/after dock `scrollYaw=360.00`, `yaw=720.00`, `yaw-mod=0.00`. Probe samples every 40 px show linear yaw 360.00 -> 720.00 with mod returning to 0 at dock. | Pass | 2027-01-01 |
| Motion: docking continuity (no snap) | `withIntroProgress` advances the intro using `max(elapsed/duration, scrollTurn)` and `setScrollTurn(1)` completes any running intro in the same update. Dedicated journey asserts the persistent stage moves continuously toward the workbench slot: center-to-slot distance shrinks between 75% and `dockY-25`, near-dock and docked stage centers/widths stay within 80 px, and docked stage matches `.workbench-stage` within 2 px in center and width with `pointer-events: auto`. Orbit yaw at dock is upright mod 0. | Pass | 2027-01-01 |
| Motion: reverse scrolling | Dedicated journey scrolls back to `dockY * 0.5` and expects `scrollYaw` near 180 with `docked=false` and mod between 170 and 190, then to top and expects `scrollYaw=0`, yaw 360 / mod 0, `docked=false`. Probe reverse samples show yaw 720 -> 718.94 -> ... -> 381.11 -> 360 with no discontinuity. | Pass | 2027-01-01 |
| Reduced motion | `tests/gift.spec.ts` reduced-motion journey asserts intro `skipped`, yaw 0.00 / mod 0.00 / scrollYaw 0.00 in hero, `--journey` unchanged 0 after 200 ms, then docked `data-docked=true`, `--journey=1`, yaw 360.00 / mod 0.00 / scrollYaw 360.00; probe timeline shows one intro state `skipped`, yaws `[0]`, reduced scroll p/yaw only `{0,0}`, `{1,360}` and back. No animated turn is played. | Pass | 2027-01-01 |
| WebGL fallback | `WebGL failure falls back to an accessible, fully working 2D schematic` asserts fallback visible, `data-fallback=true`, `data-intro-state=skipped`, `data-yaw-mod=0.00`, no `.stage-canvas` and no canvas. | Pass | 2027-01-01 |
| Deep link and return | Orbital journey asserts `/#machine` opens `data-docked=true`, `data-intro-state=skipped`, yaw 360.00 / mod 0.00 / scrollYaw 360.00, and jumping to top returns yaw 0.00 / mod 0.00 / scrollYaw 0.00 without replaying the intro. Probe deep link matches (intro skipped, yaw 360, docked, progress 1). | Pass | 2027-01-01 |
| Mobile and preserved journeys | 390px mobile journey adds intro `done` and upright `data-yaw-mod=0.00` in hero plus docked mod 0 after explicit scroll; all 10 gift, 12 observatory and 1 pages-mirror journeys pass (23/23). Console, note portal, guided tour, Full build, workload, wheel/Ctrl+wheel, subpages, print, calibration, logbook, Proxima, fallback and Pages mirror remain green. | Pass | 2027-01-01 |
| Performance: demand rendering, cached layout, CSS cost | Canvas uses `frameloop="demand"`, `dpr={[1, 1.35]}`, `stencil: false`, shadow maps disabled, no auto-rotate; all idle loops gated until settled. Scroll effect caches layout and reads only `scrollY` per rAF; canvas base size in ref; `.journey` data attributes updated by store subscription, not React renders. `backdrop-filter` remains only on `.chapter-rail`; orbit spin animations removed; journey glow uses layered radial gradients. Idle after settle: 0 draws, 0 clears, 61.0 fps under SwiftShader. Rapid scripted scroll (0 -> 760 px in 18 px rAF steps): 26.9 fps, median 33.4 ms, p95 66.6 ms, max 150.1 ms, 22,470 draws over 43 frames, 88 clears (up from 20.8 fps before the layout/shadow/CSS cleanup). | Pass (software WebGL only; physical GPU FPS not measured) | 2027-01-01 |
| Visual evidence | `node test-results/orbital-capture.mjs` refreshed 39 screenshots in `test-results/visual/orbital/` (desktop hero/mid/docked/tools/lower/signal/console/note/post-note/footer/full and subpages, mobile hero/docked/tools/lower/signal/note/full and subpages, print Atlas/certificate, reduced-motion hero). All report overflow 0 and no unexpected errors; only `/atlas/not-a-part` logs the intentional 404 resource error. Capture metrics show desktop hero `introState=done`, yaw 360.00, docked mid yaw 619.71 / scrollYaw 259.71, docked yaw 720.00 / mod 0.00; mobile docked yaw 720.00 / mod 0.00 and stage matching slot within 2 px. | Pass | 2027-01-01 |
| Release records and build | Contract revision 2; ADR-15; requirements, architecture, implementation plan, proposal, README, handoff and verification updated. `npx tsc --noEmit`, `npm run lint`, `npm run check:copy`, `npm run check:docs` pass. Production build 16 static pages, `/` 18.8 kB / 129 kB first load, shared 103 kB; Pages export `out/` 67 files, 14 HTML, `.nojekyll`, zero `.jpg`/`.png`, prefixed `/alpha-centauri-engineering-lab/_next/` assets. | Pass | 2027-01-01 |
| Note dialog portal and encoding | Targeted note journeys pass ("Daniel's note opens from the hero and the envelope, traps focus and closes", "note ceremony seals again, persists the cracked seal and points to calibration", mobile journey); portal renders backdrop/letter in `document.body`; mojibake scan clean across source tree. | Pass | 2027-01-01 |

## Observed runs (2027-01-01 final tree)

| Check | Observed result |
|---|---|
| `npx tsc --noEmit` | Exit 0, no type errors |
| `npm run lint` | Exit 0, no errors or warnings |
| `npm run check:copy` | Pass: no em/en dashes in `app/`, `components/` or `lib/` |
| `npm run check:docs` | Pass |
| `NEXT_DIST_DIR=.next-verify npm run build` | Exit 0; Next.js 15.5.31; 16 static pages; `/` 18.8 kB / 129 kB first load; shared 103 kB; `/logbook` 110 kB, `/proxima` 113 kB, `/overlord` 115 kB, `/atlas` and plates 116 kB, `/signal` 116 kB |
| `NEXT_DIST_DIR=.next-verify npm run build:pages` | Exit 0; static export into `out/` with 67 files, 14 HTML, `.nojekyll`, zero `.jpg`/`.png`, prefixed `/alpha-centauri-engineering-lab/_next/` assets; production `.next-verify` restored |
| `npx playwright test --list` | 23 tests in 3 files (`gift.spec.ts` 10, `observatory.spec.ts` 12, `pages-mirror.spec.ts` 1) |
| `NEXT_DIST_DIR=.next-verify npx playwright test` | 23 passed (6.7m), 1 worker, system Chrome + SwiftShader; includes new dedicated intro/scroll-yaw journey, extended Orbital theme journey, reduced-motion, fallback, mobile and Pages mirror tests |
| `node test-results/motion-probe.mjs` | Intro states `[running, done]`, yaw 0 -> 360; idle after settle 0 draws/0 clears at 61.0 fps; scroll samples linear 360 -> 720 with mod 0, docked true at y >= 720, reverse 720 -> 360; deep link intro skipped yaw 360 docked; reduced motion skipped yaw 0 and snap 0/360; scroll perf 26.9 fps / median 33.4 ms / p95 66.6 ms / max 150.1 ms / 22,470 draws / 88 clears |
| `node test-results/orbital-capture.mjs` | 39 captures refreshed; desktop/mobile/subpage overflow 0; no unexpected console errors (only intentional 404 resource on `/atlas/not-a-part`); desktop hero yaw 360.00 / intro done, desktop docked yaw 720.00 / mod 0.00, mobile docked yaw 720.00 / mod 0.00 |
| Note portal + encoding reruns | Targeted note tests passed after portal fix and mojibake repair; whole-tree scan clean |

## Independent evaluation and release verification (2027-01-02)

Independent EDID evaluation `20270101T230102681Z-orbital-workshop-redesign` returned
`pass` (`independent: true`, builder `opencode-builder`, evaluator `opencode-evaluator`,
evaluated_at `2027-01-01T23:10:22Z`). Task `orbital-workshop-redesign` moved to `complete`
with 0 open repair packets; `Validate` reports `Valid=True TaskCount=5 Errors={}`.

| Check | Required | Result | Evidence |
|---|---|---|---|
| `lint` | yes | pass | `.edid/evidence/20270101T230102681Z-orbital-workshop-redesign/lint.log` |
| `typecheck` | yes | pass | evaluator shell output |
| `copy-punctuation-audit` | yes | pass | `.edid/evidence/20270101T230102681Z-orbital-workshop-redesign/copy-punctuation-audit.log` |
| `docs-records-audit` | yes | pass | `.edid/evidence/20270101T230102681Z-orbital-workshop-redesign/docs-records-audit.log` |
| `font-files` | yes | pass | `app/fonts/fraunces-latin-full-normal.woff2` file check |
| `font-licenses` | yes | pass | `app/fonts/licenses/Fraunces-OFL.txt` file check |
| `proposal-record` | yes | pass | `docs/proposals/orbital-workshop.md` file check |
| `production-build` | yes | pass | `.edid/evidence/20270101T230102681Z-orbital-workshop-redesign/production-build.log` |
| `pages-static-export` | yes | pass | `.edid/evidence/20270101T230102681Z-orbital-workshop-redesign/pages-static-export.log` |
| `browser-journeys` | yes | pass | browser adapter `20270101T230434222Z-browser`; `.edid/adapter-evidence/20270101T230434222Z-browser/critical-user-journeys.log` shows 23 passed (5.7m) |

The earlier evaluation `20270101T191827268Z-orbital-workshop-redesign` failed only
`pages-static-export` with `Invariant: no direct app page entry found for /_not-found`
while the dev server and `.next` directory were in a disturbed state; repair packet
`orbital-workshop-redesign-repair-1` was resolved and the isolated rerun passed above.

## Public mirror and Vercel verification (2027-01-02)

| Item | Observed result |
|---|---|
| `git push origin main` | `6ce63a5..0154520 main -> main`; `origin/main` = `01545203d1942e56b5fe1ca12e44dd1f1ffe024f` |
| Pages source reconciliation | GitHub Pages API showed `build_type: legacy` with `source.branch: main`, so pushes to `main` ran Jekyll and served the README as HTML (`last-modified 23:12:29Z`, title `ALPHA CENTAURI // Engineering Division`). Restored `source: {branch: "gh-pages", path: "/"}`, requested a Pages build; `pages build and deployment` run `53215451349` built `gh-pages` `50429ea` at 2027-01-01T23:20:50Z with status `built` |
| `gh-pages` publish | Orphan commit `50429ea9cb154ad9e971cde6f3f7d18086055515` containing 67 files (14 HTML, `.nojekyll`, zero `.jpg`/`.png`), force-pushed from fresh `out/` built with `NEXT_DIST_DIR=.next-verify`; remote `refs/heads/gh-pages` = `50429ea9cb154ad9e971cde6f3f7d18086055515` |
| `node test-results/public-http-check-orbital.mjs` | 16/16 passed: home and 7 routes HTTP 200 with live prefixed asset URLs matching the fresh `out/` export exactly, all home assets 200, favicon/icon/`.nojekyll` 200, CSS/JS asset 200, unknown path HTTP 404 with the Orbital custom 404 page |
| `node test-results/public-mirror-smoke-orbital.mjs` | 30/30 live browser checks passed (desktop 1440x900, system Chrome + SwiftShader): html background `rgb(5, 8, 16)`, Fraunces display + 4 self-hosted font files loaded from mirror, canvas attached, intro spin yaw 360 / mod 0 / scrollYaw 0, idle 0 draws / 0 clears, midpoint yaw 540.53 / scrollYaw 180.53 / docked false, docked yaw 720 / mod 0 / scrollYaw 360, canvas aligned to workbench slot (cx 0, cy 1, w 0, h 0), Full build caption `AC-01 showcase build FULL BUILD · ILLUSTRATIVE SIMULATION`, note dialog opens/letter copy present/Escape closes, `/signal/`, `/atlas/`, `/atlas/memory/`, `/overlord/`, `/logbook/`, `/proxima/` 200 with expected h1 and zero overflow, unknown route HTTP 404 with custom copy, zero external or failed requests, only the intentional 404 response, no unexpected console errors, no page errors; screenshots `test-results/visual/review/public-home-orbital.png`, `public-full-build.png`, `public-404.png` |
| Vercel deployments | GitHub commit statuses for `0154520`: `Vercel - alpha-centauri-engineering-lab-rge6` success at 2027-01-01T23:12:31Z (deployment `FjNA2RocPsUCKd3nevSwSEBnnScR`) and `Vercel - alpha-centauri-engineering-lab` success at 2027-01-01T23:13:11Z (deployment `EAypf495KYhNscRCDKFT4VpMsbep`) |
| Vercel live content | Direct HTTPS from this PC to `*.vercel.app` edge IPs (`216.198.79.3`, `64.29.17.3`, earlier `.67`/`.131`/`.195`) completed TCP but timed out during TLS handshake, while `vercel.com`, `nextjs.org` and `api.vercel.com` were reachable. Verified externally via `r.jina.ai` raw-HTML render (`x-respond-with: html`): `https://alpha-centauri-engineering-lab-rge6.vercel.app/` returned title `Alpha Centauri · A Christmas gift for Jeffrey`, Orbital telemetry/dock markup (`Illustrative values only`, `CPU clock`, `journey-orbit`) and 23 hashed `_next` references; visible text matched the local production build except the hydration-only loading label. `node test-results/vercel-smoke-jina.mjs` passed 10/10 checks across `/`, `/signal/`, `/atlas/`, `/atlas/cpu/`, `/atlas/memory/`, `/overlord/`, `/logbook/` and `/proxima/` (raw capture `test-results/vercel-jina-html.txt`) |

Interactive Vercel browser checks (WebGL intro spin, note dialog, 404 status) were not run
directly from this PC because of the local TLS timeout to the Vercel edge; those interactions
are covered by the isolated local Playwright suite and the live GitHub Pages mirror browser
smoke above.
