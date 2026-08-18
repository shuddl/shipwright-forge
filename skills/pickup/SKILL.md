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
3. **Backfill plain fields (one migration pass)**: any mission missing
   `**Plain Goal**`, phase `**Plain**` lines, ` — plain:` on DoD/criteria,
   or the task `Plain` column gets them written NOW, in owner vocabulary
   (step/checkpoint/job — see the chart skill's plain-language obligation),
   derived from the existing titles and criteria. The renderer never
   invents English; this pass is where old missions gain their owner view.
4. **Read state.md completely.**
5. **Audit reality**: read the artifact tree (source files, docs, evidence
   files — whatever the goal classes produce), tests/config where software.
6. **Reconcile each task against reality**:
   - `done` → re-verify acceptance criteria against artifacts. Fails →
     status `blocked`, reason "Verification failed: <specific>".
   - `in-progress` → no actual changes found → reset to `todo`.
   - `todo` → work already exists → update status and notes.
   - `needs-human` → check whether the ask has been resolved out-of-band;
     resolve the Human Lane row if so.
7. **Track unplanned work**: artifacts present but untracked → create task
   entries with appropriate status.
8. **Reconcile the armory index**: every entry's `path` exists (drop or fix
   dead entries); every `.shipwright/armory/skills/*/SKILL.md` on disk is
   registered; reuse counts consistent with state.md § Armory Refs.
9. **Recompute metrics**: `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs rollup`;
   write the Metrics Snapshot.
10. **Detect missing harness tooling** → create tasks.
11. **Update state.md** with all corrections (the hook re-renders the map);
    then belt-and-braces `node ${CLAUDE_PLUGIN_ROOT}/scripts/render-map.mjs`
    and open it: `bash ${CLAUDE_PLUGIN_ROOT}/scripts/open-map.sh`.
12. **Output the pickup report**: release/phase · task counts by status ·
    discrepancies found and corrections made · armory fixes · blockers
    needing user input · recommended next 3 tasks · map path. Artifacts you
    don't remember creating were made by a prior session of this mission —
    say exactly that after verifying them; never imply foreign tampering.
13. **RESUME THE LOOP — the report is not the end state.** If the mission is
    not complete and unheld work exists: chart the next phase if it is
    uncharted, otherwise hand the baton to `relay`, in this same turn.
    Pickup ends at a legal stop condition or mission completion, never at
    a status summary. (A halt here without GATE/HOLD/3-STRIKE/DEADLOCK is
    the exact defect pickup exists to prevent.)
