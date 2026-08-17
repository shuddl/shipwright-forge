---
name: status
description: Show current mission status — release, phase, baton holder, task counts, blockers, mission DoD %, the three worst-trending metrics, and the map link. Callable anytime; never part of the mandatory chain.
metrics:
  - name: status truthfulness
    target: 100% of printed numbers read from state.md or metrics.json
    verify: every figure traceable to a state.md line or metrics.mjs rollup field
---

# STATUS

Read `.shipwright/state.md` and `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs rollup`,
then output a concise report:

1. **Mission**: name, goal classes, overall status.
2. **Release / Phase**: current release, current phase and its status
   (in-progress / gate-check / hold / blocked / passed).
3. **Baton**: current holder (Meta § Baton) and the task it carries.
4. **Progress**: X of Y tasks complete (percentage) for the current phase;
   **Mission DoD**: n/m lines checked (percentage).
5. **Exit criteria**: met ✅ vs remaining ❌ for the current phase.
6. **In progress / Blocked / Human Lane**: IDs + titles + reasons; waiting
   Human Lane asks with their dated follow-ups.
7. **Next up**: top 3 selectable tasks (respecting dependency order).
8. **Metrics**: the three worst-trending numbers from the rollup
   (`worstThree`) — e.g. `first-pass gate 67% · rework 22% · armory reuse 10%`.
9. **Map**: `.shipwright/map.html` (say if the last render failed), then
   open it: `bash ${CLAUDE_PLUGIN_ROOT}/scripts/open-map.sh` (debounced —
   an already-open tab live-refreshes instead).

Keep output under 40 lines. Data and decisions only; no filler.
