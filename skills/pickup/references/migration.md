# state.md v1 → v2 migration (shipwright-pm → shipwright-forge)

Detect v1 by the header `# Shipwright Project State` and/or the absence of a
`## Decode Contract` section.

## Field mapping

| v1 | v2 |
|----|----|
| `## Meta` → Project | Meta → **Mission** |
| (none) | Meta → **Goal Classes**: `software` (v1 was software-only) |
| Meta → Current Release / Current Phase | same keys, same values |
| Meta → Phase Status | Meta → **Status** (`gate-check`→`gate-check`, `passed`→`passed`, `blocked`→`blocked`, `in-progress`→`in-progress`) |
| (none) | Meta → **Baton**: `none` |
| `## Vision` | Decode Contract → **Real Goal** (one sentence distilled from the vision paragraph) |
| (none) | Decode Contract → **Mission DoD**: derive from the v1 release plan's MVP scope + benchmark commands, each line falsifiable with `— verify:`; flag `[⚠ reconstructed during migration — confirm]` |
| `## Design System` | keep as a subsection under Capability Map (software pack owns it) |
| `## Release Plan` | same table; add nothing |
| `## Current Phase Details` exit criteria | the current phase's block under **Phases & Gates**, criteria tagged `— evidence: command` where they name commands |
| benchmark commands (test/lint/build) | the phase **Harness** lines: `- [command] tests :: run <cmd>` etc. |
| `## Tasks (Current Phase)` | same table + append the AC `what :: how` separator if v1 criteria lack a named verification (mark `[⚠ verify method reconstructed]`) |
| `## Completed Tasks` | same, plus Phase column |
| `## Blockers` | fold into task `blocked_reason`s + Human Lane rows where the blocker is a human ask |
| `## Decision Log` | unchanged |
| (none) | add empty sections: Human Lane, Relay Log, Capability Gaps, Armory Refs, Metrics Snapshot |

## Procedure

1. Copy the v1 file to `.shipwright/state-v1.backup.md` first.
2. Rewrite in v2 section order (see `${CLAUDE_PLUGIN_ROOT}/templates/state.md`).
3. Preserve EVERY task row and completed-task row verbatim (IDs, dates).
4. Add the mermaid mirror under Phases & Gates from the release plan's phase list.
5. Write the file (hook renders the first map), then run
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs append '{"type":"mission-start","migrated":true}'`.
6. Report: "migrated v1 → v2, N tasks preserved, M fields reconstructed
   (flagged ⚠ for confirmation)".
