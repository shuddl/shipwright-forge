# Mission State — shipwright-forge (schema v2)

## Meta
- **Mission**: gate-fail-demo
- **Plain Goal**: A tiny site whose first checkpoint genuinely failed once before passing.
- **Goal Classes**: software
- **Created**: 2026-08-18T09:00:00Z
- **Last Updated**: 2026-08-18T10:00:00Z
- **Current Release**: mvp
- **Current Phase**: build
- **Status**: in-progress
- **Baton**: builder

## Decode Contract

### Real Goal
Prove the engine's failure machinery executes: strikes, rework, imperfect metrics.

### Mission DoD
- [ ] D-1: demo page exists — verify: file site/index.html — plain: The page exists and opens

## Phases & Gates

### Phase: build
- **Objective**: page built after one honest gate failure
- **Plain**: Build the page; its first check caught a real defect.
- **Status**: blocked
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [ ] G-1: page file present — evidence: command — plain: The page file is really there
- **Harness**:
  - [command] page :: file site/index.html
- **Gate Strikes**: 1

## Tasks (Current Phase)
| ID | Title | Status | Agent | Depends On | Size | Acceptance Criteria (what :: how to verify) | Plain (owner words) |
|----|-------|--------|-------|------------|------|---------------------------------------------|---------------------|
| T-001 | Build demo page | done | builder | — | S | page exists :: file site/index.html | Build the page |
| T-002 | Rework of T-001 — page was missing at gate | todo | builder | — | S | page exists :: file site/index.html | Fix the missing page the checkpoint caught |
| T-003 | Approve palette | needs-human | operator | — | S | approval recorded :: grep palette docs/decisions.md | Pick the color scheme |

## Human Lane
| ID | Ask | Status | Since | Follow-up Task |
|----|-----|--------|-------|----------------|
| H-1 | Approve the palette choice | waiting | 2026-08-18 | T-003 |
| H-2 | Approve the domain purchase | waiting | 2026-08-18 | T-004 |

## Completed Tasks
| ID | Title | Phase | Completed At | Verified |
|----|-------|-------|--------------|----------|

## Relay Log
Append-only. One line per baton handoff.
- 2026-08-18T09:10:00Z · builder · T-001 · done · evidence: claimed site/index.html
- 2026-08-18T09:20:00Z · sentinel · gate:build · FAIL · evidence: file check missed — strike 1, rework T-002 created

## Capability Gaps
- (none)

## Armory Refs
| Artifact ID | Name | Source | Reuse |
|-------------|------|--------|-------|

## Decision Log
| Date | Decision | Rationale | Reversible |
|------|----------|-----------|------------|

## Metrics Snapshot
- (not yet computed)
