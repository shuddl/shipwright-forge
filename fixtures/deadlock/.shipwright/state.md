# Mission State — shipwright-forge (schema v2)

## Meta
- **Mission**: deadlock-demo
- **Plain Goal**: A fixture whose jobs depend on each other in a circle.
- **Goal Classes**: software
- **Created**: 2026-08-18T09:00:00Z
- **Last Updated**: 2026-08-18T09:00:00Z
- **Current Release**: mvp
- **Current Phase**: build
- **Status**: in-progress
- **Baton**: none

## Decode Contract

### Real Goal
Prove cycle detection names the cycle instead of spinning.

### Mission DoD
- [ ] D-1: never ships — verify: n/a — plain: This fixture exists to fail

## Phases & Gates

### Phase: build
- **Objective**: unreachable
- **Plain**: These jobs wait on each other forever.
- **Status**: in-progress
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [ ] G-1: unreachable — evidence: command — plain: Cannot be reached
- **Harness**:
  - [command] never :: run false
- **Gate Strikes**: 0

## Tasks (Current Phase)
| ID | Title | Status | Agent | Depends On | Size | Acceptance Criteria (what :: how to verify) | Plain (owner words) |
|----|-------|--------|-------|------------|------|---------------------------------------------|---------------------|
| T-001 | First half | todo | builder | T-002 | S | n/a :: run false | Waits on the second half |
| T-002 | Second half | todo | builder | T-001 | S | n/a :: run false | Waits on the first half |

## Human Lane
| ID | Ask | Status | Since | Follow-up Task |
|----|-----|--------|-------|----------------|

## Completed Tasks
| ID | Title | Phase | Completed At | Verified |
|----|-------|-------|--------------|----------|

## Relay Log
Append-only. One line per baton handoff.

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
