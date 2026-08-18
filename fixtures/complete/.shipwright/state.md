# Mission State — shipwright-forge (schema v2)

## Meta
- **Mission**: mdsite
- **Plain Goal**: A searchable website built from your markdown notes, rebuilt with one command.
- **Goal Classes**: software
- **Created**: 2026-08-17T11:00:00Z
- **Last Updated**: 2026-08-17T12:30:00Z
- **Current Release**: mvp
- **Current Phase**: validation
- **Status**: complete
- **Baton**: none

## Decode Contract

### Real Goal
Let a note-taker publish and search their existing markdown vault as a website without changing how they write.

### Mission DoD
- [x] D-1: `node mdsite.mjs build notes dist` exits 0 and emits 1 HTML page per note plus an index — verify: run the command, count dist/*.html ≥ note count + 1 — plain: One command turns every note into a web page plus a front page
- [x] D-2: client-side search index exists and a known term returns ≥ 1 hit — verify: run node test-search.mjs — plain: Typing a phrase into the search box finds the right note instantly
- [x] D-3: automated tests pass — verify: run node --test — plain: Every automated check on the whole system comes back green

### Assumptions Ledger
- Node ≥ 18 available; zero runtime dependencies
- Output is static, hosting-agnostic
- [⚠ notes are CommonMark-ish; exotic syntax degrades gracefully — expensive if a vault relies on it]

### Leverage (top 20%)
- The markdown→HTML transform and the search index format — every other feature hangs off these two

### Second-Order Outputs
- The search-index pattern is reusable for any static content mission (armory candidate)

## Capability Map
1 HIGH-risk capability (client-side search index) → forged `search-index-engine`; armory hit on `0001 forge-design-tokens` for site styling. Full map: `.shipwright/forge/capability-map.md`

## Release Plan
| Release | Scope Summary | Phases | Status | Gate Passed |
|---------|--------------|--------|--------|-------------|
| mvp | build + search a markdown folder end-to-end | discovery → core-engine → validation | complete | ✅ |

## Phases & Gates

```mermaid
flowchart TD
    P1[discovery ✓] -->|gate ✓| P2[core-engine ✓]
    P2 -->|gate ✓| P3[validation ✓]
```

### Phase: discovery
- **Objective**: PRD written, fixtures in place, harness commands established
- **Plain**: Agree what the site must do and set up sample notes to build from.
- **Status**: passed
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [x] G-1: PRD file exists with ≥ 3 user stories — evidence: command
  - [x] G-2: ≥ 3 fixture notes exist — evidence: command
- **Harness**:
  - [command] prd-stories :: grep "^- As a" docs/prd.md
  - [command] fixtures :: count notes/*.md >= 3
  - [self-authored] prd :: file docs/prd.md
- **Gate Strikes**: 0

### Phase: core-engine
- **Objective**: markdown → HTML pipeline + search index emit end-to-end
- **Plain**: Build the converter and the search that powers the site.
- **Status**: passed
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [x] G-1: 100% of fixture notes convert to HTML — evidence: command
  - [x] G-2: search test returns ≥ 1 hit — evidence: command
- **Harness**:
  - [command] build :: run node mdsite.mjs build notes dist
  - [command] pages :: count dist/*.html >= 4
  - [command] search :: run node test-search.mjs
- **Gate Strikes**: 0

### Phase: validation
- **Objective**: full harness green, DoD-ready
- **Plain**: Prove the whole thing works from a clean start.
- **Status**: passed
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [x] G-1: automated tests pass (exit 0) — evidence: command
  - [x] G-2: rebuilt site passes search test from clean dist — evidence: command
- **Harness**:
  - [command] tests :: run node --test
  - [command] lint :: run node --check mdsite.mjs && node --check test-search.mjs && node --check mdsite.test.mjs
  - [command] clean-rebuild :: run rm -rf dist && node mdsite.mjs build notes dist && node test-search.mjs
- **Gate Strikes**: 0

## Tasks (Current Phase)
| ID | Title | Status | Agent | Depends On | Size | Acceptance Criteria (what :: how to verify) |
|----|-------|--------|-------|------------|------|---------------------------------------------|
| T-007 | Unit test suite over transform/index/search | done | sentinel | — | M | 6 tests pass :: run node --test |
| T-008 | Clean-rebuild verification | done | sentinel | T-007 | S | rebuild + search from clean dist :: run rm -rf dist && node mdsite.mjs build notes dist && node test-search.mjs |

## Human Lane
| ID | Ask | Status | Since | Follow-up Task |
|----|-----|--------|-------|----------------|

## Completed Tasks
| ID | Title | Phase | Completed At | Verified |
|----|-------|-------|--------------|----------|
| T-001 | Write PRD with user stories | discovery | 2026-08-17T11:32:00Z | ✅ |
| T-002 | Create fixture note vault | discovery | 2026-08-17T11:35:00Z | ✅ |
| T-003 | Markdown → HTML transform + tokenizer | core-engine | 2026-08-17T12:05:00Z | ✅ |
| T-004 | Search index emit | core-engine | 2026-08-17T12:14:00Z | ✅ |
| T-005 | Site shell with forge tokens | core-engine | 2026-08-17T12:19:00Z | ✅ |
| T-006 | Search test harness | core-engine | 2026-08-17T12:24:00Z | ✅ |

## Relay Log
Append-only. One line per baton handoff.
- 2026-08-17T11:32:00Z · pathfinder · T-001 · done · evidence: grep "^- As a" docs/prd.md = 3
- 2026-08-17T11:35:00Z · builder · T-002 · done · evidence: 3 fixture notes in notes/
- 2026-08-17T11:49:00Z · sentinel · gate:discovery · PASS · evidence: .shipwright/gates/discovery-2026-08-17.md
- 2026-08-17T12:05:00Z · builder · T-003 · done · evidence: node mdsite.mjs build notes dist → 4 pages
- 2026-08-17T12:14:00Z · builder · T-004 · done · evidence: dist/index.json, 36 tokens (search-index-engine skill)
- 2026-08-17T12:19:00Z · builder · T-005 · done · evidence: grep 39FF14 dist/welcome.html = 1 (armory 0001)
- 2026-08-17T12:24:00Z · sentinel · T-006 · done · evidence: node test-search.mjs exit 0
- 2026-08-17T12:29:00Z · sentinel · gate:core-engine · PASS · evidence: harness 3/3, all command evidence
- 2026-08-17T12:40:00Z · sentinel · T-007 · done · evidence: node --test → pass 6 fail 0
- 2026-08-17T12:44:00Z · sentinel · T-008 · done · evidence: clean rebuild + search OK
- 2026-08-17T12:50:00Z · sentinel · gate:validation · PASS · evidence: harness 2/2 command
- 2026-08-17T12:55:00Z · sentinel · ship:mvp · shipped · evidence: DoD 3/3 ✅, CHANGELOG.md
- 2026-08-17T16:05:00Z · pathfinder · pickup · reconciled · evidence: T-008 state said in-progress, reality verified done (clean rebuild + search pass); map.html missing → re-rendered

## Capability Gaps
- (none)

## Armory Refs
| Artifact ID | Name | Source | Reuse |
|-------------|------|--------|-------|
| 0001 | forge-design-tokens | global | ✓ |

## Delivery
Written by `ship`. Each output the owner now possesses, as a link plus what to do with it.
- The finished site :: dist/index.html :: plain: Open it in your browser and try the search box
- The build tool :: mdsite.mjs :: plain: Run it on any notes folder to publish a new site
- The release notes :: CHANGELOG.md :: plain: Read what was built, in order

## Decision Log
| Date | Decision | Rationale | Reversible |
|------|----------|-----------|------------|
| 2026-08-17 | CLI mission: software phases substituted to discovery → core-engine → validation (no UI phases) | class pack allows CLI substitution | yes |

## Metrics Snapshot
Computed by retro from .shipwright/metrics.json (40 events), 2026-08-17:
- first-pass gate rate: 100% (3/3 gates) — excellent
- rework ratio: 0% (0/8 tasks) — excellent
- map freshness: 100% (8 renders / 8 state writes) — excellent
- verifiable AC: 100% (8/8 tasks name a check method) — excellent
- armory: 1 forged (search-index-engine), 1 reused (0001 forge-design-tokens); reuse rate 100% this mission — excellent
- DoD-before-execution: 100% (decode event precedes first task-start) — excellent
- relay idle events: 0 — excellent
- What the metrics say: cleanest possible run at toy scale; M-task cycle time (1.1 min logged) is the number to watch on real missions
- Best trend: command-only evidence on both engineering gates
- Process change for next mission: log task-start timestamps at true start, not batch — cycle times read low when events batch
