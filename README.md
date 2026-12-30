# ALPHA CENTAURI // Engineering Division

A personal Christmas gift for **Jeffrey Agadia — the Schema Overlord**, built by Daniel.

It is a warm, dark engineering observatory: an editorial hero, a real-time 3D concept
motherboard you can orbit, inspect and pull apart, a small working operator console,
and a sealed note that opens into a letter.

> The 3D machine is a conceptual model and every bit of activity on this page is an
> **illustrative simulation — no hardware is measured or monitored**.

## What's inside

| Section | What you can do |
|---|---|
| **Hero** | The gift copy, an animated orbital emblem for Alpha Centauri, and shortcuts to the machine and to Daniel's note. |
| **The Machine (3D workbench)** | A studio-lit, procedurally modelled motherboard rendered with Three.js / React Three Fiber: **CPU**, **system memory**, **NVMe storage**, **system interconnect** (chipset), **rear I/O**, and **power delivery** (VRM). Drag to orbit, pinch or Ctrl + wheel to zoom (a plain wheel still scrolls the page). Pick a component from the 3D model, the chips, or the keyboard. The camera flies to it and the inspector explains what it does. Switch between **Assembled** and **Exploded**, **Reset view**, and **Run workload** to drive pulses, the chipset fan, status and meters for a few seconds before it settles back to idle. |
| **The Console** | A local terminal with commands: `help`, `whoami`, `system.scan`, `hardware.inspect`, `schema.status`, `christmas.message`, `note`, `ls`, `clear`, and `cat note.txt`. Suggestion chips run commands for you. `note` breaks the seal on the letter. Nothing is sent anywhere. |
| **The Note** | A wax-sealed envelope that opens a letter from Daniel to Jeffrey. Close it with the button, Escape, or the backdrop; focus is trapped inside and returned when it closes. |

Every interactive control outside the 3D canvas is ordinary semantic HTML: the component
chips, inspector, workload meters, console and letter dialog work by keyboard and with
screen readers. Status changes are announced through polite live regions.

## Design and engineering notes

- **Direction:** "studio-real, warm engineering observatory" — ink `#0a0c0b`, bone
  `#f1ece1`, copper `#e59b5e`, signal-lime `#c9e36b`, one parchment console section,
  Instrument Serif display type, Manrope body, JetBrains Mono labels, and a light film-grain
  overlay.
- **Real 3D, no downloaded assets:** all geometry, canvas textures, labels and the studio
  lighting environment are generated in code. There are no GLB models, HDRIs, image CDNs or
  runtime font requests. Fonts live in `app/fonts` and load via `next/font/local`.
- **Performance:** the 3D scene is dynamically imported on the client with `ssr: false`, so
  three.js is not in the first-load bundle. Device pixel ratio is capped at 1.75.
- **Fallback:** if WebGL is unavailable, or the context is lost later, the stage swaps to a
  fully interactive 2D board schematic with the same six hotspots, inspector, views and
  simulated workload.
- **Accessibility:** skip link, semantic landmarks and heading order, visible focus rings,
  `aria-pressed` view/part toggles, labelled `role="meter"` workload meters, a modal dialog
  with focus trap and restore, `prefers-reduced-motion` support (animations and camera
  flights are disabled), and no horizontal overflow down to 390px.
- **Security:** React text rendering only (no `dangerouslySetInnerHTML`), external links
  use `rel="noreferrer"`, and there are no secrets or network calls in the app.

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
drives the installed Google Chrome (`channel: "chrome"`). It covers the hero, the WebGL
canvas and camera/selection flow, the simulated workload lifecycle, console commands,
the note dialog's keyboard behaviour, mouse-wheel scrolling over the stage, a 390px mobile
pass, reduced motion, and the WebGL-failure fallback. Visual review captures are written to
`test-results/visual/`.

If you already have `npm run dev` running in this folder, point verification at a separate
build folder so the production build does not overwrite the dev server's `.next` directory:

```powershell
$env:NEXT_DIST_DIR = ".next-verify"
npm run verify
```

## Project layout

```text
app/                 layout (local fonts + metadata), page, globals.css, icon, fonts/
components/
  hero.tsx           orbital emblem, gift copy, entry actions
  machine-section.tsx  workbench UI, inspector, workload simulation, 2D fallback
  machine-scene.tsx  client-only R3F Canvas, camera rig, lighting, route pulses
  scene/             procedural models (board, CPU, RAM, SSD, chipset, I/O, VRM),
                     canvas textures and interaction helpers
  command-console.tsx  local terminal
  note-section.tsx   envelope + accessible letter dialog
  hardware-data.ts   the six components, copy, hotspot geometry, simulation constants
lib/gift-events.ts   tiny pub/sub that lets the hero, envelope and console open the note
docs/                EDID brief, requirements, architecture, plan, decisions, verification
tests/gift.spec.ts   Playwright end-to-end journeys
```

## Dependency audit

`npm audit` reports **0 vulnerabilities**. Next 15.5.31 pins `postcss` 8.4.31, which has
published advisories; `package.json` carries an `overrides` entry that lifts `postcss` to
8.5.35 (API-compatible 8.x) across the tree instead of forcing a breaking Next 16 upgrade.
Revisit the override when upgrading Next.
