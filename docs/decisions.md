
## ADR-2 - Redesign as a studio-real 3D observatory gift

**Status.** Accepted

**Context.** The owner asked for a creative redesign with real 3D computer components so
the site feels like the best possible gift. The 2D SVG hardware lab and dashboard layout
do not deliver that experience.

**Decision.** Replace the visual system with a warm, dark "engineering observatory":
editorial serif display type, copper and signal-lime accents, a narrative hero, a
client-only React Three Fiber workbench rendering a procedural studio-lit motherboard
(CPU, RAM, NVMe SSD, chipset, rear I/O, VRM) with orbit/zoom, camera focus per part,
assembled/exploded toggle, and a 3D workload animation. Keep all machine inspection,
workload meters, console, and the note as accessible DOM outside the canvas, with a 2D
schematic fallback if WebGL fails.

**Consequences.** Adds `three`, `@react-three/fiber`, `@react-three/drei` as runtime
dependencies and `@types/three` for typing. The 3D chunk is split via dynamic import.
Models are original code-generated geometry, so no third-party asset licenses or runtime
CDN dependencies exist.

## ADR-3 - Self-host fonts and verify with system Chrome

**Status.** Accepted

**Context.** Builds and the gift experience should not depend on runtime font CDNs;
Playwright's default browser download is unavailable/slow in some environments while
Chrome is installed.

**Decision.** Download latin woff2 subsets of Instrument Serif, Manrope, and JetBrains
Mono into `app/fonts` and load them with `next/font/local`. Use `@playwright/test` with
`channel: "chrome"` against `next start` for E2E journeys and enable the EDID browser
adapter.

**Consequences.** Builds are deterministic offline; visual identity is fixed. E2E runs
require system Chrome. Fallback coverage simulates WebGL failure by overriding
`HTMLCanvasElement.getContext` in the browser context.

## ADR-4 - Override Next's pinned postcss with a patched release

**Status.** Accepted

**Context.** `npm audit` reported 1 moderate and 1 high advisory in `postcss` 8.4.31, which
Next 15.5.31 pins as an exact dependency. `npm audit fix --force` only offers an upgrade to
Next 16 (a breaking major for this app), and the advisories concern CSS stringify/source-map
handling during builds.

**Decision.** Add a root npm `overrides` entry pinning `postcss` to 8.5.35 so both Next and
`@tailwindcss/postcss` resolve the patched 8.x release. No application code changes.

**Consequences.** `npm audit` reports 0 vulnerabilities and the production build and all
Playwright journeys still pass. The override is a maintenance item to remove when Next
ships a patched pin or when the project moves to Next 16.

## ADR-5 - Expand into a multi-route observatory with shared content modules

**Status.** Accepted

**Context.** The approved expansion calls for five substantial experiences — a Signal Room,
a Specimen Atlas, the Overlord's Calibration, a Logbook, and a hidden Proxima epilogue — plus
homepage 2.0. Keeping everything on one long page would dilute pacing, break deep links and
make keyboard and print behavior harder to isolate.

**Decision.** Give each experience its own statically rendered App Router route (`/signal`,
`/atlas` + `/atlas/[part]`, `/overlord`, `/logbook`, `/proxima`), wrapped by a shared
`SubpageShell` with the existing header/footer. Keep content in typed modules
(`lib/signal-data.ts`, `lib/atlas-data.ts`, `lib/calibration.ts`, `lib/logbook-data.ts`,
`components/hardware-data.ts`) shared by UI and tests. Atlas uses `generateStaticParams` +
server-side validation for real 404s. The homepage keeps its narrative sections and gains a
live 3D tease, chapter rail, guided six-stop tour, star-chart interstitial, note ceremony,
Calibration pointer and deliberate footer.

**Consequences.** First-load JS stays split per route (109–117 kB on new pages in the
verified build) and all 16 pages are statically generated. Navigation now has more surfaces
to keep consistent; the shared `SubpageShell`, `ChapterNext` links and content modules keep
that manageable. Main nav stays focused on The Machine, Signal Room, Atlas, Console and The
Note; Calibration, Logbook and Proxima are discovered contextually (note pointer, footer,
console, mobile menu).

## ADR-6 - Keep progress local with guarded versioned storage and no backend

**Status.** Accepted

**Context.** Signal completion, calibration state, the cracked note seal, Proxima revisits
and the console's calibrated badge need continuity across reloads, but the gift is a
single-visitor static site with no accounts, privacy budget or hosting decision.

**Decision.** Store small JSON payloads in `localStorage` through one module,
`lib/progress.ts`, under `alpha-centauri:v2:<signal|calibration|note|proxima>`. Reads and
writes are guarded, validated and normalized; failures silently fall back to defaults. A
same-tab `PROGRESS_EVENT` updates listeners (e.g. console badge). The Calibration ritual
runs entirely client-side and issues the printable certificate `AC-2026-1225` through
`window.print()`; Signal playback, the wax-seal hold and the simulated Proxima ping are all
labelled simulated and never send network traffic.

**Consequences.** Reload-safe local continuity and a printable artifact with zero server,
auth, cost or telemetry surface. Progress does not follow the visitor across devices or
private-mode sessions, and clearing site data resets it — acceptable for a one-of-one gift.
Tests cover persistence, reload restore, reset ("Start over", "Seal it again") and corrupted
or absent storage behavior.

## ADR-7 - Use local HTML/CSS concept boards and procedural in-app visuals

**Status.** Accepted

**Context.** Four concept boards (Signal Room, Specimen Atlas, Homepage 2.0, Overlord's
Calibration) were needed for approval, but AI image generation was unavailable in the build
environment (`Invalid credential`). The site also forbids runtime CDN dependencies and
third-party asset licenses.

**Decision.** Author the concept boards as local HTML/CSS files under `docs/concepts/` and
render them to PNG with system Chrome. In the app, draw the signal path, Atlas plates,
star charts and decorative details with procedural R3F geometry, inline SVG and CSS rather
than downloaded images. The optional ambient hum is synthesized locally with the Web Audio
API and is off by default.

**Consequences.** Design review artifacts are reproducible, diff-friendly and free of
external assets. Visual fidelity depends on code craftsmanship rather than generated
imagery; richer art changes require editing components/CSS, but bundle weight and network
independence stay under control.
