# EDID compact context

- Project: alpha-centauri-engineering-lab
- Task: editorial-overhaul-pages-mirror — Overhaul copy and visual design in a human editorial direction; add permanent GitHub Pages mirror
- Generated: 2026-12-30T17:25:50Z
- Mode: standard | Risk: medium | Status: draft
- Context budget: 8000 tokens | Estimated prompt: 4926 | Reserved overhead: 512

## Task brief

- Task: editorial-overhaul-pages-mirror — Overhaul copy and visual design in a human editorial direction; add permanent GitHub Pages mirror
- Scope: product
- Mode: standard
- Risk: medium
- Status: draft
- Contract: .edid/contracts/editorial-overhaul-pages-mirror.json
- Dependencies: none

Use this compact pack first. Open broader EDID documents only when this pack or the task requires them.

## Acceptance requirements

- FR-1: FR-1
- FR-2: FR-2
- FR-3: FR-3
- FR-4: FR-4
- FR-5: FR-5
- FR-6: FR-6
- FR-7: FR-7
- FR-8: FR-8
- FR-9: FR-9
- NFR-1: NFR-1
- NFR-2: NFR-2
- NFR-3: NFR-3
- NFR-4: NFR-4

## Relevant paths

- .edid/contracts/editorial-overhaul-pages-mirror.json
- .edid/context/current.md
- .edid/state.json

## Active role: builder

# Builder role
Implement exactly one ready task against its accepted contract.
Before editing:
1. Read `.edid/context/current.md` first. Expand the contract, architecture, decisions,

## Recent evidence

- No task evidence is currently selected.

## Project agent instructions

# Project instructions
This project uses Evidence-Driven Iterative Development (EDID).
## Required workflow
- Work follows Discover, Specify, Plan, Execute, Evaluate, Repair, Release, and Learn.
- Narrow fixes use the smallest cohesive change and proportional verification.
- Read applicable project records under `docs/` before broad implementation.
- Keep `docs/decisions.md` append-only and record observed evidence in
- Proceed automatically on safe reversible decisions. Ask only for destructive, paid,
## Architecture and quality
## Completion language
- Treat `.edid` as the executable control plane. Run `Status` and `Validate`, then generate
- The compact context is the bootstrap. Do not independently preload the full methodology,
- Prefer `edid context --task <id>` when the v2 CLI is installed; otherwise use the harness
- Complete tasks only after their acceptance contract passes. Standard and high-assurance
- Configure security evidence for substantive projects, browser evidence for user-facing

## Source excerpt: .edid/contracts/editorial-overhaul-pages-mirror.json

{
  "version": 1,
  "task_id": "editorial-overhaul-pages-mirror",
  "title": "Overhaul copy and visual design in a human editorial direction; add permanent GitHub Pages mirror",
  "contract_revision": "1",
  "requirements": ["FR-1", "FR-2", "FR-3", "FR-4", "FR-5", "FR-6", "FR-7", "FR-8", "FR-9", "NFR-1", "NFR-2", "NFR-3", "NFR-4"],
  "checks": [
    {
      "id": "lint",
      "type": "command",
      "required": true,
      "evidence_kind": "tests",
      "requirement_ids": ["NFR-3"],
      "executable": "npm.cmd",
      "arguments": ["run", "lint"],
      "working_directory": ".",
      "expected_exit_code": 0
    },
    {
      "id": "typecheck",
      "type": "command",
      "required": true,
      "evidence_kind": "tests",
      "requirement_ids": ["NFR-1", "NFR-3"],
      "executable": "npx.cmd",
      "arguments": ["tsc", "--noEmit"],
      "working_directory": ".",
      "expected_exit_code": 0
    },
    {
      "id": "production-build",
      "type": "command",
      "required": true,
      "evidence_kind": "build",
      "requirement_ids": ["NFR-1", "NFR-3"],
      "executable": "npm.cmd",
      "arguments": ["run", "build"],
      "working_directory": ".",
      "expected_exit_code": 0
    },
    {
      "id": "pages-static-export",
      "type": "command",
      "required": true,
      "evidence_kind": "build",
      "requirement_ids": ["FR-9", "NFR-1"],
      "executable": "npm.cmd",
      "arguments": ["run", "build:pages"],
      "working_directory": ".",
      "expected_exit_code": 0
    },
    {
      "id": "browser-journeys",
      "type": "adapter",
      "adapter": "browser",
      "required": true,
      "evidence_kind": "browser",
      "requirement_ids": ["FR-1", "FR-2", "FR-3", "FR-4", "FR-5", "FR-6", "FR-7", "FR-8", "NFR-2", "NFR-4"]
    }
  ],
  "quality_gates": {
    "security": "required",
    "correctness": "required",
    "reliability": "required",
    "performance": "required",
    "accessibility": "required",
    "operability": "required"
  }
}
…[excerpt]

## Source excerpt: .edid/context/current.md

# EDID compact context

- Project: alpha-centauri-engineering-lab
- Task: editorial-overhaul-pages-mirror — Overhaul copy and visual design in a human editorial direction; add permanent GitHub Pages mirror
- Generated: 2026-12-30T17:21:26Z
- Mode: standard | Risk: medium | Status: draft
- Context budget: 2500 tokens | Estimated prompt: 2500 | Reserved overhead: 512
- Budget pruning: 1 section(s) omitted; expand only when needed.
- Final rendering: trimmed to the configured complete-pack budget.

## Task brief

- Task: editorial-overhaul-pages-mirror — Overhaul copy and visual design in a human editorial direction; add permanent GitHub Pages mirror
- Scope: product
- Mode: standard
- Risk: medium
- Status: draft
- Contract: .edid/contracts/editorial-overhaul-pages-mirror.json
- Dependencies: none

Use this compact pack first. Open broader EDID documents only when this pack or the task requires them.

## Acceptance requirements

- No requirements were found in the active contract.

## Relevant paths

- .edid/contracts/editorial-overhaul-pages-mirror.json
- .edid/state.json

## Active role: builder

# Builder role
Implement exactly one ready task against its accepted contract.
Before editing:
1. Read `.edid/context/current.md` first. Expand the contract, architecture, decisions,

## Recent evidence

- No task evidence is currently selected.

## Project agent instructions

# Project instructions
This project uses Evidence-Driven Iterative Development (EDID).
## Required workflow
- Work follows Discover, Specify, Plan, Execute, Evaluate, Repair, Release, and Learn.
- Narrow fixes use the smallest cohesive change and proportional verification.
- Read applicable project records under `docs/` before broad implementation.
- Keep `docs/decisions.md` append-only and record observed evidence in
- Proceed automatically on safe reversible decisions. Ask only for destructive, paid,
## Architecture and quality
## Completion language
- Treat `.edid` as the executable control plane. Run `Status` and `Validate`, then generate
- The compact context is the bootstrap. Do not independently preload the full methodology,
- Prefer `edid context --task <id>` when the v2 CLI is installed; otherwise use the harness
- Complete tasks only after their acceptance contract passes. Standard and high-assurance
…[excerpt]

## Source excerpt: .edid/state.json

{
    "version":  1,
    "project_state":  "locally_verified",
    "phase":  "specify",
    "active_task_id":  "editorial-overhaul-pages-mirror",
    "tasks":  [
                  {
                      "id":  "gift-redesign",
                      "title":  "Redesign Alpha Centauri as a studio-real 3D gift experience",
                      "scope":  "feature",
                      "risk":  "medium",
                      "mode":  "standard",
                      "status":  "complete",
                      "depends_on":  [

                                     ],
                      "contract_path":  ".edid/contracts/gift-redesign.json",
                      "independent_evaluation_required":  true,
                      "allowed_paths":  [

                                        ],
                      "denied_paths":  [
                                           ".env",
                                           ".git",
                                           "secrets",
                                           "credentials"
                                       ],
                      "created_at":  "2026-12-24T23:37:57.2237121Z",
                      "updated_at":  "2026-12-27T03:32:26.7436971Z"
                  },
                  {
                      "id":  "observatory-expansion",
                      "title":  "Implement the full observatory expansion: Signal Room, Atlas, Calibration, Logbook, Proxima, homepage 2.0 and console",
                      "scope":  "product",
                      "risk":  "medium",
                      "mode":  "standard",
                      "status":  "complete",
                      "depends_on":  [

                                     ],
                      "contract_path":  ".edid/contracts/observatory-expansion.json",
                      "independent_evaluation_required":  true,
                      "allowed_paths":  [

                                        ],
                      "denied_paths":  [
                                           ".env",
                                           ".git",
                                           "secrets",
                                           "credentials"
                                       ],
                      "created_at":  "2026-12-27T04:00:16.9087763Z",
…[excerpt]

## Architecture: Observatory expansion (task `observatory-expansion`)

Observatory expansion (task `observatory-expansion`)
### Routes and ownership
| Route / surface | Render mode | Owner |
|---|---|---|
### Shared contracts and state
- **Typed content:** `lib/signal-data.ts` (5 chapters, 22 s duration, beacons/captions),
- **Progress persistence:** `lib/progress.ts` is the single storage boundary. Keys are
- **Events:** `lib/gift-events.ts` keeps the cross-island pub/sub (`OPEN_NOTE_EVENT`,
- **3D scenes:** `HeroTeaseScene` (homepage hero), existing `MachineScene` (workbench), and
- **Reduced motion:** CSS disables decorative animation; Signal Room replaces continuous
- **Print:** `@media print` isolates the Atlas plate (`.atlas-main`) and the Calibration
### Calibration state machine
### Security, reliability and tradeoffs
- **Security/privacy:** static rendering only; no API routes, secrets, cookies, analytics or
- **Correctness:** Atlas s
…[summary]

## Architecture: Recommended design

Recommended design
- Components and ownership:
- `app/page.tsx` (server) composes `SiteHeader`, `Hero`, `MachineSection`, `ConsoleSection`
(client terminal inside a server section), `NoteSection`, `SiteFooter`.
- `components/machine-section.tsx` (client) owns machine state: `activePart`, `view`,
- `components/machine-scene.tsx` (client, never SSR) owns the R3F `<Canvas>`, lights,
- `components/scene/parts-*.tsx` and `components/scene/pcb-textures.ts` own procedural
- `components/hardware-data.ts` is the single typed contract for the six components.
- `components/command-console.tsx` implements a pure in-memory command registry.
- `components/note-section.tsx` renders the sealed envelope trigger and accessible letter
- System/trust boundaries and data flow: all state is client-local React state; no data
- Persistence, migrations, consistency, and recovery: none. Recovery = R
…[summary]

## Architecture: Repository structure and dependency direction

Repository structure and dependency direction
```text
app/
layout.tsx            fonts, metadata, viewport
- Dependency direction: `app` -> `components` -> `components/scene` -> `three`/drei;
- Ownership and collaboration boundaries: one vertical task (`gift-redesign`) touching app,
- Shared-code and test-placement policy: shared content in `hardware-data.ts`; smoke and

## Decision: ADR-2 - Redesign as a studio-real 3D observatory gift

ADR-2 - Redesign as a studio-real 3D observatory gift
**Status.** Accepted
**Context.** The owner asked for a creative redesign with real 3D computer components so
the site feels like the best possible gift. The 2D SVG hardware lab and dashboard layout

## Decision: ADR-4 - Override Next's pinned postcss with a patched release

ADR-4 - Override Next's pinned postcss with a patched release
**Status.** Accepted
**Context.** `npm audit` reported 1 moderate and 1 high advisory in `postcss` 8.4.31, which
Next 15.5.31 pins as an exact dependency. `npm audit fix --force` only offers an upgrade to

## Decision: ADR-6 - Keep progress local with guarded versioned storage and no backend

ADR-6 - Keep progress local with guarded versioned storage and no backend
**Status.** Accepted
**Context.** Signal completion, calibration state, the cracked note seal, Proxima revisits
and the console's calibrated badge need continuity across reloads, but the gift is a

## Decision: ADR-7 - Use local HTML/CSS concept boards and procedural in-app visuals

ADR-7 - Use local HTML/CSS concept boards and procedural in-app visuals
**Status.** Accepted
**Context.** Four concept boards (Signal Room, Specimen Atlas, Homepage 2.0, Overlord's
Calibration) were needed for approval, but AI image generation was unavailable in the build

## Delta since previous context

- Added sections: source:.edid/context/current.md, source:.edid/state.json
- Changed sections: paths, requirements, source:.edid/contracts/editorial-overhaul-pages-mirror.json
- Paths added: .edid/context/current.md

## Token telemetry

- agents: ~338 tokens
- architecture:observatory-expansion-task-observatory-expansion: ~299 tokens
- architecture:recommended-design: ~299 tokens
- architecture:repository-structure-and-dependency-direction: ~124 tokens
- decision:adr-2---redesign-as-a-studio-real-3d-observatory-gift: ~84 tokens
- decision:adr-4---override-next-s-pinned-postcss-with-a-patched-release: ~89 tokens
- decision:adr-6---keep-progress-local-with-guarded-versioned-storage-and-no-backend: ~90 tokens
- decision:adr-7---use-local-html-css-concept-boards-and-procedural-in-app-visuals: ~91 tokens
- evidence: ~14 tokens
- paths: ~34 tokens
- requirements: ~59 tokens
- role: ~61 tokens
- source:.edid/context/current.md: ~776 tokens
- source:.edid/contracts/editorial-overhaul-pages-mirror.json: ~675 tokens
- source:.edid/state.json: ~783 tokens
- task: ~132 tokens
- Summary/index cache: 9 hit(s), 0 miss(es)

## Expand only when needed

- Architecture: edid context --task editorial-overhaul-pages-mirror --expand architecture
- Decisions: edid context --task editorial-overhaul-pages-mirror --expand decisions
- Failed evidence: edid context --task editorial-overhaul-pages-mirror --evidence failed
- Full contract: edid context --task editorial-overhaul-pages-mirror --expand contract
- Source file: edid context --task editorial-overhaul-pages-mirror --file <path>

Do not preload unrelated repository history, old transcripts, broad documentation, or evidence logs. Retrieve them only for a concrete task need.
