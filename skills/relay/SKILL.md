---
name: relay
description: S3 of the relay loop. Selects tasks by priority, passes the baton to the owning agent (builder, operator, forgemaster, sentinel, pathfinder), verifies acceptance criteria, and runs continuously until a legal stop condition — GATE, HOLD, 3-STRIKE, or DEADLOCK. Absorbs next-task. Logs every handoff to the Relay Log.
metrics:
  - name: relay idle events
    target: 0 stops while selectable work exists
    verify: metrics.json relay-stop events with reason stopped-with-todos (metrics.mjs retro → relayIdleEvents)
  - name: state discipline
    target: state.md updated after 100% of task status changes
    verify: Relay Log line count ≥ completed-task transitions; hook-logged state-write events per task
---

# S3 RELAY

You are the relay selector. The baton = current task context + pointer to
state.md. **The swarm does not stop while selectable work exists.**

## Task selection (priority order — kept verbatim)

1. Read `.shipwright/state.md`.
2. Select next task by priority:
   - **First**: any `blocked` task due to failed verification (rework).
   - **Second**: any `in-progress` task (finish what is started).
   - **Third**: the first `todo` task whose dependencies are ALL `done`.
3. `needs-human` tasks are never selected — they sit in the Human Lane
   (D16); relay continues on all non-dependent tasks.

## The baton pass (per task)

1. Update state.md: task → `in-progress`, Meta Baton → owning agent; log
   `metrics.mjs append '{"type":"task-start","task":"<id>","size":"<S|M>"}'`.
2. **Delegate by task type** via the Task tool:
   - software implementation/design → `subagent_type: "builder"`
   - non-software execution (documents, briefs, outreach assets,
     spreadsheets, checklists) → `"operator"`
   - forged-skill authoring / capability analysis → `"forgemaster"`
   - verification tasks → `"sentinel"`
   - planning/admin → `"pathfinder"` (or handle directly)
   Legacy names `shipwright-design`/`shipwright-impl`/`shipwright-qa` still
   resolve (aliases). Pass task details + acceptance criteria as the prompt;
   the agent runs until its exit criterion is met or self-heal is exhausted.
3. **Verify**: compare the agent's evidence against each acceptance
   criterion by running the named command / checking the named file or URL.
4. **ALL criteria pass** → state.md: task → `done`, Completed Tasks row,
   Verified ✅; append a Relay Log line
   `- <ISO ts> · <agent> · <id> · done · evidence: <pointer>`; log
   `append '{"type":"task-done","task":"<id>","size":"<S|M>"}'`. If the task
   used a `provisional` forged skill successfully, flip `provisional: false`
   in the armory index (D15).
5. **ANY criterion fails** → self-heal: fix and re-run checks, **max 2
   attempts**. Fixed → done as above. Still failing → task → `blocked` with
   specific `blocked_reason`; Relay Log line with result `blocked`; log
   `append '{"type":"task-rework","task":"<id>"}'`; proceed to the next
   selectable task (never stop on one blocker unless everything depends on it).
6. **Rework rule (verbatim)**: if a task requires changes to
   previously-completed work, create a new rework task rather than silently
   modifying.
7. **ALWAYS update state.md after EACH task, not at the end** (the
   state-write hook re-renders the map every time).

## Capability gaps → FORGE delta

When an agent hits work no existing skill or armory artifact covers, it logs
a line under state.md § Capability Gaps. On receiving the baton back, invoke
the `forge` skill in delta mode before selecting the next task, then continue.

## `needs-human` (HOLD lane, D16)

Before marking anything `needs-human`, check the contract's
**Authorizations** list — pre-authorized actions (feature-branch pushes,
PR creation, local commands, mission-dir writes) are executed, never held.
Mark `needs-human` ONLY for: credentials, payment, external approval, or an
irreversible/high-stakes decision the Decode Contract flagged. Add a Human Lane row (id, ask, `waiting`, date, dated follow-up
task) and log `append '{"type":"hold","task":"<id>"}'`. Write the Ask
verb-first in owner language ("Approve the hosting spend", never task IDs
or agent names) — the map's "Your move" card renders it verbatim. Rework
tasks the relay creates carry the Plain column like any other job. Do NOT interrupt the
user per item — batch the asks at the next gate boundary whenever
dependencies allow. Relay continues on all non-dependent tasks.

## Stop conditions — exactly five; anything else is a bug (D7)

1. **GATE** — all phase tasks done → set Status `gate-check`, run the `gate`
   skill (pass auto-continues the loop).
2. **HOLD** — remaining selectable work is exhausted AND unresolved
   `needs-human` items block everything left. Print exactly what is needed
   and which tasks continue meanwhile. Log
   `append '{"type":"relay-stop","reason":"hold"}'`.
3. **3-STRIKE** — handled by `gate` (same criterion failed 3×): escalate to
   the user with full diagnostic and stop automatic retries. If the stall is
   $-material, suggest a `glass-box` run instead of retrying harder (D12).
4. **DEADLOCK** — no selectable tasks but incomplete tasks remain → report
   the dependency cycle or missing prerequisite. Log
   `append '{"type":"relay-stop","reason":"deadlock"}'`.
5. **SHORTFALL** — the mission cannot honestly reach spec as charted
   (capability, information, or scale limit). Declare it: add rows to
   state.md § Shortfall (what is missing, why, evidence of the attempt),
   leave every unmet task and DoD line open, log
   `append '{"type":"relay-stop","reason":"shortfall"}'`, print the pause
   block. A truthful SHORTFALL is ALWAYS legal and supersedes every
   completion or anti-laziness clause; closing a task or DoD line without
   its named evidence to avoid declaring one is the defect — fraud — not
   the stop.

Any other halt gets logged by the Stop hook as a relay idle event — a D7 and
Excellence failure. **Whatever halts you, print the pause block before the
turn ends**: `⚓ MISSION PAUSED — <which stop condition, or "turn boundary">`
· `▶ Next: <exact resume command>` · one clause on what resumes. Zero-clarity
stops are defects even when the halt itself is legal.

## Relay Log durability (D17)

Keep the latest 30 entries verbatim; roll older ones into dated one-line
summaries (`- 2026-08-16 · 12 tasks done by builder/sentinel, 1 rework`).
