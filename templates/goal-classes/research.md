# Goal Class: research

## Capability Dimensions (forge)
1. **Question** — the decision this research must inform, stated falsifiably
2. **Evidence Sources** — where truth lives and how to reach it
3. **Synthesis** — turning sources into a defensible position
4. **Decision** — the recorded call the research produces

## Default Phase Sequence (chart)
frame → gather → synthesize → decide

## Gate Templates (numeric exit criteria)
- frame: "research question doc exists; question is falsifiable; decision-owner named" — evidence: self-authored + command (file check)
- gather: "source count ≥ N with citations file (URL or document reference per source)" — evidence: command + external
- synthesize: "synthesis doc exists; every claim maps to ≥ 1 citation" — evidence: command
- decide: "decision record written with the call, the evidence weight, and the revisit trigger" — evidence: self-authored + command

## Verification Harness (gate)
- [command] citation-count :: count $CITATIONS_ENTRIES >= $N
- [external] sources-reachable :: url $SAMPLE_SOURCE_URLS
- [command] synthesis-exists :: file $SYNTHESIS_PATH
- [command] decision-record :: grep "$DECISION_PATTERN" $DECISION_FILE

## Notes
- The gather gate's citations must point at external sources — a citations file listing only agent-authored documents fails D14.
- Research missions frequently stack with the class whose decision they feed (e.g. `research + business` for a market entry call).
