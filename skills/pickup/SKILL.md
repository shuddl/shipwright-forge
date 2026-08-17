---
name: pickup
description: Pick up a mission mid-flight. Audits the actual artifacts against .shipwright/state.md, reconciles discrepancies, migrates v1 state files to v2, reconciles the armory index, recomputes metrics, and re-renders the map. Callable anytime.
metrics:
  - name: reconciliation completeness
    target: 100% of tasks re-verified against reality; 0 trusted-but-wrong statuses remain
    verify: pickup report lists every status correction with its evidence
---

# PICKUP

## Rules (kept verbatim)

- NEVER trust the state file blindly. Always verify against actual
  artifacts.
- If the work diverged significantly from plan, update the plan to match
  reality, then identify gaps.
- Log any discovered architectural/scope decisions in the Decision Log.

## Steps

1. **Check for `.shipwright/state.md`** — missing → "No mission state found.
   Run `/shipwright-forge:run \"<goal>\"` to start." and STOP.
2. **Detect schema version**: v1 files (shipwright-pm: `# Shipwright Project
   State`, no Decode Contract) → migrate in place to v2 per
   `references/migration.md`, preserving all task history, then continue.
3. **Read state.md completely.**
4. **Audit reality**: read the artifact tree (source files, docs, evidence
   files — whatever the goal classes produce), tests/config where software.
5. **Reconcile each task against reality**:
   - `done` → re-verify acceptance criteria against artifacts. Fails →
     status `blocked`, reason "Verification failed: <specific>".
   - `in-progress` → no actual changes found → reset to `todo`.
   - `todo` → work already exists → update status and notes.
   - `needs-human` → check whether the ask has been resolved out-of-band;
     resolve the Human Lane row if so.
6. **Track unplanned work**: artifacts present but untracked → create task
   entries with appropriate status.
7. **Reconcile the armory index**: every entry's `path` exists (drop or fix
   dead entries); every `.shipwright/armory/skills/*/SKILL.md` on disk is
   registered; reuse counts consistent with state.md § Armory Refs.
8. **Recompute metrics**: `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs rollup`;
   write the Metrics Snapshot.
9. **Detect missing harness tooling** → create tasks.
10. **Update state.md** with all corrections (the hook re-renders the map);
    then belt-and-braces `node ${CLAUDE_PLUGIN_ROOT}/scripts/render-map.mjs`.
11. **Output the pickup report**: release/phase · task counts by status ·
    discrepancies found and corrections made · armory fixes · blockers
    needing user input · recommended next 3 tasks · map path.
