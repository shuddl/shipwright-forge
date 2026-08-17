# Forge scoring rubric (from product-forge-analyzer, universalized)

## Risk factor anchors (score 1–5 each)

| Factor | 1 | 3 | 5 |
|---|---|---|---|
| Technical complexity | done it many times | known pattern, new twist | novel territory |
| Integration risk | nothing depends on it | 2–3 dependents | critical path hub |
| Data risk | no persistent data | recoverable loss possible | irreversible loss/corruption |
| Security risk | no exposure | limited surface | compliance/attack exposure |
| Vendor risk | no third parties | one stable vendor | pricing/stability dependent |
| Scale risk | fine at 100x | needs care at 10x | breaks at 2x |
| Timeline risk | cannot slip schedule | could slip a phase | could blow the mission window |
| Knowledge risk | expert on hand | learnable in-mission | nobody knows how |

Composite: average ≤ 1.5 🟢 LOW · ≤ 2.5 🟡 MEDIUM · ≤ 3.5 🔴 HIGH · > 3.5 ⚫ CRITICAL.
HIGH, CRITICAL, and INFEASIBLE ⇒ forged skill or armory ref required (D5).

## Non-software factor readings

The eight factors apply unchanged outside software — read them as:
- *Technical complexity* → execution difficulty of the motion (e.g. cold
  outbound to a new ICP = 4).
- *Integration risk* → how many other workstreams consume this output.
- *Data risk* → evidence/asset loss (interview notes, drafts, pipeline data).
- *Security risk* → legal, compliance, reputational exposure.
- *Vendor risk* → platform dependence (Substack, ad platforms, a single
  distribution channel).
- *Scale risk* → does the motion survive 10x volume (fulfillment, support).
- *Knowledge risk* → domain familiarity of whoever executes.

## Worked matrix rows

| Capability | Dim (class) | Cx | Feasibility | Risk | Deps | Disposition |
|---|---|---|---|---|---|---|
| Client-side search index | Backend/API (software) | 6 | ✅ FEASIBLE | 🔴 HIGH (avg 2.9) | md pipeline | forge → `search-index-engine` |
| Pricing decision | Pricing (business) | 5 | ⚠️ CONDITIONAL | 🔴 HIGH | ICP doc | route → pricing-architect (D12); record decision, no forged pricing logic |
| Fully automated legal review | Legal (business) | 10 | 🔴 INFEASIBLE | ⚫ CRITICAL | — | pivot: human-in-loop checklist skill |
| Weekly issue production | Asset production (content) | 4 | ✅ FEASIBLE | 🟡 MEDIUM | angle doc | no skill needed; tasks only |

## Delta-mode discipline

- Input = state.md § Capability Gaps lines, each logged by a relay agent as
  `- <gap description> (task T-XXX, <date>)`.
- Score ONLY new capabilities; carry forward prior scores untouched unless
  the gap contradicts them (then re-score that one row and note the change).
- Output = appended rows in capability-map.md + any new forged skills +
  cleared gap lines. Log one `capability-gap` metrics event per gap consumed.

## Trigger-test discipline (D15)

Good trigger tests avoid the skill's own vocabulary. For a forged skill
named `search-index-engine` ("build a client-side search index"):
1. "users should be able to find a note by typing part of it" (same domain, no vocabulary overlap)
2. "make the archive filterable as you type" (adjacent phrasing)
3. "let shoppers narrow 2k products instantly without a server" (different domain)
Record fired yes/no per prompt in the armory entry. ≥2 misses → rewrite the
description (name the trigger situations, not the implementation) and retest once.
