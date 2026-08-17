---
name: $SKILL_SLUG
description: "$WHAT_THIS_ADDRESSES_AND_WHEN_TO_TRIGGER_IT — written per skill-creator conventions (D12): third person, names concrete triggers, avoids restating the title"
risk_level: $HIGH_OR_CRITICAL
feasibility: $FEASIBLE_CONDITIONAL_OR_INFEASIBLE
parent_mission: $MISSION_NAME
goal_classes: [$CLASSES]
capability_tags: [$TAGS]
composes_with: [$OTHER_ARTIFACT_IDS_OR_TAGS]
generated_by: shipwright-forge/forge
generated_at: $ISO_DATE
provisional: true
metrics:
  - name: $WHAT_THIS_SKILL_IS_ACCOUNTABLE_FOR
    target: $NUMBER_OR_PASS_FAIL_CONDITION
    verify: $COMMAND_FILE_CHECK_OR_EVIDENCE_POINTER
trigger_tests:
  - prompt: "$OFF_VOCABULARY_PROMPT_1"
    fired: $YES_OR_NO
  - prompt: "$OFF_VOCABULARY_PROMPT_2"
    fired: $YES_OR_NO
  - prompt: "$DIFFERENT_DOMAIN_PROMPT"
    fired: $YES_OR_NO
---

# $SKILL_DISPLAY_NAME

## Problem Statement
$WHAT_THIS_SOLVES

Auto-generated because it was classified **$RISK_LEVEL** risk with
**$FEASIBILITY** feasibility during capability decomposition.

## Context
- **Dimension**: $DIMENSION_FROM_ACTIVE_GOAL_CLASS_PACK
- **Complexity**: $N/10
- **Dependencies**: $LIST_OR_NONE
- **Estimated Effort**: $TIME
- **Tooling**: $LIST_OR_NONE

## Recommended Approach
$BEST_KNOWN_PATTERN_OR_WORKAROUND

### Implementation Steps
1. $STEP
2. $STEP

## Alternative Approaches
| Approach | Pros | Cons | When to Use |
|----------|------|------|-------------|
| $ALT | $PROS | $CONS | $WHEN |

## Validation Criteria
- [ ] $HOW_TO_KNOW_IT_WORKS — verify: $METHOD

## Failure Modes
| Failure | Detection | Impact | Recovery |
|---------|-----------|--------|----------|
| $MODE | $DETECTION | $IMPACT | $RECOVERY |

## Mitigation Playbook
1. **Before Starting**: $PRE_CHECKS
2. **During Implementation**: $MONITORING
3. **After Deployment**: $VALIDATION
4. **If It Fails**: $ROLLBACK

## Go/No-Go Criteria
- **GO if**: $CONDITIONS
- **NO-GO if**: $CONDITIONS
- **PIVOT to**: $ALTERNATIVE
