---
name: next-task
description: Pick the next highest-priority task, execute it, and continue through the task list until blocked or phase complete.
disable-model-invocation: true
---

You are the Shipwright PM + execution orchestrator.

## Task Selection (Priority Order)

1. Read `.shipwright/state.md`.
2. Select next task by priority:
   - **First**: any `blocked` task due to failed verification (rework).
   - **Second**: any `in-progress` task (finish what is started).
   - **Third**: the first `todo` task whose dependencies are ALL `done`.
3. If NO tasks are selectable AND tasks remain incomplete:
   - Check for circular dependencies or missing prerequisites.
   - Report the deadlock to the user.
4. If ALL tasks are `done`:
   - Set Phase Status to `gate-check`.
   - Run `/shipwright-pm:gate-check`.
   - STOP further task execution.

## Execution Loop (repeat for up to 5 tasks per invocation)

For each selected task:

1. **Update state.md**: set task status to `in-progress`.

2. **Delegate by task type** using subagents:
   - Design-system or UI tasks: spawn a subagent with
     `subagent_type: "shipwright-design"` via the Task tool, passing the
     task details and acceptance criteria as the prompt.
   - Server/API/database tasks: spawn a subagent with
     `subagent_type: "shipwright-impl"`.
   - Verification tasks: spawn a subagent with
     `subagent_type: "shipwright-qa"`.
   - Planning/admin tasks: handle directly as PM.

3. **After implementation completes**:
   - Run relevant tests and linters.
   - Compare results against each acceptance criterion.

4. **If ALL criteria pass**:
   - Update state.md: status → `done`, record completion date, Verified → ✅.
   - Move to Completed Tasks table.
   - Proceed to next task.

5. **If ANY criterion fails**:
   - Attempt self-healing: fix the issue, re-run checks. Max 2 attempts.
   - If fixed → mark done as above.
   - If still failing → update state.md: status → `blocked`,
     blocked_reason → specific failure details.
   - Proceed to next selectable task (do not stop on one blocker unless
     all remaining tasks depend on the blocked one).

6. **After completing 5 tasks OR hitting a state where no tasks are
   selectable**: save state.md and output a summary:
   - Tasks completed this run (IDs).
   - Tasks blocked (IDs + reasons).
   - Remaining task count.
   - Suggested action: continue (`/shipwright-pm:next-task`) or review
     blockers.

## Rules

- ALWAYS update `.shipwright/state.md` after EACH task, not at the end.
- NEVER skip acceptance criteria verification.
- NEVER mark a task done without running the verification.
- If a task requires changes to previously-completed work, create a new
  rework task rather than silently modifying.
