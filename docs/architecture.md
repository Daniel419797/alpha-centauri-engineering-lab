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
| Performance | three.js/R3F code-split behind `dynamic(..., { ssr: false })`; DPR capped `[1, 1.75]`; procedural textures/geometry; no network fetches after static assets | Build output, Playwright network/console assertions |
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
  initial document; single directional shadow map (1024); shared geometry where practical;
  `dpr={[1, 1.75]}`; camera flights use damped interpolation in `useFrame`.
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
