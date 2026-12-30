# EDID context broker

Use the generated `.edid/context/current.md` as the AI/IDE bootstrap. Do not automatically
preload the complete methodology, architecture, ADR history, evidence logs, or unrelated
source.

Default estimated input budgets are 4,000 tokens for lightweight work, 8,000 for standard
work, and 16,000 for high-assurance work. `.edid/context.json` is canonical.

Prefer `edid context --task <id>` when the v2 CLI is installed. Retrieve broader material
only for a concrete need with `--expand architecture`, `--expand decisions`,
`--expand contract`, `--evidence failed|all`, or repeated `--file <path>`.

The broker ranks task-relevant source and records, caps changed-path admission, excludes
sensitive paths, redacts credential-shaped assignments, reuses SHA-256 keyed summaries and
indexes, records bounded deltas, and reports token telemetry. Runtime context state lives
under ignored `.edid/v2/context/` so agents do not need to ingest the full project state.

Context minimization does not weaken acceptance, independent evaluation, security, evidence,
or release gates.
