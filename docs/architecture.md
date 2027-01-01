# Architecture

## Context, constraints, and non-goals

- Product shape and primary workflows: a single-page personal gift site. Visitors read the
  hero, explore an interactive 3D concept motherboard (select parts, orbit, explode, run an
  illustrative workload), try a command console, and open Daniel's note.
- Existing system and framework conventions: Next.js 15 App Router, React 19, TypeScript
  strict, Tailwind v4 PostCSS pipeline with hand-written component CSS in `app/globals.css`,
  `lucide-react` icons. No backend or database.
- Team, deployment, cost, and data constraints: one maintainer; static client-side
  experience; zero paid services; no user data collected or persisted; hosting chosen by
  the owner later.
- Non-goals: hardware telemetry, accounts, persistence, analytics, payments, server APIs,
  runtime CDN dependencies for models/env maps/fonts.

## Quality targets

Security, correctness/data integrity, and reliability are hard gates.

| Quality | Target or constraint | Evidence/verification |
|---|---|---|
| Security and privacy | No secrets, no `dangerouslySetInnerHTML`, no third-party runtime requests; external links use `rel="noreferrer"`; terminal output escaped by React | Code review + lint/typecheck |
| Correctness and data integrity | Six components share one typed data source for 3D, selector, inspector, and console; workload state resets deterministically | Playwright journeys |
| Reliability and recovery | 3D chunk failure/WebGL failure shows a 2D schematic fallback; inspector, selector, workload meters, console, and note remain functional; reduced motion supported | Playwright fallback + reduced-motion tests |
| Performance | three.js/R3F code-split behind `dynamic(..., { ssr: false })`; Orbital stage demand-rendered with gated idle loops, no shadow maps, DPR capped `[1, 1.35]`; cached scroll layout; procedural textures/geometry; no network fetches after static assets | Build output, motion probe, Playwright network/console assertions |
| Scalability | Static page, no server state; model complexity bounded (~hundreds of meshes) | Architecture review |
| Delivery speed and collaboration | Feature-oriented components; one data module; docs and E2E tests in repo | Repo structure |
| Readability and maintainability | Typed props, named design tokens, grouped CSS sections, colocated scene helpers | tsc, lint |
| Testability and operability | `npm run verify` runs lint, typecheck, build, Playwright; harness Evaluate runs lint/tsc/build/browser | Observed command output |
| Accessibility and UX resilience | Semantic landmarks/headings, labelled buttons, `aria-pressed`, `aria-live` terminal/status, dialog focus trap + Escape + focus restore, visible focus rings, reduced-motion CSS + 3D, responsive down to 360px | Playwright + manual review |
| Cost and sustainability | No paid APIs; self-hosted fonts; system Chrome for E2E (no browser download) | Package + config review |

## Recommended design

- Components and ownership:
  - `app/page.tsx` (server) composes `SiteHeader`, `Hero`, `MachineSection`, `ConsoleSection`
    (client terminal inside a server section), `NoteSection`, `SiteFooter`.
  - `components/machine-section.tsx` (client) owns machine state: `activePart`, `view`,
    `running`, `load`, `memory`, `sceneFailed`; renders the stage (3D canvas via dynamic
    import), component chips, inspector, and workload panel as real DOM.
  - `components/machine-scene.tsx` (client, never SSR) owns the R3F `<Canvas>`, lights,
    environment, camera rig, signal routes, and assembled/exploded layout.
  - `components/scene/parts-*.tsx` and `components/scene/pcb-textures.ts` own procedural
    geometry and canvas-drawn labels/PCB artwork.
  - `components/hardware-data.ts` is the single typed contract for the six components.
  - `components/command-console.tsx` implements a pure in-memory command registry.
  - `components/note-section.tsx` renders the sealed envelope trigger and accessible letter
    dialog. `lib/gift-events.ts` carries the `open-note` browser event so the console can
    open the letter without prop drilling through the page.
- System/trust boundaries and data flow: all state is client-local React state; no data
  leaves the browser. Workload values are constants, not measurements. Terminal lines are
  rendered as text nodes.
- Persistence, migrations, consistency, and recovery: none. Recovery = React error boundary
  around the Canvas plus `webglcontextlost` handling sets `sceneFailed` and swaps in the
  2D fallback; the dynamic import loading state occupies the same stage height.
- Authentication and authorization: not applicable.
- Integrations and failure behavior: Google Fonts are downloaded at build time into
  `app/fonts` (self-hosted); 3D environment lighting uses drei `<Environment>` with
  `<Lightformer>` children (rendered locally, no HDR fetch); all textures are generated on
  `<canvas>` at runtime.
- Performance and scale strategy: dynamic import splits the ~three.js chunk from the
  initial document; the Orbital stage uses demand rendering with gated idle animation,
  shadow maps disabled, shared/instanced geometry, `dpr={[1, 1.35]}` and cached layout
  (details in the Orbital Workshop section below); camera flights use damped interpolation
  in `useFrame`.
- Deployment, observability, backup, and rollback: static/Node hosting chosen by owner;
  no telemetry. Rollback is a git revert of the task commit.

## Repository structure and dependency direction

```text
app/
  layout.tsx            fonts, metadata, viewport
  page.tsx              server composition
  globals.css           tokens + section/component styles
  icon.svg              favicon
  fonts/                self-hosted woff2 subsets
components/
  site-header.tsx, hero.tsx, site-footer.tsx, reveal.tsx
  hardware-data.ts      types + content for six components
  machine-section.tsx   machine state, DOM UI, fallback schematic, dynamic import
  machine-scene.tsx     R3F canvas, rig, routes, layout
  scene/
    pcb-textures.ts     canvas-drawn PCB + label + decal textures
    atoms.tsx           shared selection/lift/glow/capacitor helpers
    board.tsx           PCB, slots, headers, small chips, silkscreen
    part-models.tsx     CPU, RAM, SSD, chipset, I/O, VRM and fan models
  command-console.tsx
  note-section.tsx
lib/
  gift-events.ts        typed window event helper
tests/
  gift.spec.ts          Playwright journeys (desktop, mobile, fallback, reduced motion)
playwright.config.ts
```

- Dependency direction: `app` -> `components` -> `components/scene` -> `three`/drei;
  `components` -> `lib`, `hardware-data`. Scene code never imports DOM section components.
  `hardware-data` has no imports beyond types.
- Ownership and collaboration boundaries: one vertical task (`gift-redesign`) touching app,
  components, scene, styles, tests, docs.
- Shared-code and test-placement policy: shared content in `hardware-data.ts`; smoke and
  journey tests in `tests/` against the production server.

## Candidate comparison

| Quality | Weight | Candidate A: procedural R3F models | Candidate B: downloaded GLB assets | Evidence or assumption |
|---|---:|---:|---:|---|
| Security, correctness, reliability | 5 | 5 | 3 | No third-party licenses/CDN; B risks broken links and untrusted assets |
| Performance and scalability | 3 | 4 | 3 | Procedural meshes are moderate; GLB textures add weight |
| Delivery speed and collaboration | 3 | 4 | 2 | Asset sourcing/cleanup overhead; procedural is code-reviewed in repo |
| Readability and maintainability | 3 | 4 | 2 | Typed, labelled React components vs opaque binaries |
| Operability and cost | 3 | 5 | 4 | Zero external dependencies or runtime fetches |

Candidate C (hand-written WebGL without R3F) was rejected: more code, worse maintainability.

## Tradeoffs and reversibility

- Selected design: React Three Fiber + drei + three with original procedural studio-lit
  hardware; warm dark observatory visual language with serif display type, copper accent,
  and a signal-lime data accent.
- Rejected alternatives: photoreal GLB download (licensing/network risk), keeping 2D SVG
  glyphs (does not meet "real 3D components"), CSS-only 3D transforms (not real orbit/zoom).
- Easy and expensive decisions to reverse: visual tokens/copy are trivial to change; 3D
  scene library choice is contained in `machine-scene.tsx`/`scene/*` and reversible behind
  the `MachineSection` contract; self-hosted fonts can be swapped in `app/layout.tsx`.
- Migration path and reassessment triggers: if the 3D chunk exceeds ~1.2 MB gzipped or
  frame rate drops below ~40 fps on mid-range laptops, simplify materials/shadows or swap
  drei helpers for hand-rolled ones. If real GLB assets arrive later, replace part models
  behind the same `HardwareId` props.
- Architecture verification plan: `npm run lint`, `npx tsc --noEmit`, `npm run build`,
  Playwright journeys (desktop, mobile, no-WebGL fallback, reduced motion, console, note),
  visual screenshot review at 1440px and 390px.

## Observatory expansion (task `observatory-expansion`)

### Routes and ownership

| Route / surface | Render mode | Owner |
|---|---|---|
| `/` | static server page + client islands | `app/page.tsx` composes `Hero`, `MachineSection`, `SignalInterstitial`, `ConsoleSection`, `NoteSection`, `CalibrationPointer`, `ChapterRail`, `SiteFooter` |
| `/signal` | static route | `app/signal/page.tsx` → `SignalRoom` → dynamic `SignalScene` (client-only R3F) |
| `/atlas`, `/atlas/[part]` | static + `generateStaticParams` (6 plates) | `app/atlas/[part]/page.tsx` server shell blocks invalid parts with `notFound()`; `AtlasView` handles navigation; `AtlasArt` draws procedural SVG |
| `/overlord` | static route | `app/overlord/page.tsx` → `CalibrationView` |
| `/logbook` | static route (server) | `app/logbook/page.tsx` → `LogbookView` from `lib/logbook-data.ts` |
| `/proxima` | static route | `app/proxima/page.tsx` → `ProximaView` |
| unknown paths | custom 404 | `app/not-found.tsx` inside `SubpageShell` |

All subpages use `SubpageShell` (shared `SiteHeader`, `SiteFooter`, `<main id="main-content">`).
Navigation links are ordinary `next/link` anchors plus homepage hashes. The main nav exposes
The Machine, Signal Room, Specimen Atlas, Console and The Note; Calibration is discovered via
the note's post-note pointer, the console `overlord` command, and footer/mobile-menu links;
Logbook lives in the footer and mobile menu; Proxima is only linked from the footer star map
and the console.

### Shared contracts and state

- **Typed content:** `lib/signal-data.ts` (5 chapters, 22 s duration, beacons/captions),
  `lib/atlas-data.ts` (6 plates + derived order), `lib/calibration.ts` (instrument ranges,
  targets and certificate copy incl. `CERTIFICATE_ID = "AC-2026-1225"`),
  `lib/logbook-data.ts` (entries + artifacts), `components/hardware-data.ts` (shared six
  components + tour copy). Page UI and tests read these modules instead of duplicating copy.
- **Progress persistence:** `lib/progress.ts` is the single storage boundary. Keys are
  namespaced `alpha-centauri:v2:<signal|calibration|note|proxima>`; reads/writes are wrapped
  in try/catch and validated/sanitised, so private-mode or cleared/corrupt storage degrades
  to defaults. A same-tab `PROGRESS_EVENT` lets the console badge refresh immediately when
  calibration completes or resets. No data crosses the network.
- **Events:** `lib/gift-events.ts` keeps the cross-island pub/sub (`OPEN_NOTE_EVENT`,
  `HANDOFF_EVENT`/`requestHandoff`/`subscribeToHandoff`) so hero, console, note and workbench
  collaborate without prop drilling.
- **3D scenes:** `HeroTeaseScene` (homepage hero), existing `MachineScene` (workbench), and
  `SignalScene` (`CHAPTER_BEACONS`, `SignalBeacon`, `SignalCamera`) are all client-only
  dynamic imports. Each has a DOM fallback: `[data-testid='machine-fallback']` and
  `[data-testid='signal-fallback']` respectively.
- **Reduced motion:** CSS disables decorative animation; Signal Room replaces continuous
  playback with chapter-by-chapter stepping; the Calibration seal completes on a single
  press instead of a timed hold; note/Proxima/certificate animations resolve immediately.
- **Print:** `@media print` isolates the Atlas plate (`.atlas-main`) and the Calibration
  certificate, hiding header/footer/chrome; each print button calls `window.print()` only.

### Calibration state machine

1. `clock` aligns when the slider enters 72 ± 2 MHz and then locks.
2. `fabric` balances when the slider enters 50 ± 3 and then locks.
3. Only when both are aligned does the wax seal arm; a press held for ~700 ms seals it
   (`pointerdown`/keyboard hold with progress), releasing early shows "Nearly — keep holding
   until the wax gives way." and leaves the seal unsealed.
4. Completing the seal writes `{ clock, fabric, schema, completed, completedAt, certificateId }`
   to `alpha-centauri:v2:calibration`, renders the certificate and exposes Print / Start over.
5. Start over clears that key and returns to the locked preview with default sliders.

### Security, reliability and tradeoffs

- **Security/privacy:** static rendering only; no API routes, secrets, cookies, analytics or
  external requests. React escapes all copy and console lines. External GitHub link keeps
  `rel="noreferrer"`. Ambient audio uses local Web Audio oscillators/noise only after user
  action and releases its `AudioContext` on disable/unmount.
- **Correctness:** Atlas static params plus server-side `isAtlasId` guard produce real 404s
  for invalid parts; calibration thresholds live in one module used by UI and tests; signal
  timeline clamping keeps chapter/time/caption coherent.
- **Reliability/failure:** missing WebGL falls back to DOM schematics on workbench and Signal
  Room; storage failures are swallowed; unknown routes render the 404 page with escape links.
- **Performance:** individual static routes; three.js remains in dynamic chunks; image-free
  visuals are SVG/canvas/CSS; no font CDN.
- **Alternatives considered:** single long page for every experience (rejected: dilutes
  pacing and deep links); client-side global store/backend for progress (rejected: unnecessary
  for one visitor, adds privacy/ops surface); CSS 3D/canvas-only Signal Room (rejected:
  inconsistent with established R3F language). Local storage + static pages won on
  simplicity, reversibility and zero cost.
- **Reassessment triggers:** if a deployment target requires SSR-only hosting or progress
  sync across devices, introduce a server/auth layer behind the existing `lib/progress.ts`
  boundary; if 3D chunk weight/FPS regresses on physical devices, simplify `SignalScene`
  first. AI image generation was unavailable in this environment, so approved concept boards
  are local HTML/CSS; visuals in-app are procedural code, keeping the no-external-assets rule.

## Editorial overhaul and GitHub Pages mirror (task `editorial-overhaul-pages-mirror`)

### What changed and why

- **Visual system (ADR-8, ADR-10):** `app/globals.css` was replaced with a token-driven
  paper-and-ink stylesheet (~5,160 lines / ~102 KB) using warm paper `#f4efe2`, light paper
  `#fbf7ee`, deep paper `#eae2cf`, ink `#1a1813`, cobalt `#2547d0` (scene accent `#5c8dff`),
  vermilion `#c93a22`, highlighter `#f2c94c` and dark ink panels `#141310` for 3D stages,
  the console and the footer. The old orbit emblem, radial glows, film grain, gridlines,
  drafting corners, brass gauges, star-chart interstitial, mono all-caps kickers and
  decorative FIG/PLATE chrome were removed. Instrument Serif (upright) is display type,
  Manrope is body/UI, JetBrains Mono is limited to code/terminal/data. 3D scene materials
  and HUD constants were remapped to the same palette.
- **Copy:** all routes, components, console responses, metadata, footer and hidden-page
  copy were rewritten in a plain, specific, dry-humoured editorial voice. Identity strings
  (Jeffrey Agadia / Schema Overlord, Alpha Centauri Engineering Division, Christmas 2026)
  and Daniel's letter text are unchanged.
- **Structure and behaviour:** route map, semantic class contracts, state machines, storage
  keys, dynamic 3D imports, WebGL fallbacks, reduced-motion alternatives, print styles,
  keyboard/focus handling and no-external-request invariants are unchanged. Markup for
  deleted ornaments (orbit SVGs, star sky, drafting corners, certificate orbit) was removed.

### Hosting topology and delivery

| Surface | Build | Output | Served from |
|---|---|---|---|
| Vercel project (kept live) | `npm run build` / `next build` | `.next/` | Vercel edge/Node hosting |
| GitHub Pages mirror | `npm run build:pages` (`GITHUB_PAGES=true`) | `out/` + `out/.nojekyll` | GitHub Pages project subpath `/alpha-centauri-engineering-lab/` |

- `next.config.ts` keeps `NEXT_DIST_DIR` support for verification builds and enables
  `output: "export"`, `basePath` (`/alpha-centauri-engineering-lab`, override
  `PAGES_BASE_PATH`), `trailingSlash: true`, `images.unoptimized` only when
  `GITHUB_PAGES=true`. Normal production starts (`next start`) remain unchanged.
- `scripts/build-pages.mjs` is a cross-shell wrapper around `next build` plus `.nojekyll`
  creation. It sets any existing production `.next` build aside and restores it afterward,
  so `npm run build:pages` can run between `npm run build` and `next start`/Playwright
  without breaking the server build. `.github/workflows/deploy-pages.yml` runs on pushes to
  `main` and manual dispatch with `pages: write`/`id-token: write`, building with Node 22
  and deploying via the official Pages actions.
- **Current Pages source (ADR-12):** the GitHub account has an Actions billing lock, so the
  first workflow run failed before starting (`52881480425`). The live mirror is therefore
  served by GitHub Pages from the generated `gh-pages` branch (legacy branch build, commit
  `2d40903`, status `built`), and `gh-pages` must be republished from `out/` for site
  updates until the lock is cleared and the Pages source is switched back to GitHub
  Actions. `main` remains the only source tree; `gh-pages` is generated output.
- **Why GitHub Pages:** the public Vercel hostname resolved to healthy edge addresses from
  public resolvers, but some networks (including this PC's router) resolved stale addresses
  and timed out. A static mirror on GitHub Pages gives visitors a second, independent URL
  without changing the application architecture or adding cost. The local hosts-file
  workaround was temporary and has been removed; the hosts file matches its pre-change
  backup.

### Verification strategy for this task

- `tests/gift.spec.ts` and `tests/observatory.spec.ts` were updated for the new copy and
  markup while retaining identity, simulated-data, no-external-request, keyboard, 390px,
  reduced-motion, print and WebGL fallback assertions.
- `tests/pages-mirror.spec.ts` serves `out/` under `/alpha-centauri-engineering-lab/` like
  GitHub Pages and checks all routes, prefixed `_next` assets, `.nojekyll`, 404 handling
  and a real browser pass with zero failed or external requests. It expects `npm run
  build:pages` to have been run before the suite.
- Visual review covers 1440px, 390px, print media and reduced motion, with captures in
  `test-results/visual/`.

### Tradeoffs, risks and reassessment triggers

- **Two hosting targets:** Vercel and GitHub Pages remain live. Both serve the same tree;
  if Vercel's platform build ever diverges, the Pages mirror is the canonical static
  output. If maintaining two targets stops being useful, removing the Vercel project needs
  no code change.
- **Pages publish path risk:** while Actions is billing-locked, the mirror does not update
  on push; it updates only when `out/` is republished to `gh-pages`. Reassess as soon as
  Actions is available again (switch Pages source to GitHub Actions and retire manual
  publishing).
- **Subpath coupling:** the Pages export depends on `basePath` being applied to every
  internal link and asset. The smoke test guards this; custom domains or a root user-site
  deployment only need `PAGES_BASE_PATH` set to the new path (or `""` for root).
- **One-frame/SEO duplication:** the mirror is a static snapshot; no canonical URL
  rewriting is added beyond Next's metadata. GitHub Pages returns `404.html` with HTTP 404
  for unknown paths; Vercel keeps server-side 404 status.
- **CSS size:** the rewritten stylesheet is ~102 KB uncompressed (about 16–18 KB gzipped
  by the build's asset serving), reasonable for an image-free site with many static pages
  and self-hosted fonts; if it grows past ~150 KB, split page-specific sections into CSS
  modules. Reassess after the visual review if any helper rules remain unused.

## Hardware realism, Full build view and release guards (task `hardware-realism-full-build`)

### Reference pipeline and scene structure

- **Research inputs:** `docs/research/hardware-realism.md` credits twelve Wikimedia Commons
  reference plates stored in `docs/research/hardware-realism/` (960 px thumbnails, study
  only; never imported by the app or emitted into `out/`). Each observation maps to a
  procedural detail in the scene.
- **Shared primitives (`components/scene/atoms.tsx`):** `Selectable` centralises pointer
  hover/selection and stops clicks from falling through; `useLift`/`useGlow` drive exploded
  offsets and active/hover emphasis under reduced motion; `Instances` renders repeated
  `InstanceTransform` lists through one `InstancedMesh`; `Capacitor` is the common
  polymer-capacitor part.
- **Textures (`components/scene/pcb-textures.ts`):** canvas-drawn artwork for multi-layer
  solder mask, silkscreen, traces/vias, plus decals (`createIhsTexture`,
  `createRamBadgeTexture`, `createSsdLabelTexture`, `createChipBadgeTexture`,
  `createFanHubTexture`, `createQCodeTexture`, `createGpuBadgeTexture`,
  `createCoolerBadgeTexture`, `createPsuLabelTexture`, `createGlassTexture`,
  `createShadowTexture`, `createGpuStripTexture`, `createBraidedTexture`). All generated at
  runtime, no runtime fetches.
- **Board and parts:** `components/scene/board.tsx` (PCB, mounting holes/screws, LGA socket
  and retention, DIMM/PCIe slots and latches, M.2 sockets/standoffs, 24-pin/EPS/SATA/fan
  headers, chipset heatsink, VRM hardware, audio section, rear I/O cluster, silkscreen) and
  `components/scene/part-models.tsx` (six selectable models) are rebuilt on the primitives
  above.

### Full build view (`MachineView = "assembled" | "exploded" | "tower"`)

| Layer | Responsibility |
|---|---|
| `components/machine-section.tsx` | Segmented "Machine view" control (Assembled / Exploded / Full build); resets `focusId`/`focusNonce` on view change; caption adapts (`AC-01 showcase build` / `Full build`); stage aria-label and fallback chip labels updated; same inspector, tour, workload, reduced-motion and fallback contracts |
| `components/machine-scene.tsx` | `computeView` tower overview (`TOWER_VIEW_TARGET`/`TOWER_VIEW_OFFSET` with aspect fit) and `TOWER_FOCUS_VIEWS`; tower orbit bounds, fog, floor, shadow camera and `WorkloadLight` values; mounts rotated `BoardAssembly` at `TOWER_BOARD_ORIGIN` with `TOWER_BOARD_ROTATION` and hides `RoutePulse`; renders `TowerBuild` only in tower mode |
| `components/scene/tower-build.tsx` | Tower world geometry and selectable mapping: case frame, tray, glass, vertical GPU (selects nothing directly; riser from slot), tower cooler fins/fan (selects `cpu`), side/top/rear fans, PSU shroud and 24-pin/EPS/GPU braided cables (select `power`), point lights |
| `components/scene/case-fan.tsx` | Shared spinning fan: merged rotor/frame geometry cached by radius/depth, hub decal, optional LED torus; speed from reduced motion / running |

- **Coordinates:** board-local `(x, y, z)` maps to tower world `(X + x, Y − z, Z + y)` with
  `TOWER_BOARD_ORIGIN = [-1.0, 17.6, -1.85]`. Component focus targets and cable endpoints
  in `tower-build.tsx` are derived from that mapping.
- **Failure/reduced-motion:** the 2D schematic fallback ignores tower geometry and keeps
  all six hotspots; Full build toggling is harmless there. With reduced motion camera
  flights jump, fan rotation is zero and pulse/dimming transitions snap.
- **Performance:** `TowerBuild` is only mounted in tower mode; repeated geometry uses
  instancing or merged geometry; two extra point lights exist only inside `TowerBuild`;
  three.js stays in the dynamically imported `MachineScene` chunk.

### Guards and delivery

- `scripts/check-copy.mjs` (`npm run check:copy`) fails if U+2013/U+2014 appears in `app/`,
  `components/` or `lib/`.
- `scripts/check-docs.mjs` (`npm run check:docs`) fails on unfilled `docs/operations.md`
  template lines, unresolved TODO/TBD/FIXME there, handoff text that says "not deployed"
  or omits locally-verified/public-mirror state, or any `.edid/repairs/*.json` /
  `.edid/state.json` repair packet still marked open.
- `package.json` wires `check:copy` and `check:docs` into `verify`; the task contract runs
  both audits alongside lint, typecheck, production build, Pages export and browser
  journeys.
- **Deployment:** unchanged topology (GitHub Pages `gh-pages` legacy source while Actions
  is billing-locked, plus the Vercel project); `docs/operations.md` records the concrete
  steps and rollback.

## Orbital Workshop and persistent journey stage (task `orbital-workshop-redesign`)

### Composition and state ownership

- **`app/page.tsx` (server)** now wraps the homepage in `WorkshopExperience` and passes
  the post-journey children (`SignalInterstitial`, the console section, `NoteSection`,
  `CalibrationPointer`) as `children`, keeping them server-rendered.
- **`components/workshop-experience.tsx` (client orchestrator)** owns all workbench state
  (`activePart`, `view`, `running`, workload values, `sceneFailed`, tour state, inspector
  focus), the scroll journey rAF loop, the sticky stage and the bottom dock. It renders
  `Hero`, `MachineSection` (controlled), the children and `ChapterRail`.
- **`components/hero.tsx`** keeps the hero copy, meta and actions, adds the transparent
  `.hero-tease-frame` in-flow anchor with corner brackets and markers, the orbital
  telemetry card, and `.hero-tease-fallback` for WebGL failure. It no longer mounts its own
  canvas; the old `hero-tease.tsx` / `hero-tease-scene.tsx` were deleted.
- **`components/machine-section.tsx`** becomes a controlled workbench: stage status and
  topbar tag, transparent stage slot overlaid by plate caption and hint, chips, tour bar,
  inspector and workload cards as glass panels, plus `FallbackSchematic` when WebGL fails.
  View controls moved out of this section into the dock.
- **`components/chapter-rail.tsx`** is the fixed bottom dock: progress rail, seven
  chapter links (hash links plus `Link` to `/atlas`), segmented `Machine view` group with
  `aria-pressed`, and Reset view.
- **`lib/board-motion.ts`** is the framework-free shared motion store: `scrollTurn`
  (0 to 1), `introDegrees` and `introState` (`idle` / `running` / `done` / `skipped`).
  Total clockwise yaw is `introDegrees + scrollTurn * 360`; the scene negates it on the
  group's Y axis. Intro duration is 1200 ms; `withIntroProgress` advances the intro by
  elapsed time or scroll progress, whichever is further, and `setScrollTurn(1)` finishes
  any still-running intro in the same update so docking never snaps. `startIntro` is
  claimed once; reduced motion, deep links and fallback call `skipIntro`.
- **`components/machine-scene.tsx`** keeps the single R3F `<Canvas>` (dynamic import in
  `workshop-experience.tsx`) with `frameloop="demand"`, `dpr={[1, 1.35]}` and
  `stencil: false`; shadow maps are disabled and every idle loop (fan, chipset, route
  pulses, dust, workload light) is gated to an active state and calls `invalidate()` only
  until it settles. `BoardYaw` subscribes to the motion store and rotates the board group;
  OrbitControls has no auto-rotate. A `preview` prop keeps the exploded lift and overview
  framing until docked, and `glow`/`lift` helpers are gated. Wheel capture on the scene
  shell stops OrbitControls zoom for plain wheel while letting the page scroll and
  Ctrl+wheel zoom.

### Scroll journey mechanics

- DOM order: `.journey` > `.journey-stage` (sticky, `top: 0`, `height: 100svh`,
  `margin-bottom: -100svh`, `overflow: hidden`, `z-index: 0`) + `.journey-flow` (relative,
  `z-index: 1`, `pointer-events: none` with interactive children re-enabled) containing the
  hero and machine sections. Following sections sit at `z-index: 2`, so the sticky stage
  ends before the Signal interstitial.
- The single `MachineScene` lives in `.stage-canvas` inside the sticky stage. Its logical
  size is the dock slot size in CSS pixels. Layout (viewport, anchor, slot, journey top,
  slot document top via the offsetParent chain so reveal transforms cannot contaminate the
  dock target) is cached and refreshed on mount, resize, orientation change, load,
  `transitionend`/`animationend`, `ResizeObserver`, `document.fonts.ready` and settle timers
  (120/600/1400 ms); the per-rAF path reads only `scrollY`, never
  `getBoundingClientRect`. Each frame computes raw progress
  `clamp((0.92*vh - slotTop) / ((0.92 - 0.45)*vh), 0, 1)`, smoothsteps it, writes
  `--journey` to `.journey` and `.chapter-rail`, applies
  `translate3d(x,y,0) scale(s)` to `.stage-canvas` (hero anchor cover scale `* 1.06` to
  slot scale 1) and sets the scroll turn to `clamp01(scrollY / max(1, slotTop - 0.45*vh))`
  so the clockwise scroll yaw reaches 360 degrees exactly at the docking scroll position.
  React state only flips `docked` at the threshold; the canvas base size is stored in a ref.
  `boardMotion` writes `data-yaw`, `data-yaw-mod`, `data-scroll-yaw` and
  `data-intro-state` on `.journey` for tests without React renders.
- CSS uses `--journey` for the dock progress fill, atmosphere parallax/glow, hero copy
  fade and `data-docked` / `data-fallback` styling (hero feather mask, docked radius 22px,
  pointer events enabled only when docked). Performance-cost CSS keeps
  `backdrop-filter` only on `.chapter-rail`; other glass surfaces use layered translucent
  gradients, orbital ring spin animations are removed, and the journey glow uses layered
  radial gradients instead of a blur filter.
- Reduced motion snaps progress to 0 or 1 at the 0.55 viewport threshold without easing,
  skips the intro spin (`introState="skipped"`), and snaps yaw between 0 (hero) and 360
  (docked, upright). On WebGL failure `.stage-canvas` is not mounted; hero fallback and
  workbench schematic remain, with intro state skipped.

### Styling and type system

- **Fonts:** `app/layout.tsx` loads Fraunces Variable (normal + italic, full axes), Geist
  Variable and Geist Mono Variable from `app/fonts/` via `next/font/local`; root CSS
  variables `--font-fraunces`, `--font-geist`, `--font-geist-mono` map to `--font-display`,
  `--font-sans`, `--font-mono`. Licenses live in `app/fonts/licenses/`.
- **Stylesheet:** `app/globals.css` keeps the earlier paper theme as the base token source
  and appends a delimited Orbital Workshop override layer (from ~line 6074) that remaps
  root tokens and restyles every surface, plus responsive and reduced-motion rules and a
  `@media print` reassertion that restores light tokens, hides stage/atmosphere/dock and
  keeps `.letter`/`.certificate` warm paper.
- **Atmosphere** is pure CSS (radial studio glows, masked grid, star dust, three rotating
  orbital rings and satellites, journey glow), marked `aria-hidden`; no images or extra
  WebGL.

### Verification and tradeoffs

- `tests/observatory.spec.ts` adds "the Orbital Workshop theme carries the persistent
  board from hero to docked workbench" (theme tokens, fonts, dock blur/gradient, hero
  anchor centring, telemetry card, mid-scroll interpolation, docked geometry alignment,
  deep-link docked state, return to hero, single canvas) and "the board plays one intro
  spin and a continuous clockwise scroll turn that docks upright" (intro state/yaw
  timeline, zero WebGL draws at idle after settle, scroll-yaw linearity from 0 to 360 at
  the dock, total yaw upright at 720 / mod 0, monotonic turn, docking continuity, reverse
  scroll) and reworks rail assertions for the fixed bottom dock. Existing hero/tour,
  workbench, fallback, wheel, reduced-motion, mobile and subpage journeys remain in
  `tests/gift.spec.ts`, `tests/observatory.spec.ts` and `tests/pages-mirror.spec.ts`.
- **Tradeoffs:** a single committed visual language removes the paper theme outside
  meaning-bearing surfaces instead of adding a toggle; the appended override layer avoids a
  risky full rewrite of ~6,000 lines of working component CSS while keeping the theme
  isolated and easy to remove; one sticky canvas simplifies persistence but relies on
  transform measurement and rAF updates rather than layout; print must explicitly
  re-assert light tokens. Reassess if the stylesheet grows too large or physical-GPU
  scroll performance is poor.
