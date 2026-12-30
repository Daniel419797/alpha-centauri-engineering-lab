# ALPHA CENTAURI // Engineering Division

A personal Christmas gift for **Jeffrey Agadia — the Schema Overlord**, built by Daniel.

It is a warm, dark engineering observatory that grew from one page into a small place to
explore: an editorial homepage with a live 3D tease and a real-time concept motherboard,
a five-chapter Signal Room, a six-plate Specimen Atlas, the Overlord's Calibration (which
issues a printable certificate), an honest making-of Logbook, a working operator console,
a sealed note that opens into a letter, and one hidden star.

> The 3D machine, the signal journey, the workload meters and the calibration dials are
> **illustrative simulations — no hardware is measured or monitored**, and nothing leaves
> your browser. Progress is stored locally in `localStorage`.

## Routes

| Route | What it is |
|---|---|
| `/` | Homepage: hero with live 3D tease, guided workbench, Signal interstitial, operator console, note ceremony, Calibration pointer and footer colophon. |
| `/signal` | **Signal Room** — a five-chapter simulated journey (Arrival → Fetch → Route → Persist → Reply) with play/pause, step, scrub timeline, live captions, local progress and a WebGL fallback schematic. |
| `/atlas` and `/atlas/[part]` | **Specimen Atlas** — six specimen plates (`cpu`, `memory`, `storage`, `fabric`, `io`, `power`) with deep links, `←` / `→` navigation, parchment lab card, filmstrip, print styles and a real 404 for unknown plates. |
| `/overlord` | **The Overlord's Calibration** — tune the clock to 72 ± 2 MHz, balance the fabric to 50 ± 3, press and hold the wax seal, and unlock the printable Certificate of Schematic Excellence (`AC-2026-1225`). |
| `/logbook` | **The Logbook** — an honest making-of scrapbook of the build with links back into the experiences. |
| `/proxima` | **Hidden epilogue** — reachable from the footer star map or the console; a small star chart, factual note and an imaginary ping. |
| `/atlas/<unknown>` or any unknown path | Custom 404 page with a route back to the observatory. |

## What's inside

| Section | What you can do |
|---|---|
| **Hero** | The gift copy, a live 3D tease of the motherboard, and shortcuts to the machine and to Daniel's note. "Explore the machine" plays a brief cinematic handoff into the workbench. |
| **The Machine (3D workbench)** | A studio-lit, procedurally modelled motherboard rendered with Three.js / React Three Fiber: **CPU**, **system memory**, **NVMe storage**, **system interconnect** (chipset), **rear I/O**, and **power delivery** (VRM). Drag to orbit, pinch or Ctrl + wheel to zoom (a plain wheel still scrolls the page). Pick a component from the 3D model, the chips, or the keyboard. **Walk me through it** runs a guided six-stop tour that dims the other parts; engraved/brass gauges, drafting corners and a plate caption keep the board feeling like a drawing. Switch between **Assembled** and **Exploded**, **Reset view**, and **Run workload** to drive pulses, the chipset fan, status and meters for a few seconds before it settles back to idle. |
| **Signal interstitial** | A midnight star-chart pause between the workbench and the console with an oversized pull quote, a plate strip linked to the Atlas, and a hand-off to the Signal Room. |
| **The Console** | A local terminal with commands: `help`, `whoami`, `system.scan`, `hardware.inspect [part]`, `schema.status`, `christmas.message`, `note`, `ls`, `clear`, `cat note.txt`, plus the new route commands `signal`, `atlas`, `overlord`, `logbook` and `proxima`. Rich hardware cards link to Atlas plates. Tab completes and cycles commands, `↑` recalls history, output types on, and after calibration the badge reads `CALIBRATED · AC-2026-1225` and `overlord` prints the certificate summary. Nothing is sent anywhere. |
| **The Note** | A wax-sealed envelope with a full ceremony: the seal cracks, the flap opens, the paper unfolds into Daniel's original letter, and **Seal it again** restores the envelope. Close with the button, Escape, or the backdrop; focus is trapped inside and returned when it closes. A quiet Calibration pointer follows the note. |
| **Navigation & footer** | Header navigation covers The Machine, Signal Room, Specimen Atlas, Console and The Note (with a mobile menu for small screens). The footer colophon carries the chapter links, Calibration, Logbook, serial `AC-2026-1225`, a star map whose Proxima star leads to the hidden page, and an optional ambient sound toggle that is **off by default**. |

Every interactive control outside the 3D canvas is ordinary semantic HTML: the component
chips, inspector, workload meters, console, atlas plates, calibration dials and letter
dialog work by keyboard and with screen readers. Status changes are announced through
polite live regions. Print styles isolate the Atlas plate and the Calibration certificate.

## Design and engineering notes

- **Direction:** "studio-real, warm engineering observatory" — ink `#0a0c0b`, bone
  `#f1ece1`, copper `#e59b5e`, signal-lime `#c9e36b`, one parchment console section,
  Instrument Serif display type, Manrope body, JetBrains Mono labels, and a light film-grain
  overlay.
- **Real 3D, no downloaded assets:** all geometry, canvas textures, labels and the studio
  lighting environment are generated in code. There are no GLB models, HDRIs, image CDNs or
  runtime font requests. Fonts live in `app/fonts` and load via `next/font/local`.
- **Performance and code splitting:** the 3D scenes (homepage hero tease, workbench, Signal
  Room) are dynamically imported on the client with `ssr: false`; the new pages are their
  own statically rendered routes with small first-load JS (109–117 kB in the verified
  build, `/` at 128 kB). Device pixel ratio is capped at 1.75.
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
  one source of truth. `components/subpage-shell.tsx` wraps new routes with the shared
  header/footer; `ChapterNext` links the chapters together; `ChapterRail` tracks the
  homepage chapters and stays compact at laptop widths.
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
- **Design review artifacts:** the approved concept boards live under `docs/concepts/` as
  local HTML/CSS rendered to PNG with system Chrome; no AI image generation or external
  assets were used.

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
npm run build       # production build
npm run test:e2e    # Playwright journeys against `next start`
npm run verify      # lint + typecheck + build + E2E
```

`test:e2e` starts the production server on port 3100 if one is not already running and
drives the installed Google Chrome (`channel: "chrome"`). Two specs cover the site:

- `tests/gift.spec.ts` (9 journeys) — original hero, WebGL canvas and camera/selection
  flow, simulated workload lifecycle, console, note dialog keyboard behaviour, mouse-wheel
  scrolling over the stage, 390px mobile pass, reduced motion and WebGL fallback.
- `tests/observatory.spec.ts` (10 journeys) — Signal Room play/scrub/step/completion/restore
  and WebGL fallback; Atlas deep links, arrow keys, print media and 404; the full Calibration
  ritual, press-and-hold seal, certificate print/persistence/reset; Logbook, hidden Proxima
  and footer star/ambient links; hero handoff and six-stop guided tour; chapter rail
  non-overlap; console commands, cards, Tab cycling, history and calibrated summary; note
  re-seal ceremony; reduced-motion variants; 390px layout and mobile menu.

Visual review captures are written to `test-results/visual/`.

If you already have `npm run dev` running in this folder, point verification at a separate
build folder so the production build does not overwrite the dev server's `.next` directory:

```powershell
$env:NEXT_DIST_DIR = ".next-verify"
npm run verify
```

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
  hero.tsx, hero-tease.tsx, hero-tease-scene.tsx   gift copy + live 3D tease
  machine-section.tsx    workbench UI, tour, inspector, workload, 2D fallback
  machine-scene.tsx      client-only R3F Canvas, camera rig, lighting, route pulses
  scene/                 procedural models (board, CPU, RAM, SSD, chipset, I/O, VRM),
                         canvas textures and interaction helpers
  signal-room.tsx, signal-scene.tsx, signal-interstitial.tsx   Signal journey + home pause
  atlas-view.tsx, atlas-art.tsx      plates, keyboard navigation, procedural SVG art
  calibration-view.tsx, calibration-pointer.tsx   ritual, certificate, post-note pointer
  logbook-view.tsx       making-of scrapbook
  proxima-view.tsx       hidden sky, ping and return links
  command-console.tsx    local terminal with completion, history and cards
  note-section.tsx       envelope ceremony + accessible letter dialog
  site-header.tsx, site-footer.tsx, ambient-sound.tsx, subpage-shell.tsx,
  chapter-rail.tsx, chapter-next.tsx, reveal.tsx
  hardware-data.ts       the six components, copy, hotspot geometry, tour text, constants
lib/
  gift-events.ts         tiny pub/sub for note opening + hero/hero handoff
  progress.ts            guarded versioned localStorage helpers + PROGRESS_EVENT
  signal-data.ts, atlas-data.ts, calibration.ts, logbook-data.ts   typed content
docs/                    EDID brief, requirements, architecture, plan, decisions, verification,
                         concepts/ (approved local HTML/CSS boards)
tests/
  gift.spec.ts           original Playwright journeys
  observatory.spec.ts    expansion Playwright journeys
```

## Dependency audit

`npm audit` reports **0 vulnerabilities**. Next 15.5.31 pins `postcss` 8.4.31, which has
published advisories; `package.json` carries an `overrides` entry that lifts `postcss` to
8.5.35 (API-compatible 8.x) across the tree instead of forcing a breaking Next 16 upgrade.
Revisit the override when upgrading Next.
