---
name: status
description: Show current project status including release, phase, task counts, blockers, and next actions.
disable-model-invocation: false
---

Read `.shipwright/state.md` and output a concise status report:

1. **Release**: Current release name and overall status.
2. **Phase**: Current phase name and status (in-progress/gate-check/blocked/passed).
3. **Progress**: X of Y tasks complete (percentage) for current phase.
4. **Exit Criteria**: which are met (✅) vs remaining (❌).
5. **In Progress**: tasks currently being worked (IDs + titles).
6. **Blocked**: any blocked tasks with reasons.
7. **Next Up**: top 3 tasks to work on next (respecting dependency order).
8. **Risks**: anything that could delay the current phase.

Keep output under 40 lines. Data and decisions only; no filler or commentary.
