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
/shipwright-forge:run "Launch a paid weekly newsletter: positioning, first 4 issues, landing copy, pricing decision, launch checklist — 30 days"
```

That is the whole interface. The loop asks for input only at declared HOLD
points. Everything else: `:status` any time, `:map open` to see the mission,
`:pickup` to resume a mission mid-flight.

## Install (local, verified on Claude Code 2.1.233)

```bash
claude plugin marketplace add /path/to/shipwright-forge   # repo root (contains .claude-plugin/marketplace.json)
claude plugin install shipwright-forge@shipwright-forge-local
```

Restart the session; `claude plugin details shipwright-forge` shows the
component inventory. Hooks (map re-render on state writes, stop guard,
context anchor) register automatically.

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

`.shipwright/map.html` — a single self-contained file (inline CSS, vanilla
JS, zero network; renders identically offline). Pure `#000` canvas, `#FFF`
text, `#39FF14` accent held to ≤3 instances per viewport (baton, active
gate, one critical metric). Raleway 200 headings, Arimo data. **Completion
inverts polarity**: done phases and tasks render as white blocks — progress
reads as light overtaking the canvas, and at 100% the map has inverted
itself. Left 28% phase spine with gates as cut-lines; right 72% task field;
top-right metric cluster; right-edge Human Lane of hollow markers that fill
on resolution. Click a phase for gate criteria, a task for its acceptance
evidence, the baton for the last 5 relay entries, the DoD % for the
line-by-line mission checklist; `j`/`k` walk phases.

The map also answers *when, what's left, and what it needs from you*:
passed phases carry their completion timestamp on the spine and the mast
shows last activity; the task field header counts done/total with a
worst-case minutes-remaining estimate (S ≤ 10, M ≤ 30) and names the next
selectable tasks per the DAG (`▸` marks their rows); a **needs you** panel
(inverted block) appears only when Human Lane asks or `needs-human` tasks
are waiting, listing each with its date and follow-up task; and a
bottom-right **history** strip links every archived per-gate snapshot, so
the mission's inversion can be scrubbed end to end. All of it derives from
state.md and metrics.json at render time; nothing is separately maintained.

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

## Deferred to v1.1 (tracked, deliberately not built)

- **Parallel relay lanes** — only for tasks with provably disjoint file
  footprints; requires a state-write merge rule. The serial baton stays
  until that rule exists.
- **Calendar burn line** — a drawn planned-vs-actual burn chart. (The
  underlying calendar layer shipped in 2.2: per-phase targets, OVERDUE
  flags, and day deltas; only the chart visualization remains deferred.)

Shipped since the original deferral: `fleet` (v2.2) — built read-only
exactly as scoped above.
