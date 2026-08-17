---
name: tour-scheduling-engine
description: "Automated scheduling of property tours coordinating between buyer availability, listing agent, and property access"
risk_level: 🔴 HIGH
feasibility: CONDITIONAL
parent_product: Estait — Voice-First Real Estate AI
generated_by: product-forge-analyzer
generated_at: 2026-02-08T03:58:17.949081
---

# Tour Scheduling Engine

## Problem Statement
Automated scheduling of property tours coordinating between buyer availability, listing agent, and property access

This skill was auto-generated because it was classified as **🔴 HIGH** risk
with **CONDITIONAL** feasibility during product decomposition.

## Context
- **Dimension**: Business Logic
- **Complexity**: 7/10
- **Dependencies**: Property Search Engine, Telephony Integration, User Profile System
- **Estimated Effort**: 2 weeks
- **Tooling**: Calendar API, ShowingTime/Calendly, SMS notifications

## Recommended Approach
Complexity comes from multi-party coordination — buyer, listing agent, and sometimes property manager all need to align. ShowingTime is the industry standard but has API access restrictions.

### Implementation Steps
1. Validate all prerequisites and dependencies are met
2. Set up isolated development/testing environment
3. Implement minimum viable version with instrumentation
4. Run validation criteria checks
5. Load test / stress test if applicable
6. Document failure modes encountered
7. Deploy with feature flag / canary release

## Alternative Approaches
| Approach | Pros | Cons | When to Use |
|----------|------|------|-------------|
| ShowingTime Integration | Industry standard, agents already use it | API access may require partnerships | Want seamless agent adoption |
| Custom Calendar System | Full control, no vendor dependency | More build effort, agents need to adopt | ShowingTime access unavailable |
| Simple Request Flow | Fast to build, low risk | No real-time availability | MVP — just collect tour requests |

## Validation Criteria
- [ ] Tour scheduled within 2 conversation turns
- [ ] Confirmation sent to all parties within 30 seconds
- [ ] Handles rescheduling and cancellation
- [ ] Timezone-aware scheduling

## Failure Modes
| Failure | Detection | Impact | Recovery |
|---------|-----------|--------|----------|
| *No failure modes documented yet* | — | — | — |

## Mitigation Playbook


### Standard Risk Protocol
1. **Before Starting**: Verify all dependencies. Set up monitoring. Define rollback procedure.
2. **During Implementation**: Commit frequently. Test at each step. Log decisions and assumptions.
3. **After Deployment**: Monitor for 24-72 hours. Check error rates. Validate with real data.
4. **If It Fails**: Execute rollback. Document what went wrong. Reassess approach.

## Go/No-Go Criteria
- **GO if**: Dependencies are met, team has required knowledge, timeline allows for iteration
- **NO-GO if**: Critical dependency is unavailable, risk score exceeds threshold, no fallback exists
- **PIVOT to**: See Alternative Approaches above
