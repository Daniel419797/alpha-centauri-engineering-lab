# Design direction — Observatory Field Manual

*Direction sheet · 31 December 2026 · Companion to the [79-entry catalogue](website-design-types.html)*

## The decision

**Keep and sharpen the paper-and-ink workshop manual (ADR-8). Do not pivot.**

The catalogue does not point to a new theme; it shows the current one is right and where
it needs more discipline. The direction to build against is **Observatory Field Manual**:
a printed research-station notebook that opens dark plate windows into the machine. It
keeps the gift's warmth and the workshop-manual voice while making hierarchy, labelling
and rhythm more deliberate. Every non-fitting style in the catalogue (glassmorphism,
Y2K, cyberpunk, dark-tech aurora, full neo-brutalism) either fights the gift's intimacy
or pulls the site back toward the dark observatory look ADR-8 retired.

## The formula

| Layer | Decision | Catalogue entries |
|---|---|---|
| Purpose | Documentation + personal essay + research notebook, with government-grade clarity and poster ephemera | `P09` Documentation, `P26` Blog / personal site, `P07` Research lab; `P18` Government and `P32` Film & entertainment as benchmarks/ephemera |
| Layout | Artifact-first hero, magazine chapter covers, indexed plates, focused rituals | `L05` Hero above product, `L13` Magazine / issue-led, `L07` Mixed-size card grid, `L10` Sidebar + content, `L01` Centred single column, `L12` Two-up split offer, `L06` Three-column row |
| Style base | Print-inspired editorial scaffolded by Swiss discipline, warmed by wabi-sabi restraint | `S04` Print-inspired / paper-and-ink, `S03` Editorial, `S02` Swiss / International, `S24` Wabi-sabi |
| One expressive layer | Hand-drawn sketch annotations around diagrams, meters and the workbench | `S23` Hand-drawn / conceptual sketch |
| Contained moments | Scrapbook only in the Logbook/note; terminal only in the Console; dark ink only as tipped-in plates | `S15` Scrapbook, `S22` Terminal, `S12` Dark tech |

## Typography rule

- **Instrument Serif** — display and chapter titles, upright. Italic only for a signature
  or true editorial emphasis.
- **Manrope** — body, UI, navigation, buttons, labels, captions, credits, badges and
  table headers. Sentence case, medium/semibold weights, no tracked all-caps eyebrows.
- **JetBrains Mono** — only plate IDs (`S04`, `L05`, `P23`), step numerals, inline code,
  terminal output and numeric data. Never the voice for labels, kickers, captions,
  navigation or buttons.

## References to study

| Role | Entry | Study | Borrow this | Don't borrow |
|---|---|---|---|---|
| Base voice | `S04` Print-inspired | [Field Notes](https://fieldnotesbrand.com/), [Present & Correct](https://www.presentandcorrect.com/) | Label systems, edition stamps, hairline rules, physical-ephemera details | Kraft-paper novelty styling |
| Hierarchy & pace | `S03` Editorial | [The Gentlewoman](https://thegentlewoman.co.uk/), [Kinfolk](https://www.kinfolk.com/) | Magazine hierarchy, issue-like chapter covers, generous white space | Fashion-photo scale; content stays the hero |
| Scaffolding | `S02` Swiss | [ECAL](https://ecal.ch/en/), [Swissted](https://www.swissted.com/) | Numbered modules, visible rules, index-like discipline for the Atlas | Cold impersonality |
| Warmth | `S24` Wabi-sabi | [Axel Vervoordt](https://www.axel-vervoordt.com/) | Warm paper tone, patina, restraint that keeps texture quiet | Decorative slowness |
| Annotation layer | `S23` Hand-drawn | [Excalidraw](https://excalidraw.com/), [Balsamiq](https://balsamiq.com/) | Arrows, numbered callouts and sketch notes around the workbench and Signal Room | Handwriting as body copy |
| Ephemera | `S15` Scrapbook | Plank Scrapbook, filtercoffee demo | Taped photos and stamps as one-off moments in the Logbook and note | Page-wide collage templates |
| Machine room | `S22` Terminal, `S12` Dark tech | [Terminal Shop](https://www.terminal.shop/), [Warp](https://www.warp.dev/), [Linear](https://linear.app/) | Terminal identity for the Console; dark plates as a contrast device | Glow/aurora atmosphere or terminal chrome everywhere |
| Workbench first screen | `L05` Hero above product | [Linear](https://linear.app/) | Short headline, then the live 3D artifact takes the full width | Stacking marketing sections around it |
| Chapter covers | `L13` Magazine | [Kinfolk](https://www.kinfolk.com/), [The Gentlewoman](https://thegentlewoman.co.uk/) | Issue number, chapter title, one central artifact, two quiet actions | Competing calls to action |
| Atlas structure | `L07` Mixed-size grid, `L10` Sidebar, `S02` numbering | [Notion templates](https://www.notion.com/templates), [Stripe Docs](https://docs.stripe.com/), [MDN](https://developer.mozilla.org/en-US/) | One featured plate at double width, steady grid; lead/anchor/example page rhythm | Directory filters at six plates |
| Project index logic | `P23` Architecture | [BIG](https://big.dk/) | “Place, typology, one strong plate” indexing | Literal architectural styling |
| Clarity benchmark | `P18` Government | [GOV.UK](https://www.gov.uk/), [GOV.UK Design System](https://design-system.service.gov.uk/) | Labels, focus patterns, forgiving controls for Console and Calibration | Literal government aesthetics |
| Essay voice | `P26` Blog | [Craig Mod](https://craigmod.com/), [Maggie Appleton](https://maggieappleton.com/) | Essay-first navigation and photo-essay rhythm for the Logbook | Endless archive density |
| Poster ephemera | `P32` Film & entertainment | [A24](https://a24films.com/) | Poster-like identity for the sealed note and certificate | Full-site cinematic darkness |
| Data annotation | `P11` Data journalism | [The Pudding](https://pudding.cool/) | Annotated timeline/meter storytelling for the Signal Room | Chart clutter |

### Reference plates

**S04 · Print-inspired — Field Notes.** Label system, hairline rules, quiet paper field.  
![Field Notes homepage — print-inspired labels and paper field](website-design-types/style-print.jpg)

**S03 · Editorial — The Gentlewoman.** Cover-like hierarchy; one subject, generous margins.  
![The Gentlewoman cover layout](website-design-types/style-editorial.jpg)

**S02 · Swiss — ECAL.** Numbered modules and visible grid logic.  
![ECAL site with Swiss-style grid](website-design-types/style-swiss.jpg)

**S23 · Hand-drawn — Balsamiq.** Sketch annotations as an explanatory layer.  
![Balsamiq homepage showing hand-drawn sketch language](website-design-types/style-sketch.jpg)

**L05 · Hero above product — Linear.** Short headline, then the live artifact at full width.  
![Linear homepage with headline above product UI](website-design-types/layout-05-hero-above-product.jpg)

**L13 · Magazine / issue-led — Kinfolk.** Issue number, chapter title, central artifact.  
![Kinfolk issue page](website-design-types/layout-13-magazine.jpg)

**L07 · Mixed-size card grid — Notion Templates.** One featured tile plus a steady grid.  
![Notion Templates mixed-size card grid](website-design-types/layout-07-mixed-card-grid.jpg)

**P23 · Architecture & design practice — BIG.** Project-index discipline: one strong plate per project.  
![BIG project index](website-design-types/purpose-23-architecture.jpg)

**P18 · Government & civic services — GOV.UK.** Clarity benchmark for controls and labels.  
![GOV.UK homepage](website-design-types/purpose-18-government.jpg)

## Route playbook

| Route | Pattern | Move |
|---|---|---|
| `/` Home | `L05`, `L13`, `L12` | Gift copy then the live 3D workbench at full width; chapter openers follow the cover rhythm; use a two-up block for “open the workbench” / “read the note”. |
| `/signal` Signal Room | `S23`, `P11`, `S12`/`S22` stage | Sketch callouts and annotated timeline pacing over a dark ink plate; motion stays illustrative only. |
| `/atlas`, `/atlas/[part]` | `P23`, `L07`, `L10`, `P09`, `S02` | One featured plate then the grid; plate pages use lead/anchor/example rhythm with a plate index rail. No filters at six plates. |
| `/overlord` Calibration | `L01`, `P18`, `S06` accent, `S27` certificate only | Centred focus for the ritual; GOV.UK-grade control clarity; stamp-shadow accent on the seal; engraving reserved for the certificate. |
| `/logbook` | `P26`, `S15` moment | Essay pacing with one scrapbook/keepsake moment, not a scrapbook skin. |
| Console (home) | `S22`, `P18` | Terminal identity inside a dark plate with clear focus and completion cues. |
| Note, certificate, Proxima | `L01`, `P32`, `S27` | Poster/keepsake treatment; Proxima stays a small dark plate, not a new system. |

## Guardrails

- **No mono all-caps labels in the product.** The catalogue board's labels have been moved
  to sentence-case Manrope to match this rule; mono is now reserved for plate codes,
  numerals, code and terminal output.
- **One expressive layer at a time.** Sketch annotations and scrapbook moments do not
  share a screen.
- **Dark ink is a place, not a mood.** Only 3D stages, the Console, the certificate dark
  plate and the footer.
- **No Bento homepage, no glass, no cyberpunk chrome.** Bento is a component idea for the
  Atlas/chapter map only.
- **Keep ADR-8 invariants.** Upright Instrument Serif; Manrope body and UI; no glow,
  grain or orbital ornament; reduced-motion, print, 390 px and WebGL-fallback behaviour
  unchanged.

## First three moves

1. Enforce the **cover + plate** rhythm from Home through Atlas: short headline → artifact
   at full width → hairline rule → next chapter.
2. Introduce one **sketch-annotation system** (`S23`) for workbench and Signal callouts
   and reuse it consistently.
3. Containerise every dark area as a **tipped-in plate** (`S12`/`S22`) so the site reads
   as paper first.

*All screenshots are internal design research captured 31 December 2026 (or supplied by
the filtercoffee.dev / Ploy guides); every design remains the property of its creator.
Entry anchors and live study links are on the [catalogue board](website-design-types.html).*
