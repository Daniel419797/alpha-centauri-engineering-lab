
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
