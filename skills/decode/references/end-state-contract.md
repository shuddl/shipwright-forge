# The End-State Contract — doctrine

The user's surface is three moves: say anything, approve the contract,
answer "Your move" items. Everything else is the engine's job. The contract
is where a vague ask becomes an absolute, measurable, un-lazy definition of
the delivered world — written by the model, approved by the owner, enforced
by the gates.

## Contract structure (write in this order)

1. **The Ask** — the user's words, verbatim, one line.
2. **The Real Goal** — what is actually needed (Decode Protocol step 1).
3. **The End State** — the delivered world described as observable,
   measurable facts. Every line: `— verify:` + `— plain:`. Includes the
   completeness sweep for every active goal class (below). Present tense,
   as if standing in the finished world: "The site builds from a clean
   clone in one command", never "we will build".
4. **Beyond the Ask** — 2–5 items of higher value the mission can deliver
   because it is already in the territory (derived from Decode Protocol
   steps 3 SEE AHEAD, 5 MULTIPLY, 6 BUILD SYSTEMS, plus armory hits and
   class-pack dimensions the ask ignored). Each measurable, each tagged
   `[BEYOND]`, each individually strikeable at approval without weakening
   the rest. This is where the mission exceeds expectations — framed as
   leverage the frameworks expose, never as scope invented for its own sake.
5. **Anti-laziness clauses** — the checkable prohibitions (library below),
   merged into the finish line as normal DoD lines.
6. **Assumptions Ledger** — every gap filled with the strongest
   domain-standard assumption, high-stakes ones flagged `[⚠]`. Corrections
   happen at approval, not through interrogation.
7. **The Finish Line** — the merged Mission DoD: Ask coverage + End State +
   surviving [BEYOND] items + anti-laziness clauses. `ship` walks it
   line-by-line; any ❌ blocks completion.

## The full-completion assumption

Unless the user explicitly scopes DOWN ("just a draft", "only step one",
"documentation only"), every ask means: the complete thing, production
grade, usable by its intended audience the moment ship passes. Reviews,
plans, inventories, and reports are paperwork and never satisfy the finish
line by themselves (the product test). Partial delivery is a FAIL state,
not a smaller success.

## Completeness sweeps by class (fold into the End State)

- **software**: runs from a clean checkout with documented commands; full
  harness green (tests incl. failure-path tests, lint, build, types); no
  dead buttons or unreachable states; errors handled and surfaced, not
  swallowed; secrets/env documented; a deploy or run path the owner can
  execute; README current.
- **business**: every number traces to a source cell or evidence file;
  decisions recorded with rationale and revisit triggers; artifacts usable
  by a third party without the author present; ≥1 command/external evidence
  per validation gate (D14).
- **content**: assets in final sendable/publishable format, not outlines;
  consistent voice per the angle doc; repurposing entries filled;
  distribution surfaces staged with confirmations captured.
- **operations**: SOP executable by someone who didn't write it; pilot
  evidence from the real system; rollback stated; checklist counts = 100%.
- **research**: every claim cited; counter-evidence pass done; decision
  record with revisit trigger; sources reachable.

## Anti-laziness clause library (checkable forms — pick what applies)

- `no stub or filler paths ship — verify: grep -rnE "TOD[O]|FIXM[E]|HAC[K]|not implemented|coming soon" over shipped artifacts = 0 hits (bracketed so this clause never trips its own check)`
- `the deliverable is exercised end-to-end, not rendered — verify: run the real flow (command + assert output / drive the page + read post-action state)`
- `failure paths are proven, not assumed — verify: ≥N tests that feed bad input and assert the handled result`
- `no self-graded gates — verify: gate evidence mix shows ≥1 command or external item (D14)`
- `nothing "should work" — verify: every finish-line ✅ carries an executed evidence pointer`
- `no silent scope shrink — verify: every noun phrase in The Ask maps to a finish-line line (print the mapping in the contract)`
- `rework is visible — verify: metrics.json rework events, never silent edits to done work`

## Authorizations (what the one approval pre-authorizes)

The contract carries an **Authorizations** list so the loop never stops to
ask permission for routine, reversible work the approval already covers.
Default set (edit at approval like any other line):
- commits and pushes to feature branches of the mission's governed repo,
  and opening PRs (never direct pushes to main)
- local commands: tests, builds, linters, renders, file writes inside the
  mission directory
- registering artifacts in the armory and fleet
- $0 spend; no messages leave the machine
Anything NOT on the list still HOLDs (credentials, payment, publishing,
outbound contact, deletes outside the mission dir, spend). Relay checks
this list BEFORE creating a needs-human item: pre-authorized → just do it.

## The approval gate (the ONE mandatory interaction)

Print the contract in full, then STOP and hold for approval — this is a
declared interaction point, same class as HOLD. The prompt is exactly:

> **Approve this end state?** Reply `approved` to run to completion,
> strike any `[BEYOND]` line by number, or correct any assumption —
> I'll re-issue the contract with your edits.

- No execution before approval — log
  `metrics.mjs append '{"type":"contract-approved"}'` when it lands; the
  event must precede the first `task-start` (audit path, same as decode).
- Edits → re-issue the amended contract for a fresh approval (fast — only
  deltas restated).
- Approval covers the whole loop: after it, the only interruptions are
  Your-move items, 3-STRIKE, DEADLOCK, and replan confirmation.
- With `--contract <file>` from an upstream owner, the upstream decisions
  are consumed as-is; the approval gate still runs (the End State and
  [BEYOND] layers are new material the upstream doc didn't decide).
