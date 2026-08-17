# Acceptance test results — 2026-08-17

All three tests executed end-to-end against the installed plugin's scripts
(metrics.mjs, render-map.mjs, verify.sh, on-state-write.sh, stop-guard.sh),
with real mission directories, real artifacts, and real gate commands. The
PostToolUse hook was exercised by piping its exact stdin contract; agent
delegation ran inline in this build session while recording the full baton
protocol (Relay Log lines per handoff, per-agent ownership) — in installed
sessions the relay spawns the named subagents via the Task tool.

## A1 — software mission (mdsite)
- Decode Contract with quantified 3-line DoD written before any task; `decode` event precedes first `task-start` (dodBeforeExecution = 1).
- Forge: capability map with 1 HIGH item → forged `search-index-engine` into `.shipwright/armory/skills/` with metrics block + 3 off-vocabulary trigger tests; armory hit on global `0001 forge-design-tokens` (reuse logged, not regenerated).
- Chart: software phases (CLI substitution discovery → core-engine → validation, logged in Decision Log); 8 S/M tasks, all AC in `what :: how` form.
- Relay: builder/sentinel handoffs visible in Relay Log; forged skill's `provisional` flipped false on first successful use.
- Gates: 3/3 first-pass via `verify.sh` — tests (node --test, 6 pass), lint (node --check), build, search, clean-rebuild; all `command` evidence.
- Map: rendered after DECODE and on every state write (8 renders / 8 writes = 100% freshness); inverted (done) phase visible from the first gate pass; at completion the whole map inverted (screenshot-verified in Chrome from file://, zero network).
- Ship + retro: DoD 3/3 ✅ line-by-line with executed verifications; CHANGELOG.md; Excellence table computed into metrics.json missionRollups; events compacted.

## A2 — non-product mission (paid newsletter, content + business)
- Classes stacked `content + business`; merged phases angle → produce → offer → launch-prep (Decision Log).
- Business gates numeric and machine-checked: unit-economics sheet cell assertion (awk, LTV:CAC 3.7 ≥ 3), pricing decision grep (decision itself routed to pricing-architect per D12), landing 4/4 section count, launch checklist 100% (checked = total).
- Operator agent executed all 10 tasks (docs, drafts, sheet, copy, checklist); 4 real issue drafts from forged `issue-production-template` (a2-001, provisional→false on use).
- **Zero software harness checks fired** — grep for npm/node --test/tsc/eslint over A2's state.md = 0 (D2 proof).
- D16 exercised: T-007 price approval → Human Lane H-1 (hold event), relay continued on non-dependent T-006, batch-resolved at the gate boundary.
- 4/4 gates first-pass; ship DoD 5/5 ✅; retro + compaction written.

## A3 — pickup + reuse
- Sabotage: deleted A1's map.html, corrupted T-008 done→in-progress.
- Pickup: never-trust-state rule — re-ran T-008's actual AC (clean rebuild + search test) against reality, corrected the status, logged the reconciliation in the Relay Log, re-rendered the map, verified armory index paths (1/1), recomputed metrics. v2 schema intact.
- Reuse: fourth mini-mission (team-wiki) forge query hit the GLOBAL armory — `0002 search-index-engine` (promoted by A1's harvest) reuse_count 0→1 and `0001` 2→3, armory-reuse events logged, **zero duplicate skills generated** (D6 proof).

## Excellence table (computed by metrics.mjs from logged events)

| Metric | A1 | A2 | Threshold | Verdict |
|---|---|---|---|---|
| First-pass gate rate | 100% (3/3) | 100% (4/4) | ≥80% | excellent |
| Rework ratio | 0% (0/8) | 0% (0/10) | ≤15% | excellent |
| Map freshness | 100% | 100% | 100% | excellent |
| Verifiable AC | 100% | 100% | 100% | excellent |
| Armory reuse (3-mission audit) | 4 reuses / 2 forges = 200% | — | ≥25% | excellent |
| DoD-before-execution | 100% | 100% | 100% | excellent |
| Relay idle events | 0 | 0 | 0 | excellent |

Caveat, stated plainly: these are toy-scale missions run by the engine's
author; the numbers prove the compute paths and the loop mechanics, not
field performance. The metrics ledger exists so real missions get audited
the same way.
