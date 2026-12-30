# Requirements

| ID | Requirement | Priority | Acceptance evidence |
|---|---|---|---|
| FR-1 | The page tells one gift story: a hero introducing a gift from Daniel to Jeffrey ("Schema Overlord"), a 3D machine section, a console, and a note from Daniel to Jeffrey. | Must | Browser journey + visual capture |
| FR-2 | The machine section renders a real 3D, studio-lit concept motherboard with recognizable CPU, RAM, NVMe SSD, chipset, rear I/O, and VRM models that can be orbited and zoomed. | Must | Browser journey (canvas present, status ready) + visual capture |
| FR-3 | Selecting any of the six components (chip or 3D model) focuses the camera and updates an inspector with name, role, description, and specs; Assembled/Exploded and Reset view work; Run workload animates pulses, fan, and meters for its duration, then resets. | Must | Browser journey + component state assertions |
| FR-4 | The console accepts documented commands (help, whoami, system.scan, hardware.inspect, schema.status, christmas.message, note, ls, clear) with unknown-command feedback; `note` opens the letter. | Must | Browser journey |
| FR-5 | The note opens with ceremony, can be closed by button, Escape, or backdrop, traps focus, restores focus, and preserves the original letter text. | Must | Browser journey (keyboard) |
| NFR-1 | Reliability and performance: production build succeeds; 3D is code-split with a loading state; WebGL errors/context loss show a 2D fallback without losing inspection. | Must | Build check + fallback browser test |
| NFR-2 | Accessibility and responsiveness: keyboard-operable controls with visible focus, semantic headings/landmarks, dialog semantics, reduced-motion support, no horizontal overflow at 390px, readable contrast. | Must | Playwright desktop + mobile + reduced-motion tests |
| NFR-3 | Maintainability and security: TypeScript strict passes, ESLint passes, no secrets or untrusted HTML injection, external links use `noreferrer`. | Must | `npm run lint`, `tsc --noEmit` |

## Quality requirements

| ID | Attribute | Measurable target | Acceptance evidence |
|---|---|---|---|
| NFR-1 | Performance | First-load JS does not include three.js; 3D chunk loads only on the client after initial paint; DPR capped at 1.75; no runtime font/HDRI/model downloads. | Build output + network/devtools inspection |
| NFR-2 | Reliability | Without WebGL the page still renders the hero, 3D fallback message, selectors, inspector, console, and note. | Playwright test overriding `getContext` |
| NFR-3 | Operability | All checks run locally with `npm run verify` (lint + typecheck + build + E2E). | Observed command output |

## Core workflows and recovery states

- Inspect: scroll to Machine -> click/drag 3D or press a component chip -> camera flies, inspector updates, pulses show.
- Workload: press Run -> status changes to processing, fan spins, meters animate, packets travel -> auto-resets.
- No WebGL: stage shows 2D schematic fallback; chips + inspector + workload meters still work.
- Console: submit commands; suggestions run on click; `note` opens dialog; `clear` clears output.
- Note: open from hero, nav CTA, sealed envelope, or console; Escape/backdrop/close button dismisses; focus returns.
