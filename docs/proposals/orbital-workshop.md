# Orbital Workshop: UI redesign proposal

Status: **implemented** in `orbital-workshop-redesign` (2027-01-01). Approved by the
owner ("I love this, use it") with one amendment: replace the mockup's Instrument Serif /
Manrope / JetBrains Mono pairing with a more distinctive type system. The implemented
site uses **Fraunces Variable + Geist Variable + Geist Mono Variable** throughout.

![Orbital Workshop reference mockup](./orbital-workshop-hero.png)

The reference mockup above is the approved direction concept, captured at 1920 x 1080 with
a real capture of the AC-01 board in Exploded view. The live HTML reference lives beside
this document as [`orbital-workshop-hero.html`](./orbital-workshop-hero.html); its font
faces now point at the final Fraunces / Geist / Geist Mono WOFF2 files so it previews the
implemented type pairing. The implemented homepage keeps the mockup's composition and adds
the persistent scroll-docked stage, the live telemetry card and the bottom glass dock.

## The idea

Orbital Workshop is the feel of a spacecraft mission-control console crossed with a
premium automotive configurator, wrapped around a warm Christmas gift. The live 3D
machine stops being an illustration inside a framed card and becomes the environment
itself. It is still personal and editorial: ivory Fraunces headlines and amber accents
carry the gift's voice, while midnight navy, graphite, frosted instrument glass, star
dust and orbital rings carry the room around it.

The redesign is one committed visual language, not a theme toggle. Every surface adopts
it, with two deliberate exceptions that preserve physical warmth and utility: Daniel's
opened letter stays warm ivory paper, and the certificate and Atlas plate print sheets
stay ink-on-paper.

## What changed

| Area | Before | Orbital Workshop |
|---|---|---|
| First impression | Split paper-and-ink editorial hero: text left, circular 3D teaser right | Full-bleed live scene: exploded AC-01 board floats in an orbital studio, headline and actions overlaid left, telemetry card and markers overlaid right |
| Structure | Hero, then a separate framed workbench section | Hero and workbench share one persistent 3D stage; scroll descends and docks the board into the workbench slot; chapter and view controls live in a bottom glass dock |
| Palette | Cream paper, black ink, cobalt blue, dark ink stage | Midnight ink and graphite, warm ivory type, signal amber for warmth and calls to action, ice blue for telemetry and selected states |
| Navigation | Top header plus a floating left chapter rail | Compact glass top bar plus a fixed bottom dock: 01 Gift through 07 Calibration, with Assembled / Exploded / Full build and Reset view on the right |
| Surfaces | Flat paper rules and bordered cards | Frosted glass panels with 1px rim highlights, hairline dividers, soft glows, faint orbital rings and star dust |
| Telemetry | Small gauges in a lower card | One orbital instrument card (Ready, CPU clock 72 MHz Locked, target 72 +/-2, Fabric 50 MHz, Board AC-01, State Simulated, meter, "Illustrative values only") that compacts on small screens |
| Typography | Instrument Serif, Manrope, JetBrains Mono | Fraunces Variable (roman + italic, full optical size axis), Geist Variable, Geist Mono Variable, all self-hosted |
| 3D staging | Dark board in its own rectangular stage | Navy-retinted board with ice rim light and amber accents, feathered into the hero, crisp and rounded once docked |

## Type pairing (final, supersedes the mockup)

The approved mockup used the then-current fonts so the direction could be judged on
layout and mood. The final build replaces them with a sharper editorial/interface
contrast and removes the superseded files completely.

| Role | Family | Files | Why |
|---|---|---|---|
| Display and italic accent | **Fraunces Variable** | `fraunces-latin-full-normal.woff2`, `fraunces-latin-full-italic.woff2` | High-contrast, slightly optical serif with real italic; the `opsz` and `wght` axes give the oversized hero and section titles a crafted ink-press feel that Instrument Serif could not |
| UI and body | **Geist Variable** | `geist-latin-wght-normal.woff2` | Neutral, compact interface sans with excellent legibility on dark glass and long body copy |
| Telemetry and micro labels | **Geist Mono Variable** | `geist-mono-latin-wght-normal.woff2` | Crisp tabular readouts for eyebrows, gauges, dock indices, metadata and console microcopy without the heavier JetBrains Mono texture |

- Wired through `next/font/local` in `app/layout.tsx` as `--font-fraunces`, `--font-geist`
  and `--font-geist-mono`, with CSS stacks `--font-display`, `--font-sans`, `--font-mono`.
- Sources: Fontsource 6.0.3 (Fraunces) and 6.0.2 (Geist / Geist Mono) WOFF2 builds; OFL
  license texts stored alongside the fonts in `app/fonts/licenses/`.
- Zero runtime font requests: the Playwright network tracker asserts no request leaves the
  local origin, and the GitHub Pages export test asserts WOFF2 files load from the
  prefixed `_next/static/media/` output.
- Removed: `instrument-serif-regular.woff2`, `instrument-serif-italic.woff2`,
  `manrope-var.woff2`, `jetbrains-mono-var.woff2`.

## Visual system

- **Colors:** midnight ink `#050810`, deep navy `#081222`, panel glass
  `rgba(9, 17, 31, 0.68)`, ivory `#f5f0e4`, muted `#9caabd`, amber `#ffb35f` / soft
  `#ffd49c`, ice `#8dccff`, electric blue `#5b95ff`; lines `rgba(164,198,255,0.15)` and
  strong `rgba(164,198,255,0.28)`.
- **Type scale:** Fraunces for `h1`-`h4` and italic marks (`.hero-mark`, section
  emphasis, plate names), Geist for body/controls, Geist Mono for eyebrows, telemetry,
  captions, dock indices, terminal and micro labels.
- **Shape and depth:** 10 to 22 px radii, thin rim light on top edges, large soft shadows,
  frosted glass with `backdrop-filter: blur(...)` on HUD cards and the bottom dock.
- **Accent rule:** amber marks the gift, active chapter, primary action and warm
  highlights; ice blue marks live data, selection, orbital lines, focus rings and the 3D
  rim light.
- **Atmosphere:** CSS radial-gradient star dust, masked blueprint grid, three slowly
  rotating orbital rings with amber/ice satellites and a soft blue/amber glow. All are
  DOM/CSS, so they add no image or WebGL cost.
- **Motion:** deliberate and scroll-led. The board plays one 1.2 s load-in intro spin when
  the hero appears and then rests completely still at idle; as the visitor scrolls it turns
  one continuous clockwise 360-degree yaw around its vertical axis, arriving upright exactly
  as it docks, and reverses smoothly when scrolling back. The intro spin and scroll turn
  stay in sync if the dock arrives early. Orbit rings are static, the dock progress line
  tracks scroll, and the workload still visibly drives the scene.
  `prefers-reduced-motion` removes the intro spin, animated scroll turn, fan rotation,
  transitions and scroll morphing, snapping directly between hero and docked resting states.

## Scroll-descent storyboard

The core feature is one persistent, dynamically imported `<Canvas>` that lives in a
sticky full-viewport `.journey-stage` behind the hero and workbench flow. There is never
a second WebGL scene. Scroll progress is written directly to CSS custom properties and a
transform per animation frame, so React does not re-render while scrolling.

| Beat | Scroll position | What the visitor sees | Implementation evidence |
|---|---|---|---|
| 1. Arrival | `p = 0`; workbench slot is below the fold | Hero copy left; exploded board in navy case light plays its one load-in intro spin from 0 to 360 degrees (upright) with ice/amber accents, then rests with no idle spin; Processor and System memory markers, corner brackets, figure caption and orbital telemetry card overlaid; bottom dock shows 01 Gift active | `.journey[data-docked="false"]`, `data-intro-state="running"` then `"done"`, `data-yaw="360.00"`, `data-yaw-mod="0.00"`, `.stage-canvas` measured to cover `.hero-tease-frame` (centre within 2 px), `preview={!docked}` in `MachineScene`, `--journey: 0.0000` |
| 2. Descent | docked at `scrollY = slotTop - 0.45 * vh`; raw progress `clamp((0.92*vh - slotTop) / (0.47*vh), 0, 1)` eased with smoothstep | Sticky stage holds the board while the page scrolls; the canvas interpolates its centre from the hero anchor to the workbench slot and scales toward 1 while its yaw adds one clockwise scroll-driven 0 to 360-degree turn on top of the intro (total 360 to 720 degrees, upright at the dock); CSS mask feathers canvas edges; hero copy scrolls away; the dock's thin progress rail fills; section heading gains a legibility shadow above the passing board | `data-scroll-yaw = clamp01(scrollY / dockY) * 360`, `data-yaw = 360 + scrollYaw`, `--journey` on `.journey` and `.chapter-rail`, `.dock-progress-fill { transform: scaleX(var(--journey)) }`, canvas still `pointer-events: none` |
| 3. Arrival signal | crossing into the docked slot | `data-docked` flips when raw progress reaches 1 and the scroll yaw reaches 360 degrees, so the board is upright (`data-yaw="720.00"`, `data-yaw-mod="0.00"`); the canvas settles exactly over `.workbench-stage` (same x/y/w/h within 2 px), becomes crisp with `border-radius: 22px`, `overflow: hidden`, and `pointer-events: auto`; `preview` turns off and the camera settles into Assembled; `stage-status` reads Ready | Playwright journeys assert docked geometry, yaw continuity, pointer events and upright mod 0; fallback asserts `data-fallback="true"` |
| 4. Dock and workbench | workbench slot in view | Board, plate caption and stage hint overlay the stage; chips, tour bar, inspector, workload card and fineprint sit as glass cards in flow below; bottom dock switches to 02 Machine and its segmented view controls drive Assembled / Exploded / Full build plus Reset view | Existing workbench journeys plus dock-specific assertions in `tests/observatory.spec.ts` |
| 5. Below the journey | Signal, Console, Note, Calibration | Sticky stage ends with `.journey`; following sections paint above it on the same midnight atmosphere; the fixed dock stays available for chapters 03-07 and the Atlas link; opened letter and certificate/print surfaces return to warm paper | Homepage journeys, footer/rail tests, print captures |

Transition rules:

- **Deep links:** `/#machine` opens with the board already docked and upright (`data-docked="true"`, `--journey: 1.0000`, `data-intro-state="skipped"`, `data-yaw="360.00"`, `data-yaw-mod="0.00"`); the first measurement puts the slot in range and the intro spin is skipped.
- **Reduced motion:** no interpolation, easing or spin. Progress is `0` while the slot top
  is below `0.55 * vh`, then snaps to `1`; intro state is `skipped`; yaw snaps between 0
  (hero) and 360 / mod 0 (docked), with no intermediate values.
- **Resize and late layout:** layout is cached in document space and refreshed on mount,
  resize, orientation change, load, `transitionend`/`animationend`, `ResizeObserver`,
  `document.fonts.ready` and settle timers at 120 / 600 / 1400 ms. The scroll loop reads
  only `scrollY`.
- **WebGL failure:** `.stage-canvas` is removed; the hero frame shows the
  `.hero-tease-fallback` emblem/copy and the workbench shows the interactive
  `FallbackSchematic`; intro state is `skipped`; the dock's Reset view is disabled and
  telemetry/status read "Schematic view".

## Creative feature set in the build

### 1. Orbital telemetry card

A compact frosted instrument card anchored top-right of the hero artwork
(`components/hero.tsx`, `.telemetry-card`).

- Top line: `.telemetry-dot` + live status string. It mirrors `statusText`: Ready,
  Simulated workload while a run is active, or Schematic view in fallback.
- CPU clock gauge: SVG arc in amber-to-ice gradient, `72 MHz` in the centre, copy
  `CPU clock` / `Locked` / `target 72 +/-2`. These are static illustrative values that
  match the Calibration target, not measurements.
- Rows: `Fabric 50 MHz`, `Board AC-01`, `State Simulated` (amber).
- An eight-bar mini meter and the explicit `Illustrative values only` fine line.
- It deliberately does not use `.status-dot` (reserved for the workbench
  `is-running` state) so workload and telemetry status semantics stay separate.
- At <= 640px it becomes a small `152px` card at the top-right of the hero frame with the
  rows, meter and fine line hidden, staying above the fixed dock (asserted in the 390px
  journey) while keeping the status, gauge and two copy lines readable.

### 2. Scroll journey meter and single persistent stage

- `components/workshop-experience.tsx` owns all workbench state and the scroll effect;
  it composes `Hero`, `MachineSection`, children (Signal interstitial, console, note,
  calibration pointer) and the bottom `ChapterRail`.
- `.journey-stage` is `position: sticky; top: 0; height: 100svh; margin-bottom: -100svh;
  overflow: hidden; z-index: 0`. `.journey-flow` sits above it at `z-index: 1` with
  `pointer-events: none`; interactive children re-enable pointer events.
- `MachineScene` is imported once through `next/dynamic({ ssr: false })` and mounted once.
  `gl={{ antialias: true, alpha: true, powerPreference: "high-performance", stencil: false }}`,
  DPR `[1, 1.35]`, `frameloop="demand"`, shadow maps disabled, navy fog `#070d19` and floor
  `#081120`. `lib/board-motion.ts` owns the intro spin and scroll turn; `BoardYaw`
  subscribes and invalidates one frame per motion update. Idle fan, chipset, route-pulse,
  dust and workload-light loops are gated to active states and invalidate only until they
  settle, so idle produces zero WebGL draws and no continuous spin.
- A `preview` prop puts the model in an exploded lift with overview framing and gated
  static hero pose until the stage docks; docking removes it so the normal Assembled state
  takes over through the existing camera flight and damping.
- Progress is written as `--journey` (0 to 1, four decimals) on `.journey` and
  `.chapter-rail`, and board yaw as data attributes via the motion store subscription; the
  rAF loop never calls `setState` except when the boolean `docked` flips. Canvas base size
  is kept in a ref. Layout is cached and refreshed on resize, `ResizeObserver`, transition
  or animation end, font load and settle timers, never measured per scroll frame.
- Follow-on sections carry `position: relative; z-index: 2` so they paint above the
  sticky stage while scrolling over its final viewport.

### 3. Stage markers, captions and HUD overlays

- Hero anchor: `.hero-tease` keeps its transparent `.hero-tease-frame` box in flow
  (reserving the 3D stage's hero footprint), with corner brackets and two floating
  marker pills (`Processor`, `System memory`), plus `.hero-tease-fig`
  (`AC-01 · live 3D concept board` / `Illustrative simulation`).
- In the workbench, `.plate-caption` and `.stage-hint` overlay the transparent stage slot
  (the canvas itself is aligned to the slot from the sticky stage), while `.stage-status`
  and `.stage-topbar-tag` sit in the stage top bar.
- The receiving handoff from the hero sets `.hero.is-handoff` briefly and adds
  `.workbench-stage.is-receiving`, which triggers a glass rim glow and a `.stage-sweep`
  light pass across the docked board.

### 4. Glass bottom dock: chapters and views in one bar

`components/chapter-rail.tsx` is a fixed bottom glass bar with three zones:

1. `.dock-progress` / `.dock-progress-fill`: the scroll journey rail scaled by
   `--journey`.
2. `.dock-chapters`: an ordered list of seven chapters, each with mono index, marker dot
   and label: 01 Gift (`#top`), 02 Machine (`#machine`), 03 Signal (`#signal-room`),
   04 Atlas (`/atlas` Link), 05 Console (`#console`), 06 Note (`#note`), 07 Calibration
   (`#calibration`). On narrow screens the chapter list scrolls horizontally inside the
   dock while the view controls remain visible. Active chapter is tracked with an
   `IntersectionObserver` center band plus `hashchange`, reflected in `.is-active` and
   `aria-current="location"`.
3. `.dock-view`: the segmented "Machine view" group (Assembled / Exploded / Full build)
   with icons and `aria-pressed`, plus `Reset view` (disabled in fallback).

The dock leaves the docked stage clear at 1440 x 900 and at 390 x 844, and the footer
reserves bottom padding so the final links can scroll above it.

### 5. Living status pills and captions

- Workbench status pill: `.stage-status` with `.status-dot`; `.is-running` glows amber
  during the simulated workload, back to quiet ice Ready at rest, and reads
  `Schematic view` in fallback.
- Telemetry card status line mirrors the same state without sharing `.status-dot`.
- Plate caption switches between `AC-01 concept board / Assembled`, `Exploded view` and
  `AC-01 showcase build / Full build`, always carrying `Illustrative simulation`.
- Dock progress line and active chapter pill give a third, ambient read of where the
  visitor is.

### 6. Ambient star field, orbital rings and glow

- `body::before` paints the blue/amber radial studio glow; `body::after` and
  `.journey-atmos::before` scatter star dust with tiny CSS radial gradients (no images).
- `.journey-atmos::after` adds a faint blueprint grid masked by a radial ellipse.
- Three `.journey-orbit` rings (790 / 1090 / 1390 px) are static decorative rings with
  glowing amber and ice satellites; `.journey-glow` shifts with `--journey` and
  `.journey-atmos` drifts slightly for parallax. Ring spin animations were removed in the
  smoothness revision.
- All decorative atmosphere is `aria-hidden` and stops under reduced motion.

### 7. Supporting surfaces and print

- Signal Room: full-bleed dark stage with glass transport and chapter rail, same navy
  scene and ice/amber packets; schematic fallback becomes a blueprint-on-navy diagram.
- Specimen Atlas: dark glass specimen trays with Fraunces plate names, sticky index and
  filmstrip; print sheets revert to ink-on-paper.
- Console: translucent command bar, crisp mono output, blue selection, calibrated badge.
- Overlord Calibration: dark instrument console with amber arcs and wax-seal moment;
  certificate stays readably paper-like in print.
- Note ceremony: dark spotlight, glass envelope stage, opened letter on warm ivory paper.
- Logbook, Proxima, footer and 404: glass cards, deep-space star chart and the same
  custom copy in the Orbital language.
- Print: global print media resets light tokens, hides the dock/atmosphere/stage and keeps
  the certificate and Atlas plates ink-on-paper (`@media print` re-assertion layer).

### 8. Resilience and accessibility

- Reduced motion: hero animations disabled, orbit/atmosphere motion stopped, scroll dock
  snaps at the 0.55 viewport threshold, workbench camera flights and seal instant.
- WebGL fallback: hero emblem plus interactive six-hotspot schematic workbench, clean
  status wording, Reset view disabled.
- Keyboard: skip link is the first tab stop to `#machine`; dock links and view buttons are
  native controls with visible focus rings; the guided tour returns focus to its start
  button; the note dialog traps focus and closes on Escape; the console supports Tab
  completion and Up/Down history.
- Mobile: no horizontal overflow on any route at 390px; fixed dock fits within the
  viewport and the telemetry card clears it.

## Dossier of additional experimental ideas considered and scoped

| Idea | Status | Scope decision |
|---|---|---|
| Persistent scroll-docked WebGL board instead of separate hero/workbench scenes | **Implemented** | Core approved feature; one `<Canvas>`, sticky stage, rAF transform, preview mode |
| Scroll-linked exploded disassembly (parts separate as you scroll before docking) | Considered, deferred | The board is already exploded in preview and docks smoothly; tying individual part offsets to scroll would clash with the workbench's own Exploded/Full build controls and add per-frame scene updates on software WebGL |
| Orbital telemetry card with static illustrative readings | **Implemented** | Gives mission-control character without fake live data; compacted on mobile |
| Dock scroll journey meter and active chapter halo | **Implemented** | Thin progress line on the dock plus `--journey`; no extra chrome |
| Animated star field / canvas particle layer | Replaced with CSS atmosphere | CSS gradients, grid and rotating orbit rings deliver the depth at zero WebGL/GPU cost and stay crisp in print/fallback |
| WebGL post-processing (bloom, depth of field, film grain) | Rejected | Heavy on software/integrated GPUs; the navy fog, tone-mapped lights and CSS glow already deliver the look; keeps the 3D chunk lean |
| Hover magnifier or spotlight on hardware | Rejected | The existing selection/focus camera and inspector already do this more clearly; extra pointer math would fight orbit controls |
| 3D-projected HTML labels attached to parts | Deferred | Would need per-frame projection sync and collision handling; the chips and markers cover the need today |
| Audio-reactive ambient hum or UI clicks | Deferred | Existing off-by-default ambient toggle covers sound without surprising visitors; no audio added to the new surfaces |
| Theme toggle between paper and Orbital | Rejected | One committed visual language keeps styling, tests and story coherent; paper returns only inside the note/certificate/print |
| Random per-visitor star seeds | Rejected | Deterministic CSS star field avoids hydration mismatches and keeps visual review stable |
| Shared-element page transition to `/atlas` | Deferred | Route transitions are already fast static navigations; a cross-route FLIP layer would add complexity outside this task |
| GLB model replacement via real asset pipeline | Rejected for this task | Procedural models keep zero external assets and already carry the reference-informed realism from the previous task |
| Tour as scroll-driven chapters | Rejected | The guided tour is intentionally user-paced with Back/Next/Finish and focus return; tying it to scroll would break keyboard predictability |

## What stays exactly the same

- All routes, content, warm voice, identity strings, Daniel's letter and simulated-data
  disclosures. Copy guard remains in place (no em or en dashes in `app/`, `components/`,
  `lib/`).
- Orbit, zoom, six selectable parts, inspector content, guided tour, workload simulation,
  Assembled / Exploded / Full build, schematic fallback and reduced-motion behaviour.
- Keyboard access, focus trapping in the note dialog, print styles for Atlas and the
  certificate, 390px responsiveness, code splitting and no runtime external assets.
- Static export to GitHub Pages under the same subpath, generic Vercel build and
  self-hosted fonts with local licenses.

## Implementation slices (all complete)

1. **Foundation and Home:** tokens, atmosphere, compact glass header, fixed bottom dock,
   persistent journey stage, merged hero + workbench, telemetry card, font swap. Verified
   at 1440px and 390px, reduced motion, fallback and zero overflow.
2. **Subpages:** Signal Room, Specimen Atlas and plates, Overlord calibration and
   certificate, console, note ceremony, logbook, Proxima and 404 restyled in the same
   language with light print re-assertion.
3. **Hardening and release:** contrast and focus pass, scroll-dock and dock-view journeys,
   refreshed desktop/mobile/print/reduced captures, full Playwright suite, independent
   EDID evaluation, docs update, commit `main`, regenerate `out/`, republish and verify the
   GitHub Pages mirror.

## Trade-offs accepted

- **One committed visual language:** the paper field-manual look is replaced rather than
  kept as a theme toggle. Paper survives where it carries meaning: the letter, the
  certificate sheet and both print layouts.
- **3D retint:** scene fog, floor, lights and shadow were retuned to navy so the canvas
  blends into the page instead of showing a stage edge; the board sits in the same scene
  from hero to dock.
- **Contrast discipline:** amber and ice stay readable on dark glass; body copy keeps AA
  contrast; micro labels stay at or above 9.5px desktop / 10px mobile.
- **Print deliberately separate:** certificate and Atlas print sheets stay ink-on-paper.
- **Fonts grew slightly:** three variable families replace three older families; files
  are local WOFF2 with OFL licenses and loaded through `next/font/local`, so there are no
  runtime requests.

## Decision record

Approved and implemented as **Orbital Workshop**. See ADR-14 in `docs/decisions.md` for
the architectural decision, trade-offs and reassessment triggers.
