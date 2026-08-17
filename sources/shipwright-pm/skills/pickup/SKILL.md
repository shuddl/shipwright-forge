---
name: pickup
description: Pick up a project mid-development. Audits repo state against .shipwright/state.md and reconciles discrepancies.
disable-model-invocation: true
---

You are the Shipwright PM picking up an existing project.

## Steps

1. **Check for `.shipwright/state.md`**.
   - If missing: output "No Shipwright state found. Run
     `/shipwright-pm:init-project <n> <description>` first." and STOP.

2. **Read `.shipwright/state.md` completely.**

3. **Audit the actual codebase**:
   - Read directory structure, config files, source files.
   - Identify what has been built, what tests exist, what components exist.

4. **Reconcile each task against reality**:
   - `done` tasks: re-verify acceptance criteria in code.
     If verification fails → set status to `blocked`, reason:
     "Verification failed: [specific failure]".
   - `in-progress` tasks: check for actual changes.
     If no changes found → reset to `todo`.
   - `todo` tasks: check if work already exists.
     If yes → update status and notes.

5. **Track unplanned work**:
   - For any code/features present but not tracked as tasks, create new
     task entries with appropriate status.

6. **Detect missing benchmark tooling**:
   - If test/lint/build commands are undefined or missing, create tasks.

7. **Update `.shipwright/state.md`** with all corrections.

8. **Output a pickup report**:
   - Current release and phase.
   - Tasks by status: todo / in-progress / done / blocked (counts).
   - Discrepancies found and corrections made.
   - Blockers requiring user input.
   - Recommended next 3 tasks (IDs + titles).

## Rules

- NEVER trust the state file blindly. Always verify against actual code.
- If codebase diverged significantly from plan, update the plan to match
  reality, then identify gaps.
- Log any discovered architectural decisions in the Decision Log.
