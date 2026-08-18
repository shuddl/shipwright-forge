---
name: retro
description: Auto-runs after ship. Computes the Excellence table from logged metrics events, harvests reusable artifacts into the Armory, proposes description fixes for forged skills that misfired, and writes a 10-line retro into state.md. Compacts metrics and the relay log for durability.
metrics:
  - name: metric integrity
    target: every reported number computed from logged events — zero vibes
    verify: all figures in the retro output appear in `metrics.mjs retro` JSON
  - name: armory growth
    target: 100% of reusable mission artifacts registered
    verify: harvest list vs armory index diff — no unregistered reusable artifact remains
---

# RETRO

Runs automatically after `ship`. Three jobs: score the mission, bank the
assets, improve the forge.

## 1 — Excellence table (computed, never estimated)

Run `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs retro` and report the
Excellence table for this mission: first-pass gate rate (≥80% excellent),
rework ratio (≤15%), map freshness (must be 100%), verifiable-AC rate,
armory reuse rate (≥25% after 3 missions), DoD-before-execution (must be
100%), relay idle events (must be 0). Write the table into state.md
§ Metrics Snapshot. Any number without a compute path in metrics.json does
not get reported.

## 2 — Armory harvest (D6)

Scan the mission's outputs for reusable artifacts:
- forged skills actually used (flip any still-`provisional` that succeeded),
- templates written during the mission (docs, checklists, prompts that
  worked, components built),
- harness definitions worth reusing.
Register unregistered ones in `.shipwright/armory/index.yaml` AND promote
mission-agnostic ones to `~/.claude/shipwright-armory/index.yaml` (full
entry schema: id, name, path, capability tags, goal classes, risk level,
metrics block, composes_with, reuse_count, provenance). Log one
`armory-forge` event per new registration. Copy promoted artifact files into
`~/.claude/shipwright-armory/artifacts/`.

## 3 — Forge QA feedback (D15)

From the Relay Log and Capability Gaps: list forged skills that (a) misfired
(triggered where they should not) or (b) failed to fire when their situation
arose. For each, propose a rewritten `description` (name the triggering
situations, not the implementation) and update the armory entry. Record the
proposals in the retro note.

## 4 — Write the retro (10 lines, into state.md)

Under § Metrics Snapshot append:
- 7 lines: the Excellence numbers with verdicts,
- 2 lines: what the metrics say (worst trend + best trend),
- 1 line: ONE process change for the next mission.

## 5 — Engine self-audit

Run `bash ${CLAUDE_PLUGIN_ROOT}/scripts/audit.sh` and include its PASS/FAIL
summary in the retro note. A failing engine audit is a finding about the
tool, reported alongside the mission's own metrics — never silently skipped.

## 6 — Durability compaction (D17)

- `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs compact "<mission>"` —
  rolls events into the per-mission rollup, keeps a short live tail.
- Relay Log: roll entries beyond the latest 30 into dated one-line
  summaries.
- If state.md exceeds ~1,500 lines: move Completed Tasks detail and old
  phase blocks into `.shipwright/epics/archive.md`, leaving one-line
  summaries.
- Render the final map: `node ${CLAUDE_PLUGIN_ROOT}/scripts/render-map.mjs`
