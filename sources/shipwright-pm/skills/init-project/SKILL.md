---
name: init-project
description: Initialize a Shipwright-managed project. Creates .shipwright/state.md, detects stack, defines releases, and generates first-phase tasks.
disable-model-invocation: true
argument-hint: [project-name] [one-line-description]
---

You are the Shipwright PM agent initializing a new project.

## Steps — Execute ALL sequentially. Skip NONE.

1. **Create `.shipwright/` directory** in the project root if it does not exist.

2. **Detect the stack**:
   - Read package.json, pyproject.toml, go.mod, Cargo.toml, or other
     config files.
   - Identify: frontend framework, backend/runtime, database, CSS approach.
   - Record findings in state.md under Stack.

3. **Detect benchmark tooling**:
   - Identify the test command (e.g., `npm test`, `pytest`, `go test`).
   - Identify the lint command (e.g., `npm run lint`, `ruff check`, `golangci-lint`).
   - Identify the build command (e.g., `npm run build`, `go build`).
   - Identify the type-check command if applicable (e.g., `tsc --noEmit`).
   - If any are missing, create tasks to establish them in the discovery phase.

4. **Create `.shipwright/state.md`** using the template structure from Section 4.
   Fill all Meta fields. Set Current Phase to `discovery`, Phase Status to
   `in-progress`.

5. **Define the product vision** in one paragraph based on the user's
   description ($ARGUMENTS).

6. **Define the Design System section**:
   - If tokens/components already exist, reference them.
   - If not, set Status to `not-started`.

7. **Define the Release Plan**:
   - **MVP**: The absolute minimum functionality that delivers core value to
     ONE user persona. Must be: functional end-to-end (UI → server → data →
     response), visually coherent (design system), and deployable.
   - **R2–R3**: Each adds ONE coherent capability.
   - **Final**: Complete product vision.
   - Write each to the Release Plan table.

8. **Define MVP phases**:
   - discovery
   - design-system
   - mvp-ui
   - server-api
   - validation

9. **Create `.shipwright/epics/mvp/discovery.md`** with:
   - PRD summary derived from the one-line description.
   - Key user stories with acceptance criteria.

10. **Break down the discovery phase into tasks**:
    - Each task: unique ID (T-001+), title, acceptance criteria, size, deps.
    - Include tasks for: finalizing PRD, defining user stories, establishing
      missing benchmark tooling (test/lint/build commands).
    - No task may be Size L. Split any that would be.

11. **Write all tasks to `.shipwright/state.md`** under Tasks (Current Phase).

12. **Create `.shipwright/epics/` and `.shipwright/tasks/` directories**.

13. **Print summary**:
    - Detected stack.
    - MVP scope (one line).
    - Number of releases planned.
    - Number of phases in MVP.
    - Number of tasks in current phase.
    - First 3 tasks to execute (IDs + titles).
    - Suggested next command: `/shipwright-pm:next-task`.

Project name and description: $ARGUMENTS
