# Verification

All checks below were run locally on Windows against the working tree on 2026-12-27.
No deployment or external monitoring exists yet.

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
