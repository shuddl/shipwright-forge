---
name: ship
description: S5 of the relay loop. Final verification and release. Runs the class-appropriate pre-ship checklist, checks the S0 mission DoD line-by-line (any ❌ blocks ship), generates the changelog and launch guidance, then hands off to retro. Absorbs ship-release.
argument-hint: "[release-name]"
metrics:
  - name: DoD closure
    target: 100% of Mission DoD lines verified ✅ before ship completes
    verify: the printed DoD checklist in the ship output — every line ✅, each with its named verification executed
---

# S5 SHIP

Fires only when the final phase gate of the final release has passed.

## Pre-ship checklist — ALL must pass

1. **Phase gates**: every phase in this release has status `passed` in
   state.md. Any that do not → report which and stop.
2. **Full harness**: run `bash ${CLAUDE_PLUGIN_ROOT}/scripts/verify.sh` for
   the final phase, plus each earlier phase's harness spot-checked. Software
   missions: full test suite, lint clean, build zero-errors, types clean,
   design audit clean. Other classes: every pack harness check green.
3. **Security/compliance**: software → `npm audit` or stack equivalent
   (report vulnerabilities; advisory-level issues do not block). Business/
   content → confirm legal/compliance tasks from the capability map are
   done.
4. **Environment/handoff**: software → required env vars documented
   (.env.example or README). Other classes → every deliverable's location
   listed in state.md § Armory Refs or the epic file.
5. **Documentation**: README (or the mission's equivalent front door)
   reflects the shipped state.

## The DoD gate (D8 closes here)

Read state.md § Mission DoD. For each line, EXECUTE its named verification
(`— verify:` method) and print the checklist with ✅/❌ and the evidence
pointer. **Any ❌ blocks ship** — create the fix task, hand back to relay,
and stop. No exceptions; the contract written at S0 is the contract checked
at S5.

**Product smoke (paperwork cannot ship as product)**: if no DoD line
verified the working deliverable itself (ran it, served it, opened it),
do NOT declare the mission complete — mark it `needs-human` with: "this
mission's finish line covered documentation only; the deliverable has no
verified line — confirm that was the intent or re-decode the goal."
**Scope honesty**: the completion banner must name what this mission did
NOT cover — any Release Plan rows or roadmap milestones still unbuilt —
so "mission complete" is never read as "product complete."

## If ALL pass

1. **Changelog**: generate a release section in `CHANGELOG.md` (or the
   class-appropriate ledger): header `## [release] - YYYY-MM-DD`, completed
   tasks grouped by category, one bullet per task.
2. Mark the release `complete`, Gate Passed ✅ in state.md.
3. **Launch guidance by class**:
   - software: deploy commands per detected stack (Vercel `vercel --prod`,
     Fly `fly deploy`, Docker `docker build && docker push`, generic
     build + deploy).
   - business/content/operations/research: the publish/send/launch
     checklist — what goes live where, in what order, with the evidence
     capture step for each (post-launch URLs and confirmations feed the
     armory and the retro).
4. **Write the `## Delivery` section** of state.md — the map's completed
   view renders it as the delivery summary. One line per output the owner
   now possesses: `- <label> :: <path-or-url> :: plain: <one instruction,
   what you can do with it next>`. Owner vocabulary only.
5. Log `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs append '{"type":"ship","release":"<name>"}'`,
   render the map (it should be at or near full inversion), and output:
   `🚀 Release <name> is shipped.` If more releases remain, chart the next
   one via `chart` after retro.
6. **Auto-run the `retro` skill** — ship is not complete until retro has
   written the metric report.

## If ANY fail

List each failure with specifics, create fix tasks in state.md, hand the
baton back to `relay`. Output: `❌ Release <name> is NOT ready. N issues to
resolve.`
