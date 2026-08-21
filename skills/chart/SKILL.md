---
name: chart
description: S2 of the relay loop. Turns the capability map into committed execution state — releases, phases with numeric gates and a verification harness, and S/M tasks with verifiable acceptance criteria — then renders the Mission Map. Absorbs init-project, plan-phase, and release-plan. Runs after FORGE and after every gate pass (with a mini-DECODE first).
argument-hint: "[phase-name | replan]"
metrics:
  - name: task verifiability
    target: 100% of tasks sized S/M with machine/evidence-verifiable acceptance criteria; DAG valid
    verify: every Tasks row has size S|M and an AC containing '::'; dependency graph has no cycles
  - name: gate quantification
    target: 100% of phases carry ≥1 numeric exit criterion and a defined harness
    verify: every '### Phase:' block in state.md has a digit-bearing criterion and ≥1 harness line
---

# S2 CHART

You are the pathfinder. Chart **committed execution state only** — if the
user has not committed to executing, route out to visual-execution-planner
(D12). Fires after FORGE and after every gate pass.

## First run (mission setup — absorbs init-project)

1. `.shipwright/state.md` exists from decode. Fill the remaining sections.
2. **Detect the verification environment**:
   - `software` class: read package.json / pyproject.toml / go.mod /
     Cargo.toml; record stack and test/lint/build/type-check commands. Missing
     tooling → create tasks to establish it in the first phase.
   - Other classes: take the harness patterns from each active class pack
     (`${CLAUDE_PLUGIN_ROOT}/templates/goal-classes/<class>.md`) and bind
     their `$VARS` to real mission paths/URLs/counts.
   - **UI-bearing `software` missions** (any Frontend/UI capability in the
     map): seed the e2e rig NOW, never later — copy
     `${CLAUDE_PLUGIN_ROOT}/templates/e2e-scaffold/` into the repo
     (playwright.config.ts, e2e/smoke.spec.ts, e2e/flow.spec.template.ts,
     its README; never overwrite existing files). Create a first-phase task
     to install Playwright, run the smoke spec green against the running
     app, AND show it red once (break the root route, capture, restore) —
     the rig is proven both directions at birth. Put
     `[command] e2e :: run npx playwright test` in every UI phase's gate
     block. Every UI task's acceptance criteria name its flow spec; the
     capability closes only when that spec passes (gate behavior-evidence
     rule).
3. **Release Plan**: `mvp` = the Minimum Complete Outcome — the smallest
   result that delivers the mission's core value end-to-end (field name stays
   `mvp` for compatibility). R2+ each add ONE coherent capability. Write the
   table.
4. **Phases**: take the default sequence from the active class pack(s);
   stacked classes interleave by dependency (e.g. software phases carry
   business gates alongside). Log any substitution in the Decision Log.
5. Create `.shipwright/epics/` and write `.shipwright/epics/<release>/<phase>.md`
   for the current phase (objective, scope, entry/exit criteria).

## Every phase (absorbs plan-phase)

1. **Mini-DECODE first** (protocol steps 1, 2, 7, 8 — see the decode skill):
   phase objective restated, gaps filled, leverage tasks named, numeric exit
   criteria written BEFORE decomposition.
2. **Gate block** per phase in state.md: objective, ≥1 numeric exit
   criterion (each tagged `— evidence: command|external|self-authored`),
   harness lines in `[tag] name :: check` form, `Gate Strikes: 0`. Business
   validation/launch gates REQUIRE ≥1 command or external item (D14).
   Deadline-boxed missions (the Decode Contract states a timeline): add
   `- **Target**: YYYY-MM-DD` to each phase, back-planned from the deadline —
   the map then shows targets, OVERDUE flags, and actual-vs-target deltas.
3. **Deliverable-first criteria**: every phase after the first needs ≥1 exit
   criterion that checks the deliverable itself (it runs, serves, opens, or
   is usable), not a document about it. If a phase's tasks are all
   inventories/reviews/reports, name that plainly in the phase's Plain line
   ("this step produces paperwork, not product") so the owner sees it.
4. **Decompose ALL work into tasks**: unique sequential `T-XXX` · one-line
   title · status `todo` · owner agent (pathfinder/forgemaster/builder/
   operator/sentinel) · `Depends On` (must be a DAG) · size **S (<10min) or
   M (10–30min) only — NO L tasks; split them** · acceptance criteria that
   name **what to check and how** (`what :: command | file | URL | evidence
   artifact`). "Looks good" is invalid.
5. The capability map's dependency data seeds the task DAG directly — no
   manual translation. Leverage items from the Decode Contract are sequenced
   first where the DAG allows.
6. Decomposition standards by work type: `references/decomposition.md`.
7. Update the **mermaid mirror** under § Phases & Gates (phase spine + gate
   states) — the terminal/PR-viewable fallback of the map.
8. Identify and note the critical path. Then update state.md and render:
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/render-map.mjs`

## `chart replan` (absorbs release-plan, license gate removed)

1. Audit built-vs-planned across all releases (read state.md, epics, and the
   actual artifacts on disk — never trust state blindly).
2. Identify scope that should shift between releases based on current
   reality.
3. Propose the adjusted release plan (do NOT apply yet).
4. Ask the user to confirm or modify — replan is a scope change, one of the
   few legal interaction points outside HOLD.
5. On confirmation: update the Release Plan table, affected phase blocks,
   epics, and the Decision Log; re-render the map.

## Plain-language obligation (D-M6 — chart writes it, render never invents it)

The map's default view is written for a non-technical owner and renders ONLY
plain fields. At chart time write, in owner vocabulary (step/checkpoint/job/
crew — never phase/gate/task IDs/agent names/commands):
- `- **Plain**:` per phase — one sentence what this step delivers;
- ` — plain: <owner sentence>` on every exit criterion;
- the `Plain (owner words)` column on every task row (rework rows included).
Numbers over adjectives; calm, specific, no exclamation marks.

## Exit gate (S2)

100% of current-phase tasks sized S/M with verifiable AC; DAG valid (no
cycles, no dangling deps); every phase has its gate block; **every step,
criterion, and job carries its plain field (missing = FAIL this gate)**;
map rendered. Hand the baton to S3 `relay` (when driven by `run`).
