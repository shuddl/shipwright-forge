---
name: run
description: The one-command autonomous loop. Takes any goal — software product, business initiative, content campaign, operational project, research effort — and executes DECODE → FORGE → CHART → RELAY → GATE → SHIP end-to-end with zero human input except declared HOLD points. This routing table is law.
argument-hint: "\"<goal>\" [--contract <file>] [--interview]"
metrics:
  - name: one-command autonomy
    target: full loop completes with human input only at HOLD points
    verify: metrics.json relay-stop events — only reasons hold/3-strike/deadlock appear; gate passes auto-continued
---

# RUN — the Relay Loop

Drive the six stages in order. Do not improvise stage order; the table is
law. Print it once at mission start so the user sees the route:

```
S0 DECODE ──► S1 FORGE ──► S2 CHART ──► S3 RELAY ◄──► S4 GATE ──► S5 SHIP
   ▲              ▲                        │              │           │
   │              └──── new capability ────┘              │           │
   │                    discovered mid-run                │           │
   └────────────────────── next phase mini-DECODE ────────┘           │
                                                                      ▼
                                                            ARMORY HARVEST + RETRO
```

## Execution

1. **S0** — invoke the `decode` skill with the goal text (pass `--contract`
   or `--assume` through if given). Decode asks its one batched set of
   questions IF anything high-stakes can't be safely assumed, then rewrites
   the ask into the End-State Contract (full production-grade completion +
   measurable [BEYOND] items) and **holds for the one approval**. Nothing
   past this line runs before `approved`. Exit gate: contract approved,
   classes assigned, mission registered in the fleet.
2. **S1** — invoke the `forge` skill. Exit gate: every HIGH/CRITICAL/
   INFEASIBLE capability has a forged skill or an armory ref.
3. **S2** — invoke the `chart` skill. Exit gate: 100% tasks S/M with
   verifiable AC, DAG valid, map rendered.
4. **S3** — invoke the `relay` skill. It runs continuously; capability gaps
   route back through `forge delta` and return.
5. **S4** — when relay reports phase complete, invoke the `gate` skill.
   - PASS on a non-final phase → mini-DECODE + `chart` for the next phase →
     back to S3. **Nothing advances any other way.**
   - FAIL → rework tasks → back to S3.
6. **S5** — PASS on the final phase of the final release → invoke `ship`,
   which auto-runs `retro`.

## Interaction contract

The user's surface is three moves: say anything · approve the contract ·
answer Your-move items. Zero questions otherwise — only: the S0 approval
gate (the one mandatory interaction), HOLD points (batched at gate
boundaries), 3-STRIKE escalations, DEADLOCK reports, and `chart replan`
confirmations. Everything else proceeds on the contract's assumptions —
that is what the assumptions ledger is for.
- Resuming an interrupted run: use the `pickup` skill first, then re-enter
  the loop at whatever stage state.md says.
- Every stage renders the map as its last step; the state-write hook renders
  it on every other write. A stale map is a defect — report it.

## Auto-launch

After S0's first map render, open it for the owner:
`bash ${CLAUDE_PLUGIN_ROOT}/scripts/open-map.sh` — debounced by a marker
file, so the loop's continuous re-renders never spawn duplicate tabs; the
open tab live-refreshes itself every 20 seconds.

## Status line

Between stages print one line, no more:
`⚓ <stage> done → <next stage> · phase <name> · tasks <done>/<total> · DoD <n>%`

## End-of-turn contract (a silent stop is a defect)

NEVER end a turn without printing the pause block — three lines:
`⚓ MISSION PAUSED — <why: GATE | HOLD | 3-STRIKE | DEADLOCK | SHORTFALL | turn boundary>`
`▶ Next: <the exact command or action that resumes the loop>`
`  <what happens when it resumes, one clause>`
This applies to every halt, including ones the harness forces (long turn,
permission prompt, compaction). If the halt is not one of the five legal
stop conditions, say "turn boundary" and name `/shipwright-forge:relay` as
the resume. The Stop hook prints a fallback block, but the skill owns the
first, richer version.
