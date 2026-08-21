---
name: forge
description: S1 of the relay loop. Builds the capability map for the decoded goal using the active goal-class pack dimensions, scores feasibility and risk, checks the Armory before generating anything, and forges SKILL.md files for HIGH/CRITICAL/INFEASIBLE capabilities. Delta mode re-runs mid-mission on logged capability gaps.
argument-hint: "[delta | analyze <concept or spec path>]"
metrics:
  - name: risky-capability coverage
    target: 100% of HIGH/CRITICAL/INFEASIBLE items have a forged skill or an armory ref
    verify: every such row in .shipwright/forge/capability-map.md links a skill path or armory id
  - name: armory-first compliance
    target: 0 skills generated whose capability tags already match an armory entry
    verify: metrics.json armory-reuse vs armory-forge events; no duplicate tags in index.yaml
---

# S1 FORGE

You are the forgemaster. Consume the Decode Contract; produce the capability
map and the mission's missing skills. Fires after DECODE, or mid-RELAY when
a capability gap is logged (delta mode).

## 0 — Standalone analyze mode (`forge analyze`, /shipwright-forge:analyze)

No mission required — this restores the original product-forge-analyzer as
a first-class surface. Input: a concept description or spec file path. Infer
the goal classes from the input, then run steps 1–2 only (decompose +
score), reading the class packs directly. Write the capability map, the
feasibility/risk matrix, and a recommended-skills list (names + problem
statements, no forged files) to `./forge-analysis/<concept-slug>/analysis.md`.
Do NOT create `.shipwright/`, touch any armory index, or log metrics.
INFEASIBLE items still get a documented pivot. End by offering the
escalation: `/shipwright-forge:run` executes the build with this analysis
consumed as seed (decode reads it like an upstream contract's open half).

## 1 — Decompose by class dimensions

Read the goal classes from Meta. For each active class, load its pack from
`${CLAUDE_PLUGIN_ROOT}/templates/goal-classes/<class>.md` and enumerate the
capabilities the mission needs per dimension. Multi-class missions merge
packs — every dimension of every active class gets a pass. No dimensions
outside the packs (core skills carry no class logic).

## 2 — Score every capability (kept verbatim from PFA)

**Feasibility**: ✅ FEASIBLE (proven patterns, low ambiguity) ·
⚠️ CONDITIONALLY FEASIBLE (depends on budget/timeline/team) ·
🔴 INFEASIBLE (technical limitation, regulatory, physics) ·
❓ UNKNOWN (insufficient information → create a research spike task).

**Risk factors** — score each 1–5: technical complexity, integration risk,
data risk, security risk, vendor risk, scale risk, timeline risk, knowledge
risk. Average ≤1.5 → 🟢 LOW · ≤2.5 → 🟡 MEDIUM · ≤3.5 → 🔴 HIGH · >3.5 →
⚫ CRITICAL.

Write the full matrix to `.shipwright/forge/capability-map.md` (columns:
capability, dimension, class, complexity 1-10, feasibility, risk, deps,
effort, disposition) and a summary into state.md § Capability Map.

## 3 — Armory-first rule (D6; before generating ANYTHING)

For each HIGH/CRITICAL/INFEASIBLE capability, query by capability tags —
**global first, then local**:
1. `~/.claude/shipwright-armory/index.yaml` (create from
   `${CLAUDE_PLUGIN_ROOT}/templates/armory-seed/` if absent — the armory
   never starts empty, D18)
2. `.shipwright/armory/index.yaml`

**Hit** → link the artifact in the capability map and state.md § Armory Refs,
increment its `reuse_count`, log
`metrics.mjs append '{"type":"armory-reuse","artifact":"<id>"}'` — done, do
NOT regenerate. **Miss** → generate (step 4).

## 4 — Generate missing skills

Use `${CLAUDE_PLUGIN_ROOT}/templates/forged-skill.md` — the PFA structure
(problem statement → approach → alternatives → validation criteria → failure
modes → mitigation playbook → go/no-go) plus the mandatory `metrics:` block.
Descriptions follow skill-creator conventions (D12): third person, concrete
triggers, no format inventions.

Write to `.shipwright/armory/skills/<name>/SKILL.md` AND register in the
local index with: capability tags, goal class, risk level, parent mission,
metrics block, `composes_with:`, `reuse_count: 0`, created date,
`provisional: true`. Log `append '{"type":"armory-forge","artifact":"<name>"}'`.

**Forge QA loop (D15)**: for each forged skill run 3 trigger-test prompts
that avoid the skill's own vocabulary, ≥1 from a different domain; record
prompts + fired yes/no in the entry's `trigger_tests`. A skill that fails ≥2
gets its description rewritten and retested once. `provisional` flips to
false on first successful in-mission use (relay does this).

## 5 — Delta mode (`forge delta`)

Re-invoked when RELAY logs a capability gap. Read state.md § Capability
Gaps, compare against `.shipwright/forge/capability-map.md`, decompose and
score ONLY the delta, run armory-first, generate only what is still missing,
clear the handled gap lines (move them to the map), and return the baton to
relay. Never redo the full analysis.

## 6 — Feed CHART + exit gate

The capability map's dependency data IS chart's scaffolding — record deps
explicitly so chart translates capabilities → phases/tasks with no manual
step. Exit gate (S1): every HIGH/CRITICAL/INFEASIBLE item has a skill or an
armory ref. INFEASIBLE items also get a documented pivot (like PFA's
copilot-not-autopilot pattern). Then update state.md and render:
`node ${CLAUDE_PLUGIN_ROOT}/scripts/render-map.mjs`

Scoring rubric detail + worked matrix: `references/scoring.md`.
