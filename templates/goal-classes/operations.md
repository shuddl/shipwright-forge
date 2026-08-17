# Goal Class: operations

## Capability Dimensions (forge)
1. **Process Map** — current vs. target flow, handoffs, failure points
2. **Resources** — people, tools, budget the process consumes
3. **Stakeholders** — who owns, approves, and is affected
4. **Schedule** — cadence, deadlines, sequencing constraints
5. **Risk** — what breaks, blast radius, rollback

## Default Phase Sequence (chart)
map → design → pilot → rollout → verify

## Gate Templates (numeric exit criteria)
- map: "current-state process map doc exists covering ≥ N steps with owners named" — evidence: self-authored + command (file check)
- design: "SOP doc exists; every step has an owner and a verification method" — evidence: command
- pilot: "≥ 1 pilot run completed with evidence artifact (log, filled checklist, or export)" — evidence: external. REQUIRES ≥1 command or external item (D14).
- rollout: "checklist completion count = 100% across all rollout units" — evidence: command
- verify: "post-rollout metric captured and compared against the map-phase baseline" — evidence: command

## Verification Harness (gate)
- [command] sop-exists :: file $SOP_PATH
- [command] checklist-complete :: grep -c "\\[x\\]" $CHECKLIST_FILE (assert = total item count)
- [external] pilot-evidence :: file $PILOT_ARTIFACT (export/log from the real system)
- [command] step-count :: count $PROCESS_DOC_SECTIONS >= $N

## Notes
- Pilot evidence must come from the real system being operated, not a document the agent wrote about it (D14).
