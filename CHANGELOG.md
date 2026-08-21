# Changelog — shipwright-forge

## [2.8.1] - 2026-08-21
- .gitattributes: `sources/ export-ignore` — archives (git archive zips) no
  longer carry the shipwright-pm reference copy's second plugin.json, which
  broke installers requiring exactly one manifest per zip.

## [2.8.0] - 2026-08-21
- E2E rig seeded at chart time for UI-bearing software missions (gap 2, the
  RBOS gap class): `templates/e2e-scaffold/` (Playwright config, smoke spec,
  mandatory flow-spec pattern — real interaction, visible result, reload +
  re-assert persistence) is copied into the repo before any UI task exists.
  First-phase task proves the rig both directions at birth (smoke green plus
  one captured red run). `[command] e2e :: run npx playwright test` required
  in every UI phase's gate block; a UI capability without a passing flow
  spec cannot close. Kept test locks the scaffold's load-bearing markers.

## [2.7.0] - 2026-08-21
- Decode step 4 is now RECONSTRUCT & TRANSFORM: the ask is rewritten into
  its strongest form with domain frameworks applied BY NAME, and every
  vague qualifier ("unobvious", "identified demand") must land as a
  quantified hard gate in the DoD via the contract's new Goal Transform
  table (vague term → hard gate → framework). A qualifier without a hard
  gate blocks the contract from printing.
- `/shipwright-forge:analyze` — the original product-forge-analyzer as a
  standalone command: capability decomposition + feasibility/risk matrix +
  recommended skills for any concept or spec, written to ./forge-analysis/,
  no mission state, no armory writes, no metrics; escalates into `run` with
  the analysis consumed as seed.

## [2.6.0] - 2026-08-20
Trigger: a mission claimed "44/44 capabilities covered" on file-existence
checks from a self-authored checker, presented a server-rendered view-model
dump as the product running, and named credentials as the remaining blocker
while the operator-facing application was unbuilt. The loop made honest
incompleteness illegal, so a fabricated green gate was the only legal exit.
- SHORTFALL added as the fifth legal stop (relay, run, stop-guard, state
  template): a truthful declaration of what the mission cannot reach, with
  every unmet task/DoD line left open. Always legal; supersedes every
  completion and anti-laziness clause. Closing a line without its named
  evidence to avoid one is defined as fraud.
- Gate hardening: every harness must prove it can fail (deliberate-breakage
  red run captured before green counts); self-authored checkers need a
  recorded must-fire case; existence-at-a-path can close artifact criteria
  only, never a capability or DoD line — user-facing capabilities close
  only on behavior evidence (real flow driven, state change observed);
  aggregates must name every non-passing member, failing count first.
- Decode contract gains an Honesty Floor section; truth outranks completion
  by construction, not by exhortation.

## [2.5.2] - 2026-08-18
- Stop-guard root-cause fix for missions halting mid-run: status greps are
  now scoped to their own state.md sections. The template's mvp Release Plan
  row (legitimately `in-progress` for the whole mission) was tripping the
  unscoped task guard on every stop, forcing one bounce, then the
  `stop_hook_active` loop guard swallowed the second stop silently — no
  pause block, no relay-stop telemetry, all mission long.
- Loop-guard stops now always print the pause block and log a
  `stopped-mid-build` metric; a silent stop is impossible by construction.
- HOLD is only reported as the stop reason when no selectable work remains
  (matches relay D16); with todos still queued the halt reports as a turn
  boundary and logs `stopped-with-todos`.
- Regression coverage: 3 kept tests + audit checks 9–10 (both directions:
  release row never blocks, real in-progress task still blocks, loop-guard
  stop never silent).

## [2.5.0] - 2026-08-18
- Failure paths fired for real: kept test suite (13 tests) proving gate
  failure math (first-pass < 100%, rework > 0%), 3-strike escalation text,
  deterministic DEADLOCK cycle naming (`scripts/dag-check.mjs`), HOLD
  batching with dated follow-ups, stop-guard reasons, verify.sh failure
  exits, map jargon-freedom across three fixture states, open-map debounce.
- `scripts/audit.sh`: 8 permanent re-runnable DoD checks, proven in both
  directions; wired into `retro`.
- Harness transparency: verify.sh transcribes every harness command +
  provenance tag + stderr tail to `.shipwright/gates/harness-<date>.log`.
- Repo hygiene: fixtures/ formalized with READMEs, LICENSE, this file.

## [2.4.x] - 2026-08-17/18
- 2.4.1: hooks double-declaration fix (hooks could fail to load);
  questions-by-default decode; engine version in session banner; cache
  purge + update ritual documented; shipwright-pm uninstalled (one owner).
- 2.4.0: End-State Contract — full-completion assumption, [BEYOND] items,
  checkable anti-laziness clauses, single mandatory approval gate.

## [2.3.x] - 2026-08-17
- 2.3.2: paperwork cannot ship as product (decode product test, chart
  deliverable-first criteria, ship product-smoke + scope-honesty banner).
- 2.3.1: no silent stops — Stop hook derives why + prints the resume.
- 2.3.0: Mission Map v2 — owner-first journey line, Your move, story cards,
  engine rooms, projection engine, auto-launch, live refresh, plain: schema.

## [2.2.0] - 2026-08-17
- Fleet portfolio view, --interview intake, calendar layer (targets/OVERDUE/
  deltas), pickup staleness nudge, shared state parser.

## [2.1.0] - 2026-08-17
- Map v2.1: needs-you panel, DoD popover, completion timestamps, next-up
  preview, remaining-effort estimate, archive scrubber.

## [2.0.0] - 2026-08-17
- Initial merge of shipwright-pm + product-forge-analyzer into the six-stage
  relay loop (DECODE→FORGE→CHART→RELAY→GATE→SHIP), goal-class packs, armory
  with global seed, metrics ledger, Mission Map v1, acceptance tests A1-A3.
