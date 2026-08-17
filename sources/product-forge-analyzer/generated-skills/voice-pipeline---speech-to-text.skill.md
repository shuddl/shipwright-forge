---
name: voice-pipeline---speech-to-text
description: "Real-time transcription of caller speech using Whisper or Deepgram with <500ms latency requirement"
risk_level: 🔴 HIGH
feasibility: CONDITIONAL
parent_product: Estait — Voice-First Real Estate AI
generated_by: product-forge-analyzer
generated_at: 2026-02-08T03:58:17.949081
---

# Voice Pipeline - Speech-to-Text

## Problem Statement
Real-time transcription of caller speech using Whisper or Deepgram with <500ms latency requirement

This skill was auto-generated because it was classified as **🔴 HIGH** risk
with **CONDITIONAL** feasibility during product decomposition.

## Context
- **Dimension**: AI/ML
- **Complexity**: 7/10
- **Dependencies**: Telephony Integration
- **Estimated Effort**: 2 weeks
- **Tooling**: Deepgram, OpenAI Whisper API, WebSocket

## Recommended Approach
Latency is the critical constraint. Streaming STT is required — batch won't work for real-time conversation. Deepgram streaming API is the fastest option. Whisper is higher quality but higher latency.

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
| Deepgram Streaming | Lowest latency (~200ms), good accuracy | Vendor lock-in, cost at scale | Real-time conversation is critical |
| Whisper API | Best accuracy, OpenAI ecosystem | Higher latency (~1-2s) | Accuracy matters more than speed |
| AssemblyAI | Good balance, real-time support | Less proven at scale | Want middle ground |

## Validation Criteria
- [ ] P95 latency < 500ms for streaming transcription
- [ ] Word Error Rate < 15% on real estate terminology
- [ ] Handles simultaneous speakers (barge-in detection)
- [ ] Graceful degradation when provider is down

## Failure Modes
| Failure | Detection | Impact | Recovery |
|---------|-----------|--------|----------|
| Latency spike >2s | P95 latency monitoring | Conversation feels broken | Switch to backup STT provider |
| Transcription errors on accents | User correction rate tracking | Wrong property searches | Implement confirmation loop |

## Mitigation Playbook
1. Start with Deepgram streaming for latency, fall back to Whisper for accuracy on retries. 2. Implement VAD (Voice Activity Detection) to reduce unnecessary processing. 3. Pre-warm connections to reduce cold start latency.

### Standard Risk Protocol
1. **Before Starting**: Verify all dependencies. Set up monitoring. Define rollback procedure.
2. **During Implementation**: Commit frequently. Test at each step. Log decisions and assumptions.
3. **After Deployment**: Monitor for 24-72 hours. Check error rates. Validate with real data.
4. **If It Fails**: Execute rollback. Document what went wrong. Reassess approach.

## Go/No-Go Criteria
- **GO if**: Dependencies are met, team has required knowledge, timeline allows for iteration
- **NO-GO if**: Critical dependency is unavailable, risk score exceeds threshold, no fallback exists
- **PIVOT to**: See Alternative Approaches above
