---
name: conversation-engine
description: "LLM-powered conversation manager that maintains context, handles multi-turn real estate queries, and drives towards outcomes (schedule tour, make offer, etc.)"
risk_level: ⚫ CRITICAL
feasibility: CONDITIONAL
parent_product: Estait — Voice-First Real Estate AI
generated_by: product-forge-analyzer
generated_at: 2026-02-08T03:58:17.949081
---

# Conversation Engine

## Problem Statement
LLM-powered conversation manager that maintains context, handles multi-turn real estate queries, and drives towards outcomes (schedule tour, make offer, etc.)

This skill was auto-generated because it was classified as **⚫ CRITICAL** risk
with **CONDITIONAL** feasibility during product decomposition.

## Context
- **Dimension**: AI/ML
- **Complexity**: 9/10
- **Dependencies**: Voice Pipeline - Speech-to-Text, Property Search Engine, User Profile System
- **Estimated Effort**: 4 weeks
- **Tooling**: Claude API, Prompt Engineering, State Machine

## Recommended Approach
This is the brain of the product. Must handle: property discovery, qualification questions, scheduling, objection handling, offer guidance. Needs robust state management and context window optimization.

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
| *No alternatives documented yet* | — | — | — |

## Validation Criteria
- [ ] Successfully completes property search in <5 turns 80% of the time
- [ ] Zero hallucinated property details (grounded in real data)
- [ ] Handles 'I want to schedule a tour' within 2 turns
- [ ] Graceful handoff to human when confidence < threshold
- [ ] Conversation feels natural (>4/5 user rating)

## Failure Modes
| Failure | Detection | Impact | Recovery |
|---------|-----------|--------|----------|
| Hallucinated property details | Cross-reference with MLS data | Legal liability, trust loss | Always ground responses in verified data |
| Conversation loops | Turn count monitoring | User frustration | Detect loops and offer human transfer |
| Context window overflow | Token count tracking | Lost conversation context | Implement sliding window summarization |

## Mitigation Playbook
1. Start with narrow use cases (property search only) and expand. 2. Use structured output from Claude to drive state transitions. 3. Implement human handoff for edge cases. 4. Build comprehensive eval suite for conversation quality.

### Standard Risk Protocol
1. **Before Starting**: Verify all dependencies. Set up monitoring. Define rollback procedure.
2. **During Implementation**: Commit frequently. Test at each step. Log decisions and assumptions.
3. **After Deployment**: Monitor for 24-72 hours. Check error rates. Validate with real data.
4. **If It Fails**: Execute rollback. Document what went wrong. Reassess approach.

## Go/No-Go Criteria
- **GO if**: Dependencies are met, team has required knowledge, timeline allows for iteration
- **NO-GO if**: Critical dependency is unavailable, risk score exceeds threshold, no fallback exists
- **PIVOT to**: See Alternative Approaches above
