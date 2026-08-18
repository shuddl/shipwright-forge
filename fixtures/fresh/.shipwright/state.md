# Mission State — shipwright-forge (schema v2)

## Meta
- **Mission**: intro-packet
- **Plain Goal**: A polished introduction packet you can send to any new client: one-page story, service menu, and pricing sheet.
- **Goal Classes**: content
- **Created**: 2026-08-17T22:00:00Z
- **Last Updated**: 2026-08-17T22:05:00Z
- **Current Release**: mvp
- **Current Phase**: angle
- **Status**: in-progress
- **Baton**: operator

## Decode Contract

### Real Goal
A stranger receiving the packet understands what is offered and what it costs within two minutes.

### Mission DoD
- [ ] D-1: story page exists with a clear one-line promise — verify: grep promise docs/story.md — plain: The one-page story reads in under a minute and says exactly what you do
- [ ] D-2: service menu lists ≥ 3 offers with prices — verify: count menu entries — plain: The menu shows at least three services, each with its price
- [ ] D-3: packet assembled as one file — verify: file packet/intro-packet.md — plain: Everything is combined into one file you can send as-is

## Phases & Gates

```mermaid
flowchart TD
    P1[angle] -->|gate| P2[produce]
    P2 -->|gate| P3[assemble]
```

### Phase: angle
- **Objective**: one narrative + supporting hooks
- **Plain**: Nail the one-line story of what you offer and why it is different.
- **Status**: in-progress
- **Target**: 2026-08-24
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [ ] G-1: angle doc has 1 NARRATIVE + ≥2 HOOK lines — evidence: command — plain: The story line and two supporting angles are written down
- **Harness**:
  - [command] narrative :: grep "^NARRATIVE:" docs/angle.md
- **Gate Strikes**: 0

### Phase: produce
- **Objective**: story page + service menu drafted
- **Plain**: Write the story page and the priced service menu.
- **Status**: pending
- **Target**: 2026-08-31
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [ ] G-1: both docs exist with required sections — evidence: command — plain: Both pages exist and read complete
- **Harness**:
  - [command] docs :: file docs/story.md
- **Gate Strikes**: 0

### Phase: assemble
- **Objective**: one sendable packet file
- **Plain**: Combine everything into the single packet you can send.
- **Status**: pending
- **Target**: 2026-09-05
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [ ] G-1: packet file assembled — evidence: command — plain: The finished packet exists as one file
- **Harness**:
  - [command] packet :: file packet/intro-packet.md
- **Gate Strikes**: 0

## Tasks (Current Phase)
| ID | Title | Status | Agent | Depends On | Size | Acceptance Criteria (what :: how to verify) | Plain (owner words) |
|----|-------|--------|-------|------------|------|---------------------------------------------|---------------------|
| T-001 | Draft narrative line | todo | operator | — | S | NARRATIVE line exists :: grep docs/angle.md | Write the one-line story |
| T-002 | Draft two hooks | todo | operator | T-001 | S | 2 HOOK lines :: grep docs/angle.md | Write two supporting angles |

## Human Lane
| ID | Ask | Status | Since | Follow-up Task |
|----|-----|--------|-------|----------------|

## Completed Tasks
| ID | Title | Phase | Completed At | Verified |
|----|-------|-------|--------------|----------|

## Relay Log
Append-only. One line per baton handoff.
- 2026-08-17T22:05:00Z · pathfinder · chart · steps planned · evidence: state.md

## Capability Gaps
- (none)

## Armory Refs
| Artifact ID | Name | Source | Reuse |
|-------------|------|--------|-------|

## Delivery
Written by `ship`. Each output the owner now possesses, as a link plus what to do with it.

## Decision Log
| Date | Decision | Rationale | Reversible |
|------|----------|-----------|------------|

## Metrics Snapshot
- (not yet computed)
