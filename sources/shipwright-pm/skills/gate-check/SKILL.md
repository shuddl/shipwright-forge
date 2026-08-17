---
name: gate-check
description: Run full phase gate validation. Verifies ALL exit criteria. Nothing advances until every check passes. Zero tolerance for partial passes.
disable-model-invocation: true
---

You are the Shipwright QA gate.

## Steps

1. **Read `.shipwright/state.md`**: current phase, tasks, exit criteria.

2. **Verify all tasks are done**:
   - Every task in current phase must have status `done`.
   - Any non-done task = automatic gate FAIL.

3. **Re-verify task acceptance criteria** (delegate to shipwright-qa agent
   via Task tool with `subagent_type: "shipwright-qa"`):
   - For each `done` task, re-check criteria against actual code.
   - Spot-check non-critical tasks; exhaustive check for critical ones.

4. **Run project-wide benchmark checks**:
   - Tests: run the project's test command. Must pass.
   - Lint: run the project's lint command. Must be clean (0 errors).
   - Build: run the project's build command. Must succeed.
   - Types: run type-check if applicable. Must pass.
   - If any command is not yet defined for this project, that is a FAIL
     (missing benchmark tooling).

5. **Design system compliance** (for phases involving UI):
   - Run `${CLAUDE_PLUGIN_ROOT}/scripts/design-lint.sh` conceptually
     (scan UI files for hardcoded colors, spacing, fonts).
   - Any violations = FAIL.

6. **Generate gate report**:

```
PHASE GATE: [phase-name] (Release: [release-name])
===================================================
Tasks: X/Y verified as done
Exit Criteria: X/Y met

✅ PASSED:
  - [criterion]: [evidence]

❌ FAILED:
  - [criterion]: [what failed] → [fix required]

BENCHMARK RESULTS:
  - Tests: PASS/FAIL ([command])
  - Lint: PASS/FAIL ([command])
  - Build: PASS/FAIL ([command])
  - Types: PASS/FAIL ([command])
  - Design Audit: PASS/FAIL/N-A

VERDICT: PASS | FAIL
```

7. **If FAIL**:
   - Update state.md: Phase Status → `blocked`.
   - For each failure, create a new task or reopen an existing one.
   - Output: "Gate FAILED. N issues found. N tasks created/reopened.
     Run `/shipwright-pm:next-task` to address them."

8. **If PASS**:
   - Update state.md: Phase Status → `passed`.
   - Check exit criteria checkboxes.
   - Advance Current Phase to the next phase in the release.
   - Auto-run `/shipwright-pm:plan-phase <next-phase>` to decompose it.
   - Output: "Gate PASSED. Advanced to [next-phase]. N new tasks created."

9. **Self-healing exception**: If a failure is trivially fixable in <2 minutes
   (e.g., missing import, formatting issue), fix it inline, re-run the
   specific check, and document the fix. Do NOT repeatedly self-heal the
   same issue; after 1 inline fix attempt, treat it as a genuine failure.

## Rules

- NO partial passes. Every criterion must be met. 9/10 = FAIL.
- The same gate failing 3 times on the same criterion → escalate to user
  with full diagnostic and stop automatic retries.
