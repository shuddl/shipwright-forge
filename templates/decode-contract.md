# Decode Contract — $MISSION_NAME

> Produced by S0 `decode`. This section is written into `.shipwright/state.md` under
> `## Decode Contract` before ANY task executes (D8). The protocol runs silently;
> only this contract is output.

### Real Goal
$WHAT_IS_ACTUALLY_NEEDED_NOT_WHAT_WAS_LITERALLY_SAID — one sentence, stated first.

### Goal Classes
$CLASS_LIST (from templates/goal-classes/; multi-class allowed and common, e.g. `software + business`)

### Reconstructed Request
The request as an expert would have written it. All downstream stages execute against THIS version, not the raw input.

$EXPERT_REWRITE

### Mission DoD
Falsifiable, quantified checklist. Each line names its verification method.
- [ ] D-1: $CRITERION — verify: $METHOD
- [ ] D-2: $CRITERION — verify: $METHOD
- [ ] D-3: $CRITERION — verify: $METHOD

### Assumptions Ledger
Gaps filled with domain-standard assumptions. High-stakes assumptions flagged.
- Audience: $ASSUMED
- Format: $ASSUMED
- Constraints: $ASSUMED
- Timeline: $ASSUMED
- [⚠ $HIGH_STAKES_ASSUMPTION — flag: expensive if wrong]

### Failure Foresight
Where this will fail and what comes next — pre-addressed in the plan.
- $FAILURE_POINT → $PRE_ADDRESS

### Second-Order Outputs
What this mission unlocks beyond its literal deliverable.
- $MULTIPLIER

### System Candidates
Recurring work spotted during decode → template/skill candidates for FORGE.
- $RECURRING_THING → forge candidate

### Leverage (top 20%)
The 20% of tasks that drive 80% of the outcome. CHART must sequence these first where the DAG allows.
- $LEVERAGE_ITEM

### Upstream Contract
If invoked with `--contract <file>` (D12), the upstream outcome contract seeds this
document: decided items are consumed as-is, never re-derived. Source: $CONTRACT_PATH_OR_NONE
