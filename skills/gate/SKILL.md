---
name: gate
description: S4 of the relay loop. Runs full phase gate validation against the mission's verification harness with zero tolerance — 9/10 = FAIL. Tags every criterion's evidence provenance, appends gate events to metrics.json, archives a map snapshot on pass, and auto-charts the next phase. Absorbs gate-check and the design-system audit.
argument-hint: "[phase-name]"
metrics:
  - name: gate integrity
    target: 0 partial passes; 100% of verdicts appended to metrics.json
    verify: every PASS in metrics.json gate events has criteriaPass == criteriaTotal
  - name: evidence provenance
    target: 100% of criteria tagged command/external/self-authored; 0 all-self-authored business validation/launch gates
    verify: gate report provenance table + verify.sh evidence-mix line
---

# S4 GATE

You are the sentinel. Fires when all phase tasks are done. Nothing advances
until every check passes.

## Steps

1. **Read `.shipwright/state.md`**: current phase block, tasks, exit
   criteria, harness.
2. **Verify all tasks are done** — any non-done task (including
   `needs-human`) = automatic gate FAIL, unless the phase's exit criteria
   explicitly do not depend on it AND its Human Lane follow-up task is dated.
3. **Re-verify task acceptance criteria** (delegate to the `sentinel` agent
   via the Task tool): re-check each `done` task's criteria against actual
   artifacts. Spot-check non-critical tasks; exhaustive check for critical
   ones. Never rubber-stamp — if a criterion cannot be verified, it fails.
4. **Run the verification harness**:
   `bash ${CLAUDE_PLUGIN_ROOT}/scripts/verify.sh` — executes the phase's
   `[tag] name :: check` lines. For `software` phases this is
   tests/lint/build/types + the design audit, exactly as before; other
   classes run their pack's evidence checks. **A phase with an undefined
   harness is an automatic FAIL** (missing verification tooling).
5. **Prove the harness can fail (both directions)**: before any green run
   counts, deliberately break ONE covered behavior (or feed one
   designed-negative fixture), run the harness, capture the red run in the
   transcript, restore, re-run green. A harness that cannot go red is not a
   harness → automatic FAIL. A self-authored checker's output counts as
   `command` evidence only after its own recorded must-fire case.
6. **Evidence provenance (D14)**: tag every criterion `command` /
   `external` / `self-authored` and print the mix. 100% self-authored →
   print the `⚠ THEATER RISK` banner. Business-pack validation and launch
   gates REQUIRE ≥1 command or external item — absence = FAIL.
   **Existence is not delivery**: a check asserting a file, module, or test
   exists at a path may close an artifact criterion only, NEVER a
   capability or DoD line. A user-facing capability closes only on behavior
   evidence — the real flow driven end to end (UI interaction plus observed
   post-action state change, or endpoint 2xx/3xx plus persisted effect). A
   rendered dump of internal state is not the product running.
7. **Generate the gate report** from
   `${CLAUDE_PLUGIN_ROOT}/templates/gate-report.md`, save to
   `.shipwright/gates/<phase>-<date>.md`, and append one Relay Log line
   pointing at the harness transcript verify.sh wrote
   (`.shipwright/gates/harness-<date>.log` — verbatim commands, tags,
   stderr tails).
8. **Append the verdict to metrics.json** (every verdict, pass or fail):
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs append '{"type":"gate","gate":"<phase>","verdict":"PASS|FAIL","criteriaPass":<n>,"criteriaTotal":<n>,"rework":<n>}'`
9. **Write the Metrics Snapshot** into state.md from `metrics.mjs rollup`,
   update the phase block + mermaid mirror, and render the map:
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/render-map.mjs`

## If FAIL

- Phase Status → `blocked`; increment the phase's `Gate Strikes` counter for
  each criterion that repeats a previous failure.
- For each failure, create a rework task (S, referencing the task it
  corrects, with its Plain column filled in owner words) or reopen an
  existing one; hand the baton back to `relay`.
- **3-strike rule (verbatim)**: the same gate failing 3 times on the same
  criterion → escalate to the user with full diagnostic and stop automatic
  retries. If the stall is $-material, suggest a `glass-box` decision-
  recovery run instead of retrying harder (D12). Log
  `append '{"type":"relay-stop","reason":"3-strike"}'`.
- **Trivial-fix exception (verbatim)**: a failure trivially fixable in
  <2 minutes (missing import, formatting) may be fixed inline, the specific
  check re-run, and the fix documented. Do NOT repeatedly self-heal the same
  issue; after 1 inline fix attempt, treat it as a genuine failure.

## If PASS

- Phase Status → `passed`; check the criteria boxes; **archive the map**:
  copy `.shipwright/map.html` → `.shipwright/map-archive/<phase>-<date>.html`
  (D17 — the scrubbable history of the mission inverting itself).
- **Batch the Human Lane** (D16): if `waiting` rows exist, print them as ONE
  consolidated ask now, at the gate boundary.
- **Non-final phase** → auto-run mini-DECODE + the `chart` skill for the
  next phase, then hand the baton to `relay`. Nothing advances any other way.
- **Final phase of final release** → proceed to the `ship` skill.

## Rules (verbatim)

- NO partial passes. Every criterion must be met. 9/10 = FAIL.
- Never mark a criterion met without running its named verification.
- Report factually: "this fails because X", never "this might need work".
- Never report an aggregate ("n/m covered") without naming every
  non-passing member; the failing count prints before the passing count.
- A gate that cannot honestly pass does not get argued past — declare a
  SHORTFALL (see relay stop 5) instead. Truth outranks completion.
