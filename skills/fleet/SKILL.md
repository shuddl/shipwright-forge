---
name: fleet
description: Read-only portfolio view across every registered mission — one page with a compressed spine, DoD %, staleness, and a union "needs you" panel per mission. Reports only; selection and prioritization decisions stay upstream (D12). Callable anytime.
argument-hint: "[open | add <dir> | remove <dir> | list]"
metrics:
  - name: registry integrity
    target: 100% of registry entries resolve to a live state.md or are visibly flagged missing
    verify: node render-fleet.mjs list — no silently dropped entries
---

# FLEET

The year-scale pane: every mission, one page, zero authority. Registry lives
at `~/.claude/shipwright-armory/fleet.json`; output at
`~/.claude/shipwright-armory/fleet.html`. Missions self-register when
`decode` creates them; `add` backfills older ones.

## Actions

- (none / `open`) — render:
  `node ${CLAUDE_PLUGIN_ROOT}/scripts/render-fleet.mjs`, print the output
  path and a terminal summary (per mission: name · status · phase · DoD % ·
  staleness · waiting asks). With `open`, also `open` the HTML.
- `add <dir>` / `remove <dir>` / `list` — pass through to
  `node ${CLAUDE_PLUGIN_ROOT}/scripts/render-fleet.mjs <action> <dir>`.
  Entries whose state.md vanished render flagged, never silently dropped;
  removal is always an explicit act.

## What the page shows

Per mission: compressed phase spine (passed segments inverted — the same
light-overtakes-dark rule at portfolio scale), DoD %, current phase, task
counts, next selectable tasks, last activity. Complete missions render fully
inverted. Missions stale ≥14 days dim and say so. Overdue phase targets are
flagged. One green marker: the most recently active mission. Top panel:
the union of every mission's waiting "needs you" asks. Clicking a mission
opens its own map.

## Boundary (D12 — repeat it whenever fleet reports)

Fleet REPORTS. It never selects, reprioritizes, or reorders missions —
those decisions belong upstream (goal-decomposition / the principal's own
system). If the user asks fleet "what should I work on", show the data
(staleness, waiting asks, overdue targets) and route the decision upstream.
