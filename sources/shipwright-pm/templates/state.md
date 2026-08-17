# Shipwright Project State

## Meta
- **Project**: $PROJECT_NAME
- **Created**: $DATE
- **Last Updated**: $DATE
- **Stack**: $DETECTED_STACK
- **Current Release**: $RELEASE_NAME
- **Current Phase**: discovery | design-system | mvp-ui | server-api | validation | complete
- **Phase Status**: in-progress | gate-check | blocked | passed

## Vision
$ONE_PARAGRAPH_PRODUCT_VISION

## Design System
- **Status**: not-started | in-progress | complete
- **Tokens File**: $TOKENS_PATH
- **Component Library Path**: $COMPONENT_LIB_PATH
- **Components Defined**: $TOTAL_COUNT
- **Components Implemented**: $IMPL_COUNT
- **Components Tested**: $TEST_COUNT
- **Audit Status**: not-run | clean | violations-present

## Release Plan
| Release | Scope Summary | Phases | Status | Gate Passed |
|---------|--------------|--------|--------|-------------|
| MVP | $MVP_SCOPE | discovery → design-system → mvp-ui → server-api → validation | not-started | ❌ |
| R2 | $R2_SCOPE | plan → build → validate | not-started | ❌ |
| R3 | $R3_SCOPE | plan → build → validate | not-started | ❌ |
| Final | $FINAL_SCOPE | plan → build → validate → ship | not-started | ❌ |

## Current Phase Details
### Phase: $PHASE_NAME (Release: $RELEASE_NAME)
**Entry Criteria Met**: ✅ / ❌
**Exit Criteria**:
- [ ] $EXIT_CRITERION_1
- [ ] $EXIT_CRITERION_2
- [ ] $EXIT_CRITERION_3
- [ ] All tasks in this phase are done and verified
- [ ] Tests pass (`$TEST_COMMAND`)
- [ ] Lint clean (`$LINT_COMMAND`)
- [ ] Build succeeds (`$BUILD_COMMAND`)

## Tasks (Current Phase)
| ID | Title | Status | Agent | Depends On | Size | Acceptance Criteria |
|----|-------|--------|-------|------------|------|---------------------|
| T-001 | $TITLE | todo | pm/design/impl/qa | — | S/M | $TESTABLE_CRITERIA |

Status values: todo | in-progress | done | blocked
Size values: S (<10 min) | M (10-30 min) | L (must be split)

## Completed Tasks (Current Phase)
| ID | Title | Completed At | Verified |
|----|-------|-------------|----------|

## Blockers
(empty if none)
- [ ] $BLOCKER — Owner: $WHO — Since: $DATE — Impact: $WHAT_IT_BLOCKS

## Decision Log
| Date | Decision | Rationale | Reversible |
|------|----------|-----------|------------|
