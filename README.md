# ALPHA CENTAURI // Engineering Division

A personal Christmas gift for **Jeffrey Agadia — the Schema Overlord**, built by Daniel.

It is an Orbital Workshop: a midnight-navy mission-control homepage where one live 3D
concept board starts in the hero, descends with scroll and docks into the workbench, with
a guided six-stop tour, a five-chapter Signal Room, a six-plate Specimen Atlas, the
Overlord's Calibration (which issues a printable certificate), an honest making-of
Logbook, a working operator console, a sealed note that opens into a letter, and one
hidden star.

> The 3D machine, the signal journey, the workload meters and the calibration dials are
> **illustrative simulations — no hardware is measured or monitored**, and nothing leaves
> your browser. Progress is stored locally in `localStorage`.

## Live addresses

| Host | URL | Notes |
|---|---|---|
| GitHub Pages (permanent mirror) | `https://daniel419797.github.io/alpha-centauri-engineering-lab/` | Static export published from the `gh-pages` branch; no Vercel dependency. |
| Vercel | `https://alpha-centauri-engineering-lab-rge6.vercel.app/` | Kept live as a second address while the platform build remains healthy. |

## Routes

| Route | What it is |
|---|---|
| `/` | Homepage: hero with the persistent 3D board and telemetry card, scroll-docked guided workbench, Signal interlude, operator console, sealed note ceremony, Calibration pointer and footer colophon. |
| `/signal` | **Signal Room** — a five-chapter simulated journey (Arrival → Fetch → Route → Persist → Reply) with play/pause, step, scrub timeline, live captions, local progress and a WebGL fallback schematic. |
| `/atlas` and `/atlas/[part]` | **Specimen Atlas** — six plates (`cpu`, `memory`, `storage`, `fabric`, `io`, `power`) with deep links, `←` / `→` navigation, a printed field card, plate strip, print styles and a real 404 for unknown plates. |
| `/overlord` | **The Overlord's Calibration** — tune the clock to 72 ± 2 MHz, balance the fabric to 50 ± 3, press and hold the wax seal, and unlock the printable Certificate of Schematic Excellence (`AC-2026-1225`). |
| `/logbook` | **The Logbook** — an honest making-of record of the build with links back into the experiences. |
| `/proxima` | **Hidden epilogue** — reachable from the footer link or the console; a small illustrative star chart, factual note and an imaginary ping. |
| `/atlas/<unknown>` or any unknown path | Custom 404 page with routes back to the start and the Atlas. |

## What's inside

| Section | What you can do |
|---|---|
| **Hero** | The gift copy ("For the mind that takes things apart."), the exploded 3D concept board playing one load-in spin to upright before resting still, with corner brackets, part markers, caption and an orbital telemetry card, plus shortcuts to the workbench and to Daniel's note. Scrolling carries the same board down into the workbench slot while turning one continuous clockwise 360-degree yaw that ends upright as it docks; scrolling back reverses the turn. "Open the workbench" scrolls straight to it docked and upright. |
| **The Machine (3D workbench)** | A detailed, reference-informed procedural motherboard rendered with Three.js / React Three Fiber: **CPU**, **system memory**, **NVMe storage**, **system interconnect** (chipset), **rear I/O**, and **power delivery** (VRM), with a detailed LGA socket, latched DIMM/PCIe slots, M.2 sockets, headers, VRM hardware, rear I/O ports and silkscreen. Drag to orbit, pinch or Ctrl + wheel to zoom (a plain wheel still scrolls the page). Pick a component from the 3D model, the chips, or the keyboard. **Walk me through it** runs a guided six-stop tour that dims the other parts. Switch between **Assembled**, **Exploded** and **Full build** (the same selectable board mounted inside a showcase mid-tower with tempered glass, vertical triple-fan GPU, tower CPU cooler, six case fans, PSU shroud and braided cables), **Reset view**, and **Run workload** to drive pulses, fans, status and simulated meters for a few seconds before it settles back to idle. |
| **Signal interlude** | A solid cobalt band between the workbench and the console carrying the pull quote and six plain links into the Atlas plates, plus a hand-off to the Signal Room. |
| **The Console** | A local terminal with commands: `help`, `whoami`, `system.scan`, `hardware.inspect [part]`, `schema.status`, `christmas.message`, `note`, `ls`, `clear`, `cat note.txt`, plus route commands `signal`, `atlas`, `overlord`, `logbook` and `proxima`. Hardware cards link to Atlas plates. Tab completes and cycles commands, `↑` recalls history, and after calibration the badge reads `Calibrated · AC-2026-1225` and `overlord` prints the certificate summary. Nothing is sent anywhere. |
| **The Note** | A wax-sealed envelope with a full ceremony: the seal cracks, the flap opens, the paper unfolds into Daniel's original letter, and **Seal it again** restores the envelope. Close with the button, Escape, or the backdrop; focus is trapped inside and returned when it closes. A quiet Calibration pointer follows the note. |
| **Navigation & footer** | The compact glass top bar covers The Machine, Signal Room, Specimen Atlas, Console and The Note (with a mobile menu for small screens). A fixed glass bottom dock carries the scroll progress rail, chapters 01 Gift through 07 Calibration (04 Atlas links to `/atlas`) and the Assembled / Exploded / Full build views plus Reset view. The footer colophon carries the chapter links, Calibration, Logbook, serial `AC-2026-1225`, a link whose label is "Proxima — a nearer star (hidden page)", and an optional ambient sound toggle that is **off by default**. |

Every interactive control outside the 3D canvas is ordinary semantic HTML: the component
chips, inspector, workload meters, console, atlas plates, calibration dials and letter
dialog work by keyboard and with screen readers. Status changes are announced through
polite live regions. Print styles isolate the Atlas plate and the Calibration certificate.

## Design and engineering notes

- **Direction:** "Orbital Workshop" — a midnight-navy mission-control room: ink `#050810`,
  deep navy `#081222`, frosted glass panels `rgba(9, 17, 31, 0.68)`, ivory type `#f5f0e4`,
  muted steel `#9caabd`, signal amber `#ffb35f` / `#ffd49c`, ice blue `#8dccff` and
  electric blue `#5b95ff`, with CSS star dust, masked grid, orbital rings and soft glows.
  Fraunces Variable (roman + italic) for display, Geist Variable for UI/body and Geist Mono
  Variable for telemetry and micro labels, all self-hosted with OFL licenses. One committed
  language replaces the earlier paper look; Daniel's opened letter, the certificate and the
  Atlas/certificate print sheets keep scoped warm-paper/ink tokens. All copy and identity
  strings stay as approved, and Daniel's letter is unchanged. Proposal, storyboard and
  creative dossier: `docs/proposals/orbital-workshop.md`.
- **One persistent stage:** `components/workshop-experience.tsx` owns the workbench state
  and a sticky full-viewport `.journey-stage` holding the single dynamic `MachineScene`.
  `lib/board-motion.ts` drives the shared yaw signal: the hero shows the board exploded
  with one 1.2 s load-in spin that ends upright (`data-intro-state` `running` to `done`)
  and no idle spin. A rAF scroll loop reads only `scrollY` against cached layout (anchor,
  slot and viewport measured on mount, resize, `ResizeObserver`, layout transition and font
  load), writes `--journey` and a `translate3d/scale` transform on `.stage-canvas`, adds a
  continuous clockwise scroll-driven 0 to 360-degree yaw (`data-scroll-yaw`), and flips
  `data-docked` when it lands exactly over `.workbench-stage` upright
  (`data-yaw="720.00"`, `data-yaw-mod="0.00"`). Scrolling back reverses the same turn.
  With `prefers-reduced-motion` the intro spin and animated turn are disabled and the dock
  snaps between resting states; WebGL failure keeps the static hero fallback and schematic
  workbench. There is never a second WebGL scene on the homepage.
- **Demand-rendered performance:** the Canvas uses `frameloop="demand"`, DPR `[1, 1.35]`,
  no shadow maps and no OrbitControls auto-rotate; idle fan, chipset, route-pulse, dust and
  light loops are gated and invalidate only until settled, so an idle hero draws zero WebGL
  frames. Backdrop blur is kept only on the chapter rail, glass panels use layered
  translucent backgrounds, orbital rings are static, and the journey glow is layered
  radial gradients rather than a blur filter.
- **Real 3D, no downloaded assets:** all geometry, canvas textures, labels and the studio
  lighting environment are generated in code. There are no GLB models, HDRIs, image CDNs or
  runtime font requests. Fonts live in `app/fonts` and load via `next/font/local`. Twelve
  openly licensed hardware reference photos and a credited dossier live under
  `docs/research/` as internal study material only; they are never imported or served by the
  app. Repeated scene detail (pins, fins, capacitors, connectors) uses instancing, and the
  Full build tower geometry only mounts while that view is active.
- **Performance and code splitting:** the 3D scenes (the persistent homepage stage and the
  Signal Room) are dynamically imported on the client with `ssr: false`; subpages are their
  own statically rendered routes with small first-load JS (roughly 109–116 kB; homepage
  129 kB and shared 103 kB in the Orbital build). Scroll progress updates CSS variables and
  transforms without
  React re-renders. The persistent homepage canvas renders on demand with a bounded DPR of
  1.35 and zero idle WebGL draws.
- **Fallback:** if WebGL is unavailable, or the context is lost later, the workbench swaps to
  a fully interactive 2D board schematic with the same six hotspots, inspector, views and
  simulated workload, and the Signal Room shows a labelled 2D signal schematic with the same
  chapters and timeline.
- **Local progress, no backend:** `lib/progress.ts` guards reads/writes to versioned
  `localStorage` keys under `alpha-centauri:v2:` (`signal`, `calibration`, `note`,
  `proxima`) and dispatches a `PROGRESS_EVENT` so the console badge can react. Corrupt or
  unavailable storage is ignored safely. Nothing is sent to a server.
- **Shared content and navigation:** typed modules (`lib/signal-data.ts`,
  `lib/atlas-data.ts`, `lib/calibration.ts`, `lib/logbook-data.ts`,
  `components/hardware-data.ts`) feed both the pages and tests, so copy and thresholds have
  one source of truth. `components/subpage-shell.tsx` wraps subpages with the shared
  header/footer; `ChapterNext` links the chapters together; `ChapterRail` is the fixed
  glass bottom dock carrying the journey progress rail, chapter list and machine-view
  controls.
- **Accessibility:** skip link, semantic landmarks and heading order, visible focus rings,
  `aria-pressed` view/part toggles, labelled `role="meter"` workload meters, accessible
  range inputs with `aria-valuetext`, a modal dialog with focus trap and restore, visible
  reduced-motion alternatives (the Signal Room steps chapter-by-chapter and the wax seal
  works with one click instead of a hold), print styles, and no horizontal overflow down to
  390px.
- **Security:** React text rendering only (no `dangerouslySetInnerHTML`), external links
  use `rel="noreferrer"`, no secrets, no analytics, no telemetry and no runtime network
  requests. The optional ambient hum is generated locally with the Web Audio API and starts
  only after an explicit click.
- **Design review artifacts:** concept boards and research notes live under `docs/concepts/`
  as local HTML/CSS (and PNG captures where rendered with system Chrome); no AI image
  generation or external assets are used for the product.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript (strict) · Three.js 0.188 ·
`@react-three/fiber` 9 · `@react-three/drei` 10 · hand-written CSS in `app/globals.css` ·
Playwright + ESLint 9.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Verify

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm run check:copy  # fails if U+2013/U+2014 appears in app/, components/ or lib/
npm run check:docs  # checks operations/handoff records and repair packets
npm run build       # production build
npm run test:e2e    # Playwright journeys against `next start`
npm run verify      # lint + typecheck + copy/docs audits + build + E2E
```

`test:e2e` starts the production server on port 3100 if one is not already running and
drives the installed Google Chrome (`channel: "chrome"`). Three specs cover the site:

- `tests/gift.spec.ts` (10 journeys) — hero, WebGL canvas and camera/selection flow,
  Full build tower toggle/focus/reset/shroud click/workload, simulated workload lifecycle,
  console, note dialog keyboard behaviour, mouse-wheel scrolling over the stage, 390px
  mobile pass (including Full build and upright docked yaw), reduced motion (intro skipped,
  yaw snap 0 to 360 upright, including Full build) and WebGL fallback (intro skipped).
- `tests/observatory.spec.ts` (12 journeys) — Orbital Workshop theme tokens, fonts, dock,
  telemetry card and scroll-docked persistent stage (including deep link and return to
  hero); single load-in intro spin and zero idle WebGL draws; continuous clockwise
  scroll-driven 360-degree turn finishing upright at the dock, docking continuity and
  reverse scroll; Signal Room play/scrub/step/completion/restore and WebGL fallback; Atlas
  deep links, arrow keys, print media and 404; the full Calibration ritual, press-and-hold
  seal, certificate print/persistence/reset; Logbook, hidden Proxima and footer/ambient
  links; hero handoff and six-stop guided tour; dock layout and active chapter; console
  commands, cards, Tab cycling, history and calibrated summary; note re-seal ceremony;
  reduced-motion variants; 390px subpage layout and mobile menu.
- `tests/pages-mirror.spec.ts` (1 journey) — serves the exported `out/` folder under
  `/alpha-centauri-engineering-lab/` like GitHub Pages and checks every route, prefixed
  `_next` assets, `.nojekyll`, 404 handling and that the browser loads the export cleanly
  with no failed assets or external requests.

Visual review captures are written to `test-results/visual/`.

If you already have `npm run dev` running in this folder, point verification at a separate
build folder so the production build does not overwrite the dev server's `.next` directory:

```powershell
$env:NEXT_DIST_DIR = ".next-verify"
npm run verify
```

## GitHub Pages mirror

```powershell
npm run build:pages   # static export into out/ with /alpha-centauri-engineering-lab/ prefix + .nojekyll
```

`scripts/build-pages.mjs` sets `GITHUB_PAGES=true` and runs `next build`. When
`GITHUB_PAGES=true`, `next.config.ts` enables `output: "export"`, `trailingSlash: true`,
`images.unoptimized`, and `basePath` `/alpha-centauri-engineering-lab` (override with
`PAGES_BASE_PATH`).

The live mirror is currently served by GitHub Pages from the generated **`gh-pages`**
branch (**Deploy from a branch**, `gh-pages` / `/`), because GitHub Actions jobs are
blocked by an account billing lock (ADR-12). `.github/workflows/deploy-pages.yml` is kept
as the intended automated path: once Actions is available, set the Pages source to
**GitHub Actions** and pushes to `main` will deploy `out/` automatically. Until then, keep
the source on the `gh-pages` branch: a source set to `main` renders `README.md` with Jekyll
instead of the exported site, and **GitHub Actions** while billing-locked publishes nothing.

Publishing a site update is a build plus a branch publish:

```powershell
npm run build:pages
# Publish out/ as a fresh orphan commit on the generated gh-pages branch, e.g. from a temporary worktree:
#   $tmp = Join-Path $env:TEMP "ac-lab-gh-pages"
#   git worktree add --detach $tmp HEAD; Push-Location $tmp
#   git checkout --orphan gh-pages-publish; git rm -rf . --quiet
#   Copy-Item <repo>\out\* . -Recurse -Force; Copy-Item <repo>\out\.nojekyll . -Force
#   git add -A -f; git commit -m "deploy: publish static GitHub Pages mirror"
#   git push --force origin HEAD:refs/heads/gh-pages
#   Pop-Location; git worktree remove --force $tmp
```

`gh-pages` is generated output — do not edit it by hand.

Unknown paths on GitHub Pages render `404.html` with a 404 response from the Pages host (no
custom server-side status logic).

## Project layout

```text
app/
  layout.tsx, page.tsx, not-found.tsx, globals.css, icon.svg, fonts/
  signal/page.tsx        Signal Room
  atlas/page.tsx         Atlas default plate (cpu)
  atlas/[part]/page.tsx  statically generated plates + 404 for unknown parts
  overlord/page.tsx      The Overlord's Calibration + certificate
  logbook/page.tsx       The Logbook
  proxima/page.tsx       hidden epilogue
components/
  workshop-experience.tsx  workbench state, cached scroll journey stage, bottom dock orchestration
  hero.tsx               gift copy, transparent stage anchor, telemetry card, fallback
  machine-section.tsx    workbench UI, tour, inspector, workload, 2D fallback
  machine-scene.tsx      single demand-rendered Canvas, board yaw, preview/tower rigs, lighting
  chapter-rail.tsx       fixed glass bottom dock: progress, chapters, view controls, reset
  scene/                 procedural models (board, CPU, RAM, SSD, chipset, I/O, VRM),
                         tower-build.tsx (showcase case, GPU, cooler, shroud, cables),
                         case-fan.tsx (merged spinning fan), canvas textures and shared helpers
  signal-room.tsx, signal-scene.tsx, signal-interstitial.tsx   Signal journey + home interlude
  atlas-view.tsx, atlas-art.tsx      plates, keyboard navigation, procedural SVG art
  calibration-view.tsx, calibration-pointer.tsx   ritual, certificate, post-note pointer
  logbook-view.tsx       making-of record
  proxima-view.tsx       hidden star chart, ping and return links
  command-console.tsx    local terminal with completion, history and cards
  note-section.tsx       envelope ceremony + accessible letter dialog
  site-header.tsx, site-footer.tsx, ambient-sound.tsx, subpage-shell.tsx,
  chapter-next.tsx, reveal.tsx
  hardware-data.ts       the six components, copy, hotspot geometry, tour text, constants
lib/
  board-motion.ts        shared intro-spin + scroll-driven yaw store
  gift-events.ts         tiny pub/sub for note opening + hero/workbench handoff
  progress.ts            guarded versioned localStorage helpers + PROGRESS_EVENT
  signal-data.ts, atlas-data.ts, calibration.ts, logbook-data.ts   typed content
scripts/
  build-pages.mjs        static export into out/ + .nojekyll
  check-copy.mjs         live-copy punctuation guard (no em/en dashes)
  check-docs.mjs         release-record and repair-packet audit
.github/workflows/
  deploy-pages.yml       GitHub Pages build/deploy workflow
docs/                    EDID brief, requirements, architecture, plan, decisions, verification,
                         operations, handoff, proposals/orbital-workshop.* (reference mockup,
                         storyboard and dossier), concepts/ (local research boards),
                         research/ (design research + credited hardware reference dossier)
tests/
  gift.spec.ts           original Playwright journeys
  observatory.spec.ts    expansion Playwright journeys
  pages-mirror.spec.ts   GitHub Pages static-export smoke journey
```

## Dependency audit

`npm audit` reports **0 vulnerabilities**. Next 15.5.31 pins `postcss` 8.4.31, which has
published advisories; `package.json` carries an `overrides` entry that lifts `postcss` to
8.5.35 (API-compatible 8.x) across the tree instead of forcing a breaking Next 16 upgrade.
Revisit the override when upgrading Next.
