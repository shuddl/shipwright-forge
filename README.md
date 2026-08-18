# shipwright-forge

**Universal autonomous goal-execution engine for Claude Code.** One command
takes any goal — software product, business initiative, content campaign,
operational project, research effort — and runs it from raw intent to shipped
outcome: forging the skills it lacks, executing via relay agents that hand off
a baton until phase gates pass, enforcing quantified quality metrics at every
layer, banking every artifact for reuse, and maintaining a living, inverse-
aesthetic **Mission Map** from kickoff to completion.

Merges the former `shipwright-pm` plugin (9 skills) and the standalone
`product-forge-analyzer` meta-skill into one engine. The old failure mode —
skills whose order and interplay were a mystery — is closed by the routing
table below, which is law.

## Quickstart

```
/shipwright-forge:run "a paid newsletter"
```

Vague is fine — detail is the engine's job, not yours. Your surface is
three moves: **say anything → approve the contract → answer "Your move"
items.** Decode rewrites any ask into an End-State Contract: the complete,
production-grade outcome (full completion is the standing assumption — a
review or a plan never counts as the product), plus 2–5 measurable
`[BEYOND]` items where the mission exceeds the ask, plus checkable
anti-laziness clauses (no stubs ship, flows exercised not rendered, failure
paths proven, every ✅ carries executed evidence). You approve it once,
striking any `[BEYOND]` line or correcting any assumption in the same
reply, and the loop runs to completion. Works for anything, not just
software: business initiatives, content, operations, research. Anytime:
`:status`, `:map open`, `:pickup` to resume mid-flight.

## Install (local, verified on Claude Code 2.1.233)

```bash
claude plugin marketplace add /path/to/shipwright-forge   # repo root (contains .claude-plugin/marketplace.json)
claude plugin install shipwright-forge@shipwright-forge-local
```

Restart the session; `claude plugin details shipwright-forge` shows the
component inventory. Hooks (map re-render on state writes, stop guard,
context anchor) register automatically.

**Updates are not automatic.** A running session keeps the engine version
it loaded at start. After any upgrade: `claude plugin marketplace update
shipwright-forge-local && claude plugin install
shipwright-forge@shipwright-forge-local`, then START A NEW SESSION — and
prune stale cache versions (`ls ~/.claude/plugins/cache/shipwright-forge-local/shipwright-forge/`
should show only the current one). The session banner prints the engine
version so a stale session is visible instantly. One capability, one owner:
keep the old `shipwright-pm` plugin uninstalled (its commands live here as
aliases), and prefer running missions in sessions without other
loop-runner plugins active — competing SessionStart directives are a real
source of scope drift.

## The Relay Loop — this routing table is law

```
S0 DECODE ──► S1 FORGE ──► S2 CHART ──► S3 RELAY ◄──► S4 GATE ──► S5 SHIP
   ▲              ▲                        │              │           │
   │              └──── new capability ────┘              │           │
   │                    discovered mid-run                │           │
   └────────────────────── next phase mini-DECODE ────────┘           │
                                                                      ▼
                                                            ARMORY HARVEST + RETRO
```

| Stage | Skill | Fires when | Consumes | Produces | Exit gate |
|---|---|---|---|---|---|
| S0 DECODE | `decode` | New goal, or start of each phase (mini) | Raw goal text | Decode Contract: real goal, goal class(es), quantified DoD, assumptions ledger, leverage note | DoD is falsifiable; class assigned |
| S1 FORGE | `forge` | After DECODE; or mid-RELAY when a capability gap is logged | Decode Contract, Armory index | Capability map, feasibility/risk matrix, forged skills (or armory hits) | Every HIGH/CRITICAL/INFEASIBLE item has a skill or an armory ref |
| S2 CHART | `chart` (absorbs init-project + plan-phase + release-plan) | After FORGE; after every gate pass | Capability map | Releases → phases → tasks in state.md; Mission Map v1 | 100% tasks sized S/M with verifiable AC; DAG valid; map rendered |
| S3 RELAY | `relay` (absorbs next-task) | After CHART; resumes after gate-fail rework | Task DAG, baton | Completed tasks + evidence; capability-gap logs; map updates | No selectable tasks remain |
| S4 GATE | `gate` (absorbs gate-check + design-system audit) | All phase tasks done | Evidence, verification harness | Gate report, metrics.json update, map update | ALL criteria pass (9/10 = FAIL) |
| S5 SHIP | `ship` (absorbs ship-release) + `retro` | Final phase gate passed | Everything | Changelog, deploy/launch guidance, Armory harvest, metric report vs. Excellence table | DoD from S0 checked line-by-line |

Supporting skills (callable anytime, never part of the mandatory chain):
`status`, `pickup`, `map` (force re-render / open), `armory`
(search/list/stack), `fleet` (read-only portfolio view across missions).

**Loop law:** GATE pass on non-final phase → auto mini-DECODE for the next
phase → CHART that phase → RELAY. GATE pass on final phase of final release →
SHIP. Nothing advances any other way.

## Stop conditions — exactly four

The relay never idles while selectable work exists. The ONLY halts:

1. **GATE** — phase complete, gate running (pass auto-continues).
2. **HOLD** — a task is `needs-human` (credential, payment, external
   approval, or a flagged irreversible decision). Asks queue in the Human
   Lane and batch at gate boundaries; relay continues on all non-dependent
   tasks.
3. **3-STRIKE** — same gate criterion failed 3× → escalate with full
   diagnostic (and, when the stall is $-material, a suggested `glass-box`
   decision-recovery run instead of retrying harder).
4. **DEADLOCK** — no selectable tasks but incomplete tasks remain → the
   cycle or missing prerequisite is reported.

Anything else that halts the loop is a bug; the Stop hook logs it to
metrics.json as a relay idle event.

## The Mission Map

The map opens by itself when a mission starts, resumes, or reports status,
and it is written for the person who owns the outcome, not the person who
built the engine. At the top, in one sentence, is the thing you are getting.
Under it runs the journey line: a track from start to a labeled finish line,
where finished steps are solid light, the step being built now carries the
single green marker at exactly how far through it the crew is, and unstarted
steps wait as outlines — so "where is this and where is it going" is
answered by shape alone. One line beneath gives today's date, a projected
finish date (always labeled an estimate), how much build time remains versus
how long things have sat waiting on you, and, when you're behind the target,
by how many days. If anything needs you, the largest card on the page says
so in plain words — what to do, how long it has waited, what doing it
unblocks; when nothing does, a single quiet line says the crew is building.
Below that, each step tells its story in a sentence or two, and when the
mission finishes the whole page turns light and becomes a delivery summary:
every promise checked off, links to what you now own, and what to do with
each. The page refreshes itself every 20 seconds and keeps your place.

Mechanics unchanged underneath: one self-contained file at
`.shipwright/map.html`, zero network, re-rendered by hook on every state
write, `#39FF14` held to ≤3 instances. Every technical detail the map used
to show — IDs, crew assignments, criteria, commands, evidence tags,
timestamps — survives inside "engine room" expanders on each card (`e`
toggles all, `j`/`k` walk steps). The owner-facing sentences come from
`plain:` fields written by the model at decode/chart/gate/ship time; the
renderer never invents English, chart fails its exit gate if a plain field
is missing, and `pickup` backfills older missions in one pass.
`scripts/open-map.sh` handles the auto-launch with a 10-minute debounce so
re-renders never spawn duplicate tabs.

A PostToolUse hook re-renders the map on **every** write to
`.shipwright/state.md`, and every stage skill renders it again as its last
step. Gate passes snapshot to `.shipwright/map-archive/`. A stale map is a
defect, and the freshness metric (below) computes whether it ever happened.

## Metrics — every number has a compute path

`.shipwright/metrics.json` holds append-only events; nothing is reported
that is not computed from them (`scripts/metrics.mjs`). Definitions:

| Metric | Compute | Excellent / Acceptable / Failing |
|---|---|---|
| First-pass gate rate | gates whose FIRST verdict was PASS ÷ gates seen | ≥80% / 60–79% / <60% |
| Rework ratio | rework tasks ÷ total distinct tasks | ≤15% / 16–30% / >30% |
| Map freshness | map-render events ÷ state-write events | 100% / — / <100% |
| Verifiable AC | tasks whose AC names a check method ÷ tasks | 100% / — / <100% |
| Armory reuse rate | armory-reuse ÷ armory-forge events (audit after 3 missions) | ≥25% / 10–24% / <10% |
| DoD-before-execution | decode event precedes first task-start | 100% / — / <100% |
| Relay idle events | relay-stop events with reason stopped-with-todos | 0 / — / ≥1 |

`retro` writes the Excellence table per mission; `status` prints the three
worst-trending numbers. Excellence is a moving audit, not a launch claim.

## The Armory

Every forged skill, template, component, and working prompt is registered —
mission-local at `.shipwright/armory/index.yaml`, cross-mission at
`~/.claude/shipwright-armory/index.yaml` (checked first; seeded with
artifact `0001 forge-design-tokens` so it never starts empty). Forge checks
the Armory before generating anything; hits increment `reuse_count` instead
of duplicating. `armory stack <a> <b>` composes two compatible artifacts
into a combined invocation template that is itself registered — reused
stacks are the compounding payoff. Forged skills carry trigger tests and a
`provisional` flag that flips on first successful in-mission use.

## Fleet — the year-scale pane

Long-horizon goals that span several products/initiatives are portfolios of
missions, one folder each. Missions self-register at decode into
`~/.claude/shipwright-armory/fleet.json`; `/shipwright-forge:fleet` renders
`~/.claude/shipwright-armory/fleet.html`: one row per mission with a
compressed phase spine (passed segments inverted), DoD %, current phase and
task counts, next selectable tasks, and last activity. Complete missions
render fully inverted; missions idle ≥14 days dim with a "run pickup" note;
overdue phase targets flag; the top panel unions every mission's waiting
"needs you" asks; one green dot marks the most recently active mission.
Clicking a row opens that mission's own map. Fleet is **read-only by
contract**: it reports, and selection/prioritization decisions stay upstream
(see boundary contracts). `fleet add|remove|list <dir>` manages the registry;
vanished missions are flagged, never silently dropped.

Deadline-boxed missions get a calendar layer: chart writes
`- **Target**: YYYY-MM-DD` per phase, and both maps show targets, OVERDUE
flags, and actual-vs-target day deltas on passed phases. A SessionStart
nudge tells you to run `pickup` first when a mission has sat idle ≥3 days.
For a thorough foundation on long missions, `run --interview` batches the
high-stakes questions once before the Decode Contract is written; the
default remains assume-and-flag.

## Goal classes — the extension rule

Class packs live in `templates/goal-classes/`: **software** (the original
ten dimensions; test/lint/build/types harness), **business** (offer, ICP,
pricing via `pricing-architect`, GTM, pipeline, fulfillment, legal, cash,
measurement; evidence-file and sheet-cell gates), **content**, **operations**,
**research**. DECODE may assign several (a paid newsletter =
`content + business`); forge and chart merge packs.

**Adding a class = adding one pack file** (dimensions, phase sequence, gate
templates with numeric criteria, verification harness). Core skills never
change for new classes — class-specific logic outside a pack is a defect.

## Boundary contracts (ecosystem law — one owner per capability)

| Capability | Owner | shipwright-forge's role |
|---|---|---|
| Portfolio/venture selection, outcome contracts, decision-class triage | `goal-decomposition` (and `bracket-engine` for venture brackets) | Downstream runtime. S0 `decode` accepts an optional `--contract <file>` input and consumes an upstream outcome contract as the Decode Contract seed instead of re-deriving decided things. |
| From-scratch idea grounding & teardown | `foundation-session` | Its output is valid S0 input, same as above. |
| Advisory planning diagrams, pre-commitment task graphs, "turn this into a plan" | `visual-execution-planner` | shipwright-forge charts and maps **committed execution state only**. If there's no commitment to execute, route out. The Mission Map is runtime state, not an advisory diagram. |
| Decision recovery on stalled/failed fixes | `glass-box` | Relay's 3-strike escalation output must suggest a glass-box run when the stall is $-material, instead of retrying harder. |
| Pricing/margin decisions | `pricing-architect` | Business-pack pricing gates call it; never re-implement pricing logic. |
| Skill authoring standards | `skill-creator` conventions | All forged skills conform; forge never invents its own format. |

## Evidence provenance (anti-theater gates)

Every gate criterion's evidence is tagged `command` (machine-verified),
`external` (URL, connector export, screenshot), or `self-authored` (a file
the agent wrote). Gate reports print the mix; a gate satisfied by 100%
self-authored evidence prints a `⚠ THEATER RISK` banner, and business-pack
validation/launch gates require ≥1 command or external item. Non-software
gates that can be satisfied by the agent grading its own homework are not
gates.

## Backward compatibility (shipwright-pm)

All nine legacy commands resolve inside this plugin as thin aliases:
`/shipwright-forge:init-project | plan-phase | next-task | gate-check |
status | pickup | release-plan | ship-release | design-system`. The literal
`/shipwright-pm:*` prefix keeps working for as long as the old plugin
remains installed (a plugin cannot register another plugin's namespace);
once you uninstall it, use the aliases above — same behavior, new engine.
Legacy `subagent_type` names `shipwright-design`/`shipwright-impl`/
`shipwright-qa` resolve via alias agents. Existing v1 `.shipwright/state.md`
files: `pickup` detects and migrates them in place, preserving task history,
and renders their first map. The `release-plan replan` third-party license
gate is removed — replan is first-party.

**D13 note:** the local standalone product-forge-analyzer copies are
deprecated to redirects; any claude.ai-side copy of that skill is a manual
owner action in web Settings → Capabilities — the plugin cannot reach it.

## Deferred to v1.1 (tracked, deliberately not built)

- **Parallel relay lanes** — only for tasks with provably disjoint file
  footprints; requires a state-write merge rule. The serial baton stays
  until that rule exists.
- **Calendar burn line** — a drawn planned-vs-actual burn chart. (The
  underlying calendar layer shipped in 2.2: per-phase targets, OVERDUE
  flags, and day deltas; only the chart visualization remains deferred.)

Shipped since the original deferral: `fleet` (v2.2) — built read-only
exactly as scoped above.
