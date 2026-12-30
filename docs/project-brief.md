# Project brief

## Problem and users

- Problem: the Alpha Centauri gift site presents a personal engineering identity through
  a flat, generic dashboard layout and 2D hardware glyphs. It does not feel like a
  memorable gift and does not show real computer hardware.
- Primary user: Jeffrey Agadia ("Schema Overlord"), an engineer and systems thinker.
- Secondary users: Daniel (the giver) and anyone Jeffrey shares the site with.
- Primary job: explore a concept motherboard in real 3D, understand what each part does,
  run an illustrative workload, try the operator console, and open Daniel's note.
- Success measures: a visitor can orbit/zoom the 3D board, inspect all six components,
  toggle assembled/exploded and workload states, use the console, and open/close the
  note with mouse, touch, and keyboard; the experience degrades cleanly without WebGL
  or with reduced motion; lint, typecheck, production build, and Playwright journeys pass.

## Scope

### MVP

- Single-page, dark "engineering observatory" redesign: hero, 3D machine workbench,
  operator console, Christmas note, footer.
- Procedural studio-lit 3D motherboard (CPU, RAM, NVMe SSD, chipset/fabric, rear I/O,
  VRM power) with orbit, zoom, part focus, assembled/exploded toggle, workload pulses,
  and an HTML inspector for every part.
- WebGL failure fallback that keeps every component inspectable.
- Redesigned terminal and accessible letter dialog; consistent Daniel -> Jeffrey story.

### Production

- Static-first Next.js build deployable to any Node host (no server state, no secrets).

### Future

- Optional real GLB assets, shareable deep links to parts, audio ambience.

## Non-goals, constraints, and assumptions

- No backend, authentication, database, analytics, hardware telemetry, or payments.
- Workload meters and signal animation are explicitly illustrative, never measurements.
- 3D models are original procedural geometry (no third-party model licenses or runtime
  asset downloads); fonts are self-hosted through `next/font/local`.
- Deployment is out of scope for local verification; the user owns hosting.

## Open decisions

| Decision | Recommended default | Why | Status |
|---|---|---|---|
| 3D stack | React Three Fiber + drei + three, dynamically imported | React-native scene graph, studio lighting helpers, well-maintained React 19 support | Accepted (ADR-2) |
| 3D content | Procedural, labelled models generated in code | Offline, original, labelled, inspectable, no runtime CDN | Accepted (ADR-2) |
| Verification | Playwright with system Chrome channel + lint/tsc/build | Real browser journeys without downloading browsers | Accepted (ADR-3) |
