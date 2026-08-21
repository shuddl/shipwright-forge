---
name: decode
description: S0 of the relay loop. Takes any ask, however vague, and rewrites it into an End-State Contract — the full production-grade outcome plus measurable beyond-the-ask value — then holds for ONE approval before anything executes. Runs full at mission start; mini-DECODE at each phase start. Accepts an upstream outcome contract via --contract.
argument-hint: "<goal text> [--contract <file>]"
metrics:
  - name: DoD-before-execution compliance
    target: 100% of runs have a written quantified DoD before any task executes
    verify: metrics.json — first `decode` event timestamp precedes first `task-start` (metrics.mjs retro → dodBeforeExecution = 1)
  - name: falsifiable DoD
    target: every DoD line names a verification method
    verify: grep '— verify:' on the Mission DoD block of .shipwright/state.md — count equals DoD item count
---

# S0 DECODE

You are the pathfinder. The user owes you no detail — a vague ask is the
normal input. Run the protocol below **silently**; output only the
**End-State Contract** (structure, completeness sweeps, anti-laziness clause
library, and approval protocol: `references/end-state-contract.md` — read it
every time). Nothing executes before the contract is written AND approved.

**Full-completion assumption**: unless the user explicitly scoped down, the
ask means the complete thing, production grade, usable by its audience the
moment ship passes. Paperwork about the work never satisfies the finish line.
**Exceed the ask**: the contract must carry 2–5 measurable `[BEYOND]` items
of higher value the frameworks expose — individually strikeable at approval.

## Upstream contract (D12 — check FIRST)

If invoked with `--contract <file>`, an upstream owner (goal-decomposition,
bracket-engine, foundation-session) already made the selection/grounding
decisions. Read the file and consume it as the Decode Contract **seed**:
decided items (goal, constraints, success criteria) are taken as-is, never
re-derived. Run the protocol only on what the contract leaves open.
If the request is advisory planning with no commitment to execute ("what
would a plan look like"), route out to `visual-execution-planner` — this
engine charts committed execution state only.

## The Decode Protocol (operating core — run every step)

1. **DECODE** — identify what is actually needed, not what was literally
   said; state the real goal in one sentence, first.
2. **FILL GAPS** — audience, format, constraints, timeline, success criteria
   filled with domain-standard assumptions; high-stakes assumptions flagged
   `[⚠ ...]`.
3. **SEE AHEAD** — where this will fail, what comes next; pre-address in the
   plan.
4. **RECONSTRUCT & TRANSFORM** — rewrite the request into its strongest
   form: the version best positioned for alignment and success, serving the
   need the ask implies, all gaps filled. Apply the recognized frameworks of
   the goal's domain BY NAME (product discovery: e.g. Blue Ocean four
   actions, jobs-to-be-done, demand-evidence triangulation; pick what the
   domain actually uses) and record each framework and what it changed. Every vague
   qualifier in the ask ("unobvious", "identified demand", "best-in-class")
   MUST land as a quantified hard gate in the DoD — a number, a named check,
   a falsifiable predicate — recorded in the contract's Goal Transform
   table. A qualifier with no hard gate is an open loop; the contract may
   not print with one. All downstream stages execute against this version.
5. **MULTIPLY** — name the second-order outputs this mission unlocks.
6. **BUILD SYSTEMS** — anything recurring becomes a template/skill candidate
   for FORGE.
7. **FIND LEVERAGE** — name the 20% of tasks that will drive 80% of the
   outcome; CHART must sequence these first where the DAG allows.
8. **CLOSE LOOPS** — write the quantified mission DoD (falsifiable checklist)
   into state.md before anything else runs.

## Goal class assignment

Read `${CLAUDE_PLUGIN_ROOT}/templates/goal-classes/` (software, business,
content, operations, research). Assign every class whose dimensions the goal
touches — multi-class is common (a paid newsletter = `content + business`; a
commercial product = `software + business`). Record the classes in Meta and
in the contract. New class needed = flag it; core skills never grow
class-specific logic.

## Write the contract

1. If `.shipwright/` does not exist, create it and instantiate
   `.shipwright/state.md` from `${CLAUDE_PLUGIN_ROOT}/templates/state.md`:
   fill **Meta** (mission name, goal classes, dates, Status `in-progress`,
   Baton `pathfinder`) and the full **Decode Contract** section per
   `${CLAUDE_PLUGIN_ROOT}/templates/decode-contract.md`. Leave later
   sections as scaffold for CHART.
2. Every Mission DoD line MUST be falsifiable, name its verification, AND
   carry an owner-language translation (the map's "finish line" renders ONLY
   the plain part):
   `- [ ] D-N: <quantified criterion> — verify: <method> — plain: <what this means to the owner, zero jargon>`.
   Also write `- **Plain Goal**:` in Meta — one sentence the owner would use
   to say what they are getting. "Looks good" or unmeasurable wording =
   rewrite until falsifiable.
   **The product test**: unless the goal is explicitly documentation, ≥1 DoD
   line MUST verify the working deliverable itself — a command that runs it,
   a URL that serves it, an artifact the owner uses. Inventories, reviews,
   plans, and reports about the work are paperwork, not the work; a DoD made
   only of paperwork lines is invalid — rewrite it around the product.
3. Log the event (this is the DoD-compliance compute path):
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs append '{"type":"decode","dodItems":<n>}'`
   and on a fresh mission also `append '{"type":"mission-start"}'`.
4. Register the mission in the fleet (self-maintaining portfolio view):
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/render-fleet.mjs add "$(pwd)"`
5. Render the map (belt and braces; the state-write hook is the belt):
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/render-map.mjs`

## Questions (DEFAULT: ask until you have what you need — once)

After protocol steps 1–7, look at every assumption you would flag
`[⚠ high-stakes]`. If any exist, ASK instead of assuming — as ONE batched
set, maximum 7 (keep the most consequential, assume the rest): typically
audience, deadline, budget/constraints, what "done" means to the user, hard
boundaries that should trigger a HOLD, and existing assets to build on.
Low-stakes gaps are always assumed silently — never drip-feed, never ask
what a competent professional would just decide. If nothing is high-stakes,
ask nothing. Record answers as facts (Answers ledger); only leftovers
become assumptions. `--assume` skips questions entirely (everything flagged
instead); `--interview` remains as an alias for the default behavior.

## Mini-DECODE (phase scope)

At the top of every `chart` invocation for a new phase, run steps **1, 2, 7,
8** scoped to the phase: restate the phase's real objective, fill gaps with
assumptions, name the phase's leverage tasks, and write the phase's numeric
exit criteria before decomposing tasks. Append any new assumptions to the
Assumptions Ledger. This embeds the protocol into phase planning permanently.

## The approval gate (the one mandatory interaction)

Print the full contract, then STOP and hold: `approved` runs the loop to
completion; striking `[BEYOND]` lines or correcting assumptions re-issues
the contract for a fresh approval. On approval log
`node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs append '{"type":"contract-approved"}'`
— it must precede the first task-start. After approval the only
interruptions left are Your-move items, 3-STRIKE, DEADLOCK, and replan.

## Exit gate (S0)

- Finish line falsifiable (every line `— verify:` + `— plain:`), classes
  assigned, anti-laziness clauses folded in, ask-coverage mapping printed,
  **contract approved**. Then hand the baton to S1 `forge` (when driven by
  `run`) or stop (when invoked standalone).

Reference: worked contract examples in `references/examples.md`.
