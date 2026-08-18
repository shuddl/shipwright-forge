# Mission State — shipwright-forge (schema v2)

## Meta
- **Mission**: stale-test
- **Plain Goal**: A website built from your notes folder that anyone can browse and search.
- **Goal Classes**: software
- **Created**: 2026-08-17T09:00:00Z
- **Last Updated**: 2026-07-20T09:00:00Z
- **Current Release**: mvp
- **Current Phase**: core-engine
- **Status**: in-progress
- **Baton**: builder

## Decode Contract

### Real Goal
A CLI that turns a folder of markdown notes into a searchable static site.

### Mission DoD
- [x] D-1: CLI builds a site from 10 sample notes — verify: run build on fixtures — plain: Your notes become web pages with one command
- [ ] D-2: search returns results client-side — verify: grep index.json in dist — plain: Visitors can search the site and get instant results
- [ ] D-3: build completes in < 5s on 100 notes — verify: timed run — plain: Rebuilding stays fast even with a hundred notes

## Phases & Gates

### Phase: discovery
- **Objective**: PRD + harness established
- **Plain**: Agree what the site must do and set up the checks that prove it.
- **Target**: 2026-07-18
- **Status**: passed
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [x] G-1: PRD file exists with >= 3 user stories — evidence: command — plain: The plan document is written and agreed
- **Harness**:
  - [command] prd :: file docs/prd.md
- **Gate Strikes**: 0

### Phase: core-engine
- **Objective**: markdown → HTML pipeline works
- **Plain**: Build the converter that turns each note into a web page.
- **Target**: 2026-08-01
- **Status**: in-progress
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [ ] G-1: 100% of fixture notes convert — evidence: command — plain: Every sample note becomes a page with nothing dropped
  - [x] G-2: lint clean — evidence: command — plain: The code passes its tidiness check
- **Harness**:
  - [command] tests :: run true
  - [command] fixtures :: count fixtures/*.md >= 2
  - [self-authored] design-note :: file docs/design.md
- **Gate Strikes**: 2

### Phase: validation
- **Objective**: full harness green
- **Plain**: Run every check end to end and prove the site works.
- **Status**: pending
- **Exit Criteria** (≥1 numeric; ALL must pass — 9/10 = FAIL):
  - [ ] G-1: tests+lint+build all pass — evidence: command — plain: Every automated check comes back green
- **Harness**:
  - [command] all :: run true
- **Gate Strikes**: 0

## Tasks (Current Phase)
| ID | Title | Status | Agent | Depends On | Size | Acceptance Criteria (what :: how to verify) | Plain (owner words) |
|----|-------|--------|-------|------------|------|---------------------------------------------|---------------------|
| T-004 | Markdown parser wired | done | builder | — | S | fixtures convert :: run node build.mjs fixtures | Turn each note into a web page |
| T-005 | Search index emitted | in-progress | builder | T-004 | M | index.json exists :: file dist/index.json | Build the search behind the search box |
| T-006 | Search UI | todo | builder | T-005 | M | query returns hits :: run node test-search.mjs | Put the search box on the site |
| T-007 | Choose hosting | needs-human | operator | — | S | decision recorded :: grep hosting docs/decisions.md | Decide where the site will live online |

## Human Lane
| ID | Ask | Status | Since | Follow-up Task |
|----|-----|--------|-------|----------------|
| H-1 | Approve the hosting spend | waiting | 2026-08-14 | T-006 |
| H-2 | Domain credentials | resolved | 2026-08-16 | T-009 |

## Relay Log
- 2026-07-20T09:50:00Z · sentinel · gate:discovery · PASS · evidence: harness 1/1
- 2026-07-20T10:02Z · builder · T-004 · done · evidence: fixtures build green
- 2026-07-20T10:31Z · sentinel · T-004 · verified · evidence: re-ran build
- 2026-07-20T11:05Z · builder · T-005 · started · evidence: —
