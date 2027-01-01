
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

## ADR-8 - Move to a paper-and-ink workshop manual design and plain editorial voice

**Status.** Accepted

**Context.** A review of the shipped observatory against real-world design writing
(slopstrap-style "AI tells" critiques on dev.to, nxtlevelcode and buildtolaunch; editorial
references worksinprogress.co and stripe.press; product references teenage.engineering)
showed the site leaning on a recognizable AI-generated visual grammar: near-black green
canvas, copper serif with italic accent words, neon lime status chips, monospace
all-caps kickers with star glyphs, orbital rings and glow gradients, wallpaper grid lines,
and "FIG. / PLATE / SPECIMEN / INTERSECTION" labels on nearly every surface. The copy
matched that register with promotional cadence ("Explore", "Enter", "legendary",
"Engineering, with intent") and decorative numbering that added chrome instead of meaning.
The direction also clashed with the actual product: a warm, personal Christmas gift from
Daniel to Jeffrey inside a playful engineering in-joke.

**Decision.** Replace the visual system with a light "workshop manual / printed field
zine" language:

- Warm paper canvas (`#f4efe2`), lighter paper cards, an ink (`#1a1813`) reading colour,
  one cobalt spot ink (`#2547d0`) for links/actions, vermilion (`#c93a22`) for physical
  stamps and wax, and highlighter yellow (`#f2c94c`) for marker/selection moments.
  Dark ink panels (`#141310`) are reserved for the 3D stages, the console and the footer,
  like printed plates tipped into a paper book — not as the page's default atmosphere.
- Instrument Serif upright for display headings (italic only for signatures or true
  editorial emphasis, never colored accent words). Manrope for body and UI. JetBrains
  Mono only for code, terminal output and numeric data. Labels and eyebrows become short
  sentence-case phrases in Manrope; no monospace all-caps kickers, no star glyphs.
- Remove the orbital emblem, radial glows, film grain, gridline backgrounds, drafting
  corners, brass-gauge rendering and the midnight star-chart interstitial. Replace the
  interstitial with a solid cobalt typographic band carrying the pull quote and a plain
  strip of Atlas links.
- Layout follows editorial print: asymmetric two-column spreads, hairline rules, generous
  margins, one strong colour block per page, square-ish controls (4–6 px radius), solid
  ink buttons instead of pills and glows.
- Copy is rewritten across routes, components, console lines, metadata and footer in a
  plain, specific, dry-humoured first-person/editorial voice: short sentences, concrete
  nouns, contractions, no rhetorical triads, no "embark/unlock/seamless" boilerplate, no
  invented authority. Identity strings stay: Jeffrey Agadia ("Schema Overlord"), Alpha
  Centauri Engineering Division, Christmas 2026, and Daniel's note text verbatim.
- Preserve every functional invariant: simulated/illustrative labels, no backend or
  telemetry, no runtime CDN, self-hosted fonts, keyboard/focus/reduced-motion/390px/
  WebGL fallback/print behaviour, guarded local progress and the existing route map.

**Consequences.** `app/globals.css` is rewritten around the new tokens instead of being
layered over 8,700 lines of the old dark system; the existing class contracts remain so
components keep their behaviour while their copy and ornamental markup are simplified.
The 3D scenes keep their procedural geometry but their HUD/copy colour constants move
from copper/lime to highlight yellow/cobalt/cream, and the Atlas plates stay dark ink
plates with the same palette remap. Tests that asserted decorative copy are updated;
identity, interaction and simulated-data assertions stay. This direction is cheap to
revert (CSS tokens, copy and small markup edits) and can evolve without touching state or
storage boundaries.

## ADR-9 - Host a permanent static GitHub Pages mirror under the repository subpath

**Status.** Accepted

**Context.** Public visitors on networks whose resolver returned the stale Vercel edge
address hit an edge timeout, while the Vercel deployment itself is healthy. A hosts-file
entry only helps this PC. The site is already fully static and client-side, with no
backend, APIs or telemetry, so a second static host costs nothing and removes dependence
on one provider's DNS.

**Decision.** Add a static-export build for GitHub Pages:

- `next.config.ts` switches to `output: "export"`, `trailingSlash: true`,
  `images.unoptimized`, and `basePath` `/alpha-centauri-engineering-lab` (overridable via
  `PAGES_BASE_PATH`) when `GITHUB_PAGES=true`.
- `npm run build:pages` runs `scripts/build-pages.mjs`, which builds into `out/` and
  writes `out/.nojekyll` so GitHub Pages' Jekyll step keeps `_next/`.
- `.github/workflows/deploy-pages.yml` builds and deploys `out/` on pushes to `main` and
  manual dispatch using the official `actions/configure-pages`, `upload-pages-artifact`
  and `deploy-pages` actions.
- Pages is enabled on the repository with "GitHub Actions" as the source. The canonical
  mirror URL is `https://daniel419797.github.io/alpha-centauri-engineering-lab/`; the
  Vercel deployment remains live as a second address.

**Consequences.** All internal links, routed `<Link>` navigation, fonts and `_next`
assets are emitted under the subpath; `next start` development and Playwright checks are
unchanged because the export mode only activates with `GITHUB_PAGES=true`. GitHub Pages
serves `404.html` for unknown paths (no server-side 404 status, but the custom 404 page
renders). Deployments run on GitHub's runners at no cost. The temporary local hosts entry
is removed once the public Pages URL is verified from a non-host-modified path.

## ADR-10 - Rewrite the visual system from scratch rather than overriding old layers

**Status.** Accepted

**Context.** The existing `app/globals.css` is ~8,700 lines of dark-theme component CSS
with colour literals, gradients, glows and motion scattered across sections. Appending a
light theme on top would leave dead rules, specificity conflicts and hidden dark surfaces,
and would make future edits error-prone.

**Decision.** Replace `app/globals.css` with a smaller token-driven stylesheet (~2,000
lines) organized as base/tokens, shared atoms, shell, homepage sections, subpages,
responsive rules, print and reduced-motion. Keep the existing semantic class names so
component behaviour and tests keep working, and delete markup for ornaments that no
longer exist (orbit SVG, star-chart interstitial sky, drafting corners, certificate
orbit).

**Consequences.** One source of truth for the new palette and spacing; dead CSS from the
old direction is gone. The rewrite is verified by the full Playwright suite and a visual
screenshot review of every route at desktop and 390px, plus print and reduced-motion
passes.

## ADR-11 - Warm the editorial voice and rewrite Daniel's note

**Status.** Accepted

**Context.** ADR-8 moved the site from a promotional AI-slop register to a plain, specific,
dry-humoured editorial voice and kept Daniel's original note text verbatim. On review the
owner asked for warmer copy: the site is a Christmas gift from Daniel to Jeffrey, so the
dry register read as detached and jokey, and the original letter was too generic. The owner
also asked for a better letter in Daniel's voice. Separately, ADR-10 estimated the rewritten
stylesheet at ~2,000 lines; the actual file measured 5,160 lines / 102,482 bytes after the
rewrite.

**Decision.** Keep the paper-and-ink visual system from ADR-8/ADR-10 unchanged and warm the
copy throughout: hero and section ledes, console messages, calibration and certificate
text, Logbook entries and closing note, Proxima letter and ping copy, 404, and metadata.
Rewrite Daniel's letter body in `components/note-section.tsx` as a sincere, personal
Christmas letter about friendship and curiosity, replacing the "note text verbatim" clause
for this task (owner request, 2026-12-31; recorded as revision 2 in `docs/requirements.md`).
Identity strings stay: Jeffrey Agadia ("Schema Overlord"), Alpha Centauri Engineering
Division, Christmas 2026, Daniel's signature. Simulation/illustrative disclaimers and
technical labels remain precise; only tone changes. This ADR also corrects the ADR-10 size
record without editing the earlier entry.

**Consequences.** Playwright expectations for the letter text are updated to the new
letter; all other identity, interaction, storage, accessibility, print and hosting
invariants stand. The change is copy-only and trivially reversible. The rewrite of
`scripts/build-pages.mjs` sets the existing `.next` production build aside and restores it
around the static export build, so `npm run build:pages` can run between `npm run build`
and `next start`/Playwright without breaking the production server.

## ADR-12 - Serve the Pages mirror from `gh-pages` while Actions is billing-locked

**Status.** Accepted

**Context.** After commit `e14c36d` was pushed to `main`, GitHub Pages was enabled with the
GitHub Actions build type, but the `Deploy GitHub Pages mirror` workflow
(run `52881480425`) failed before any step ran. The job annotation reported: "The job was
not started because your account is locked due to a billing issue." The repository is
public and Actions is enabled; the lock is on the account, not the workflow. GitHub Pages
can still be served without Actions from a branch.

**Decision.** Publish the static export to an orphan `gh-pages` branch (initial publish
commit `decd810`, trigger commit `2d40903`, 69 files including `.nojekyll`, `404.html` and
prefixed `_next/` assets) and set the Pages source to `legacy` on `gh-pages` `/` via the
API. The Pages build completed with status `built` on 2026-12-31T01:57:56Z and the public
mirror was verified at `https://daniel419797.github.io/alpha-centauri-engineering-lab/`.
`.github/workflows/deploy-pages.yml` stays in the repository as the intended automated
path; when the Actions billing lock is cleared, switch the Pages source back to
**GitHub Actions** and pushes to `main` will deploy again.

**Consequences.** The public mirror works for all visitors today and is independent of
Vercel and of the local hosts workaround. Until the Actions lock is cleared, pushes to
`main` trigger a workflow run that fails at account level and do not update the site;
site updates require running `npm run build:pages` and republishing `out/` to `gh-pages`
(steps documented in `README.md`). Only the `main` tree is developed and tested; the
`gh-pages` branch is generated output and must not be edited by hand. The temporary hosts
workaround was removed after mirror verification (hosts file identical to the pre-change
backup).

## ADR-13 - Reference-informed procedural realism, Full build tower view and copy punctuation guard

**Status.** Accepted

**Context.** Review feedback on the editorial rebuild said the 3D models still read as
recognisable procedural approximations rather than convincing hardware, the workbench
offered only a loose board (no complete PC), and the live copy still carried em dashes
despite the plain-voice rewrite. The owner asked for an exceptional, visibly detailed 3D
experience informed by real hardware, plus a detailed "Full build" view of the board
inside a mid-tower showcase PC, while keeping the paper-and-ink direction (ADR-8/ADR-10),
zero runtime external assets, performance and every existing interaction.

**Decision.**

- **Reference dossier:** twelve openly licensed Wikimedia Commons photographs (motherboard,
  rear I/O plate, LGA socket, DDR5 UDIMM, Vengeance RGB DIMM, M.2 2280 drive, M.2
  connector, RTX 4090, tower cooler, two tower interiors and an ATX case interior) are
  stored at 960 px under `docs/research/hardware-realism/` with credits in
  `docs/research/hardware-realism.md`. They are internal study material only, not bundled
  or served; observations in the dossier drive procedural geometry and canvas textures.
- **Scene rebuild:** shared helpers (`Selectable`, `useLift`, `useGlow`, `Instances`,
  `Capacitor`) and expanded `pcb-textures.ts` (solder mask, silkscreen, decals for IHS,
  RAM badges, SSD labels, chip badges, fan hubs, POST code, GPU strip, cooler badge, PSU
  label, glass, shadow, braided sleeving) support rebuilt `board.tsx` and `part-models.tsx`.
  Repeated details (pins, fins, vias, capacitors, inductors, arms) use instancing to keep
  draw calls and memory down.
- **Full build view:** `MachineView` becomes `"assembled" | "exploded" | "tower"`; the
  segmented "Machine view" control in `machine-section.tsx` gains **Full build**. In tower
  mode `machine-scene.tsx` mounts the same selectable `BoardAssembly` upright inside the
  new `components/scene/tower-build.tsx` (mid-tower frame, motherboard tray, tempered glass,
  vertical GPU with fans facing the glass, 27-fin tower CPU cooler, six case fans via
  `case-fan.tsx`, PSU shroud, braided 24-pin/EPS/GPU cables, lighting) and hides flat route
  pulses. Camera presets, aspect-fit overview, orbit limits, fog and shadow bounds are
  tower-specific; selecting a component or Reset view works in both spaces, and changing
  views clears focus so the overview shows.
- **Copy punctuation:** em/en dashes are removed from `app/`, `components/` and `lib/`
  (titles use `·` or colons, clauses use commas/periods, numeric ranges use a plain
  hyphen, signature lines use a leading hyphen) without changing voice, identity strings,
  simulated-data disclosures or meaning. `scripts/check-copy.mjs` (`npm run check:copy`)
  guards the rule in `npm run verify`.
- **Release records:** `scripts/check-docs.mjs` (`npm run check:docs`) fails on unfilled
  `docs/operations.md` template items, stale "not deployed" handoff wording or open repair
  packets; stale `gift-redesign-repair-1/2` and `observatory-expansion-repair-1` records
  are marked resolved.

**Consequences.** The 3D scene grows in code size but stays inside the existing dynamic
`MachineScene` chunk; tower geometry renders only in Full build, instancing absorbs most
repeated detail, and no image or external request is added. Reference plates remain
internal documentation and are not redistributed with the app. Em/en dash cleanup is
enforced by an automated audit; any future copy edit that reintroduces them fails
`npm run verify`. This entry is intentionally appended after implementation so earlier
ADRs remain untouched; if physical-device testing shows the tower overloads low-end GPUs,
the simplest lever is reducing `dpr` or dropping case-fan segment counts in
`case-fan.tsx` without changing the component contract.

## ADR-14 - Orbital Workshop redesign with one persistent scroll-docked 3D stage

**Status.** Accepted

**Context.** The owner approved the Orbital Workshop direction ("I love this, use it")
from `test-results/orbital-workshop-hero.html`, with one amendment: replace the mockup's
Instrument Serif / Manrope / JetBrains Mono pairing with a more distinctive self-hosted
type system. The direction moves the site from the paper-and-ink Observatory Field Manual
(ADR-8/ADR-10) to a midnight-navy mission-control room, and its core idea is that the 3D
board is no longer a framed illustration in a separate section: it should appear in the
hero, descend with scroll and dock into the machine workbench as one continuous object.
All existing routes, voice, interactions, accessibility, reduced-motion, fallback, print
and static-export invariants still apply.

**Decision.**

- **One committed visual language, not a theme toggle.** Root tokens in
  `app/globals.css` are remapped to midnight ink `#050810`, deep navy `#081222`, glass
  `rgba(9,17,31,0.68)`, ivory `#f5f0e4`, muted `#9caabd`, amber `#ffb35f`/`#ffd49c`,
  ice `#8dccff`, blue `#5b95ff` and ice lines at 0.15/0.28 alpha. A clearly marked
  Orbital Workshop override layer appended to the stylesheet (starting around line 6074)
  restyles every semantic-variable component, with targeted overrides for the hero,
  journey stage, workbench, dock, telemetry, subpages, 390px layout, reduced motion and
  print reassertion. Daniel's opened letter, the certificate and Atlas print sheets keep
  scoped warm-paper/ink tokens so meaning-bearing paper survives.
- **Type system.** Fraunces Variable (roman + italic, full `opsz`/`wght` axes, Fontsource
  6.0.3), Geist Variable and Geist Mono Variable (6.0.2) are stored in `app/fonts/` with
  OFL license texts and wired through `next/font/local` as `--font-fraunces`,
  `--font-geist` and `--font-geist-mono`. The superseded Instrument Serif, Manrope and
  JetBrains Mono files are deleted. Zero runtime font requests remain.
- **One persistent stage.** `components/workshop-experience.tsx` (client) owns all
  workbench state and composes `Hero`, `MachineSection`, homepage children and the bottom
  dock. A sticky full-viewport `.journey-stage` behind the `.journey-flow` holds the single
  dynamically imported `MachineScene` (`preview` mode in the hero: exploded lift, drift and
  overview framing). A rAF loop measures the hero anchor and the workbench slot and writes
  `--journey` plus a `translate3d/scale` transform on `.stage-canvas`; raw progress
  `clamp((0.92*vh - slotTop) / (0.47*vh), 0, 1)` is eased with smoothstep, and
  `data-docked` flips at raw >= 0.995 after which the canvas matches `.workbench-stage`,
  receives pointer events and settles into Assembled through the existing flight/damping.
  React state is limited to `docked` and slot base size. Deep links to `#machine` open
  docked; reduced motion snaps at the 0.55 viewport threshold; WebGL failure hides the
  stage canvas and keeps the hero fallback emblem plus the interactive schematic workbench.
- **Glass bottom dock.** `components/chapter-rail.tsx` becomes a fixed bottom glass bar
  with the scroll progress rail, seven numbered chapters (01 Gift, 02 Machine, 03 Signal,
  04 Atlas link, 05 Console, 06 Note, 07 Calibration) and the "Machine view" segmented
  control (Assembled / Exploded / Full build) plus Reset view. Active chapter is tracked by
  hashchange and an IntersectionObserver centre band with `aria-current="location"`.
  Chapters renumber across console, interstitial, note and calibration pointer copy.
- **HUD overlays.** The hero keeps its transparent `.hero-tease-frame` anchor, corners,
  markers and caption, and adds an orbital telemetry card with static illustrative readings
  (status mirroring Ready / Simulated workload / Schematic view, CPU clock gauge 72 MHz
  Locked target 72 +/-2, Fabric 50 MHz, Board AC-01, State Simulated, eight-bar meter and
  "Illustrative values only"). It uses `.telemetry-dot` rather than `.status-dot` so the
  workbench `is-running` status semantics stay separate, and compacts to 152px on mobile.
- **Scene and surface retint.** `components/machine-scene.tsx` uses navy fog `#070d19`,
  floor `#081120`, ice rim light and amber accents, and the hero-feathered/docked-crisp
  canvas mask. Signal Room, Atlas, Logbook, Overlord calibration and certificate, Proxima,
  console, note ceremony, footer and 404 are restyled in the same glass-and-star-dust
  language with CSS-only atmosphere (radial glows, masked grid, star dust, three rotating
  orbital rings), not images or extra WebGL.
- **Docs and evidence.** `docs/proposals/orbital-workshop.md` is expanded from proposal to
  implemented record with the final type pairing, a scroll-descent storyboard, the
  creative feature set and a dossier of considered/deferred/rejected ideas. Verification
  adds a dedicated Orbital Workshop journey and refreshed desktop/mobile/print/reduced
  captures.

**Consequences.** The site reads as one designed instrument rather than a reskinned
document. Three variable font families replace three older ones with OFL licenses
alongside them; there are still no runtime external requests. The app shell keeps one
WebGL canvas for the homepage; the scroll journey updates CSS variables and transforms
per frame without React re-renders. `app/globals.css` grows to roughly 9,800 lines because
the paper theme and the Orbital layer coexist; the override layer is clearly delimited and
is the single place to tune the theme. The main risks are software-WebGL timing with a
sticky transformed canvas and print regressions from the new dark tokens; both are
covered by dedicated journeys and print reassertion rules. Reassess the override-layer
strategy if the stylesheet grows past ~150 KB gzipped or a future redesign wants full
removal rather than layering. Revisit the single-stage design if physical-device testing
shows transform/scroll jank; lowering DPR or simplifying the sticky stage are the first
levers.

## ADR-15 - Single intro spin, scroll-driven 360-degree yaw and demand-rendered board

**Status.** Accepted

**Context.** After reviewing the Orbital Workshop build, the owner amended the hero
motion: the board should spin once when the page loads instead of drifting continuously,
rest completely still at idle, and then make one smooth clockwise 360-degree turn around
its vertical axis as the visitor scrolls toward the workbench, finishing upright exactly
as it docks. Scrolling back must reverse that turn smoothly. The owner also reported lag
and frame jumps during idle, scrolling, docking and undocking. Profiling found the causes:
an always-on R3F frame loop with idle fan, chipset, route-pulse, dust and light animations,
continuous hero drift, OrbitControls auto-rotate and directional-light shadow maps; scroll
handling that read `getBoundingClientRect` per frame and wrote React state; a timing gap
between the timed intro and the scroll turn that could snap at the dock; and 18
`backdrop-filter` declarations plus orbiting blur glows in CSS.

**Decision.**

- **Shared motion store.** `lib/board-motion.ts` is a framework-free external store holding
  `scrollTurn` (0 to 1), `introDegrees`, `introState` (`idle` / `running` / `done` /
  `skipped`) and `reducedMotion`. Total clockwise yaw is
  `introDegrees + scrollTurn * 360`, applied as negative Y rotation in three.js. The intro
  runs once for 1200 ms with an ease-out curve. `withIntroProgress` advances it by elapsed
  time or scroll progress, whichever is further, and `setScrollTurn(1)` completes any
  still-running intro in the same update, so fast scrollers dock upright without a snap.
  The store emits to subscribers only; React never re-renders per frame. `BoardYaw`
  subscribes and requests a single frame per change via `invalidate()`.
- **Scroll-driven revolution.** Scroll turn is
  `clamp01(scrollY / max(1, slotTop - 0.45 * vh))`, matching the exact raw-progress point
  where docking occurs, so there is no dead zone before the turn starts and no residual
  turn after docking; the final total is 720 degrees, equivalent to upright mod 0. Scrolling
  back reverses the same function. Deep links to `#machine` skip the intro (`skipped`,
  yaw 360, docked); reduced motion skips the intro and snaps between yaw 0 in the hero and
  yaw 360 docked, using the 0.55 viewport threshold; WebGL fallback also marks the intro
  skipped. `.journey` exposes `data-yaw`, `data-yaw-mod`, `data-scroll-yaw` and
  `data-intro-state` through the store subscription for deterministic browser assertions.
- **Demand rendering and gated animation.** The single `<Canvas>` uses
  `frameloop="demand"`, `dpr={[1, 1.35]}` and `stencil: false`; `gl.shadowMap.enabled` is
  false and `castShadow`/shadow-light props are removed; OrbitControls auto-rotate is
  removed. Fan, chipset, route-pulse, dust, workload light, lift and glow animations run
  only while active and call `invalidate()` only until settled, leaving zero WebGL draws
  and clears at idle. The intro drives invalidation only while running.
- **Cached layout and CSS cost cuts.** `components/workshop-experience.tsx` caches the
  anchor, slot, journey and viewport geometry in document space and refreshes it on mount,
  resize, orientation change, load, `transitionend`/`animationend`, `ResizeObserver`,
  `document.fonts.ready` and 120/600/1400 ms settle timers. Slot document top uses the
  offsetParent chain so the workbench reveal transform cannot shift the dock target. The
  per-rAF path reads only `scrollY`, writes `--journey` and the canvas transform directly,
  and stores base size in a ref (only the boolean `docked` is React state). CSS removes
  `backdrop-filter` from 18 Orbital surfaces (keeping the glass look with more opaque
  translucent gradients), keeps blur only on `.chapter-rail` (asserted by the theme test),
  removes orbit spin keyframes, and replaces the journey glow blur filter with layered
  radial gradients.
- **Verification.** `tests/observatory.spec.ts` adds a dedicated journey that records
  intro states/yaw via MutationObserver, asserts zero WebGL draws/clears after settle,
  checks scroll yaw and total yaw at eight scroll fractions, docking continuity, upright
  mod 0 at dock, and reverse scroll. Reduced-motion, fallback, mobile and Orbital theme
  journeys assert intro skipped/snap/upright states. `test-results/motion-probe.mjs`
  records intro/spin/idle/scroll/reverse/deep-link/reduced-motion timings.

**Consequences.** The hero is calm at rest and the turn now reads as one deliberate full
revolution that lands the board upright in the workbench. Software-WebGL probe results:
idle after settle = 0 draws, 0 clears, ~61 fps; scroll turn linear from 360 to 720 degrees
with mod 0 at dock; deep link and reduced motion skip the intro; rapid scripted scroll in
SwiftShader measured 26.9 fps (median 33.4 ms, p95 66.6 ms, 522 draws/frame) up from
20.8 fps before the layout/shadow/CSS cleanup. Real-GPU smoothness remains to be checked on
physical hardware; if scroll still janks there, lowering DPR further or merging static
board geometry are the next levers. A new load or remount gets one intro spin; within one
page session the scroll journey owns the yaw.
