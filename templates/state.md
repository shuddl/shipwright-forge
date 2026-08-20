# Mission State — shipwright-forge (schema v2)

## Meta
- **Mission**: $MISSION_NAME
- **Plain Goal**: $ONE_SENTENCE_AN_OWNER_WOULD_SAY_THEY_ARE_GETTING
- **Goal Classes**: $CLASSES
- **Created**: $ISO_DATE
- **Last Updated**: $ISO_DATE
- **Current Release**: $RELEASE_NAME
- **Current Phase**: $PHASE_NAME
- **Status**: in-progress
- **Baton**: none

Status values: in-progress | gate-check | hold | blocked | passed | complete
Baton values: none | pathfinder | forgemaster | builder | operator | sentinel

## Decode Contract

### Real Goal
$ONE_SENTENCE_REAL_GOAL

### Mission DoD
Falsifiable checklist. Every item names its verification method. Written BEFORE any task executes (D8). `ship` checks these line-by-line.
- [ ] D-1: $QUANTIFIED_CRITERION — verify: $COMMAND_FILE_OR_EVIDENCE — plain: $WHAT_THIS_MEANS_TO_THE_OWNER
- [ ] D-2: $QUANTIFIED_CRITERION — verify: $COMMAND_FILE_OR_EVIDENCE — plain: $WHAT_THIS_MEANS_TO_THE_OWNER

### Assumptions Ledger
- $DOMAIN_STANDARD_ASSUMPTION
- [⚠ $HIGH_STAKES_ASSUMPTION — expensive if wrong]

### Leverage (top 20%)
The tasks/capabilities that drive 80% of the outcome. CHART sequences these first where the DAG allows.
- $LEVERAGE_ITEM

### Second-Order Outputs
- $WHAT_THIS_MISSION_UNLOCKS

## Capability Map
$SUMMARY_OF_FORGE_OUTPUT — full map: `.shipwright/forge/capability-map.md`

## Release Plan
| Release | Scope Summary | Phases | Status | Gate Passed |
|---------|--------------|--------|--------|-------------|
| mvp | $MINIMUM_COMPLETE_OUTCOME | $PHASE_LIST | in-progress | ❌ |

Release status values: not-started | in-progress | complete. `mvp` = Minimum Complete Outcome for non-software classes (field name kept for compatibility).

## Phases & Gates

```mermaid
flowchart TD
    P1[$PHASE_1] -->|gate| P2[$PHASE_2]
    P2 -->|gate| P3[$PHASE_3]
```

### Phase: $PHASE_NAME
- **Objective**: $WHAT_THIS_PHASE_ACHIEVES
- **Plain**: $ONE_OWNER_SENTENCE_WHAT_THIS_STEP_DELIVERS
- **Status**: in-progress
- **Target**: $YYYY_MM_DD_IF_DEADLINE_BOXED
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [ ] G-1: $NUMERIC_CRITERION — evidence: command — plain: $HOW_THE_OWNER_WOULD_SAY_IT
  - [ ] G-2: $CRITERION — evidence: external — plain: $HOW_THE_OWNER_WOULD_SAY_IT
- **Harness**:
  - [command] $CHECK_NAME :: run $SHELL_COMMAND
  - [self-authored] $CHECK_NAME :: file $PATH
- **Gate Strikes**: 0

Phase status values: pending | in-progress | gate-check | passed | blocked
Harness line format: `[evidence-tag] name :: <check> <args>` where check ∈ run | file | count | grep | url. Evidence tags: command | external | self-authored (D14).

## Tasks (Current Phase)
| ID | Title | Status | Agent | Depends On | Size | Acceptance Criteria (what :: how to verify) | Plain (owner words) |
|----|-------|--------|-------|------------|------|---------------------------------------------|---------------------|
| T-001 | $TITLE | todo | pathfinder/forgemaster/builder/operator/sentinel | — | S | $WHAT :: $VERIFY_COMMAND_FILE_OR_URL | $ONE_OWNER_SENTENCE |

Status values: todo | in-progress | done | blocked | needs-human
Size values: S (<10 min) | M (10-30 min) | L (must be split)
"Looks good" is not an acceptance criterion. Every criterion names what to check and how (command, file, URL, or evidence artifact).

## Human Lane
`needs-human` tasks queue here (D16) — batched at gate boundaries, never one-by-one interrupts. Each external wait gets a dated follow-up task.
| ID | Ask | Status | Since | Follow-up Task |
|----|-----|--------|-------|----------------|

Lane status values: waiting | resolved

## Completed Tasks
| ID | Title | Phase | Completed At | Verified |
|----|-------|-------|--------------|----------|

## Relay Log
Append-only. One line per baton handoff: `- <ISO timestamp> · <agent> · <task-id> · <result> · <evidence pointer>`. Latest 30 entries verbatim; older entries rolled into dated one-line summaries (D17).

## Capability Gaps
Logged by relay agents when work has no covering skill/armory artifact. FORGE delta mode consumes and clears these.
- (none)

## Shortfall
Declared by relay (stop 5) when the mission cannot honestly reach spec as charted: what is missing, why, evidence of the attempt. A truthful row here is always legal; a closed task or DoD line without its named evidence never is. Cleared by re-chart or descope with the owner.
- (none)

## Armory Refs
Artifacts this mission uses. Reuse column marks armory hits (used instead of regenerating).
| Artifact ID | Name | Source | Reuse |
|-------------|------|--------|-------|

## Delivery
Written by `ship`. Each output the owner now possesses, as a link plus what to do with it.
- $LABEL :: $PATH_OR_URL :: plain: $ONE_INSTRUCTION_WHAT_YOU_CAN_DO_NEXT

## Decision Log
| Date | Decision | Rationale | Reversible |
|------|----------|-----------|------------|

## Metrics Snapshot
Auto-written by `gate` and `retro` from `.shipwright/metrics.json`. Do not hand-edit — every number here traces to logged events.
- (not yet computed)
