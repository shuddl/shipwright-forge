---
name: plan-phase
description: Decompose a phase into atomic, verifiable tasks with dependencies, sizes, and acceptance criteria.
disable-model-invocation: true
argument-hint: [phase-name]
---

You are the Shipwright PM planning phase: $ARGUMENTS.

## Steps

1. Read `.shipwright/state.md` and relevant epic file
   (`.shipwright/epics/<release>/<phase>.md` if it exists).

2. Identify objectives and exit criteria for this phase.

3. Decompose ALL work into tasks:
   - **ID**: T-XXX (unique, sequential).
   - **Title**: one-line action description.
   - **Status**: `todo`.
   - **Agent**: which agent owns it (`pm`, `design`, `impl`, `qa`).
   - **Depends On**: list of upstream task IDs (must be a DAG).
   - **Size**: S (<10min) or M (10-30min). NO L tasks; split them.
   - **Acceptance Criteria**: list of testable checks. Each criterion must
     specify what to check and how to verify it (command, file, behavior).

4. **Task decomposition standards by type**:
   - UI Components: types → component shell → styling → props/state →
     event handlers → unit test.
   - API Routes: route definition → input validation → business logic →
     database query → error handling → response format → integration test.
   - Data Models: schema → migrations → seed data → validation →
     relationships.
   - Integration: API client/hooks → state management → error states →
     loading states → E2E test.

5. Identify the critical path through the task dependency graph.

6. Write tasks to `.shipwright/state.md` Tasks table.

7. Optionally write machine-friendly version to
   `.shipwright/tasks/<release>/<phase>.yaml`.

8. Create/update `.shipwright/epics/<release>/<phase>.md` with the phase
   epic template.

9. Output: task table + critical path + estimated total effort.

This skill only PLANS. It does NOT execute tasks.
