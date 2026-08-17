---
name: release-plan
description: View, advance, or restructure the multi-release roadmap.
disable-model-invocation: false
argument-hint: [view | advance | replan]
---

## Actions

### `view` (default if no argument)

1. Read `.shipwright/state.md`.
2. Print the Release Plan table.
3. Highlight the current release.
4. For each release, show: phase count, tasks remaining, gate status.
5. Show estimated remaining effort for current release.

### `advance`

1. Verify the current release's FINAL phase has Gate Passed = ✅.
2. If not → invoke `/shipwright-pm:gate-check` and report result.
3. If yes:
   - Mark current release Status → `complete`, Gate Passed → ✅.
   - Set the next release as Current Release.
   - Set its first phase as Current Phase, Phase Status → `in-progress`.
   - Run `/shipwright-pm:plan-phase` for the new current phase.
   - Output: "Advanced to release [name]. Phase [phase] planned with N tasks."

### `replan`

**License requirement**: Team or Enterprise plan. Before executing, run
`${CLAUDE_PLUGIN_ROOT}/scripts/license-check.sh replan`. If exit code is
3, output the error message and STOP. Do not proceed without valid access.

1. Audit what has been built vs what was planned across all releases.
2. Identify scope that should shift between releases based on current reality.
3. Propose an adjusted release plan (do NOT apply yet).
4. Ask user to confirm or modify.
5. On confirmation, update the Release Plan table and any affected epics.
6. Output: summary of changes made.

Action: $ARGUMENTS
