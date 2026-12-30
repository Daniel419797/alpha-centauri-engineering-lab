# Context engineering policy

Load the minimum sufficient, authoritative context for the active role and task.

The generated `.edid/context/current.md` is the mandatory bootstrap. It contains the task
brief, acceptance requirements, relevant paths, role guidance, selected evidence, and only
the architecture/ADR/source excerpts ranked as relevant.

Do not automatically read the full acceptance contract, methodology, architecture file,
ADR log, historical evidence, old transcripts, every role, or unrelated repository source.
Retrieve broader material only to answer a concrete task question.

Default estimated input budgets are 4,000 tokens for lightweight work, 8,000 for standard
work, and 16,000 for high-assurance work. `.edid/context.json` is canonical. The broker
reserves headroom, ranks optional sections, truncates or drops lower-value material, and
reports per-section token telemetry.

Prefer `edid context --task <id>`. Expand deliberately with `--expand architecture`,
`--expand decisions`, `--expand contract`, `--evidence failed|all`, or repeated
`--file <path>`. Increase `--budget` only when the missing context is necessary.

Summaries and markdown indexes are SHA-256 keyed under ignored `.edid/v2/context/` runtime
state. The current digest, per-task hot state, delta history, and evidence summaries stay
separate from the legacy full state so agents never need to ingest `.edid/state.json`.

Secret-like paths and credential assignments must never enter generated context. Context
generation is project-confined and all broader retrieval remains subject to EDID path and
permission policy.

Use `.edid/Invoke-Harness.ps1 Context -TaskId <id>` as the compatibility path. Generate a
handoff before a context reset or agent switch. Conversation summaries never override
repository state.
