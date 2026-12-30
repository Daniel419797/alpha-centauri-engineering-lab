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
