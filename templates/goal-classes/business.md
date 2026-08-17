# Goal Class: business

## Capability Dimensions (forge)
1. **Offer & Positioning** — what is sold, to whom, why it wins
2. **ICP & Market** — ideal customer profile, segment size, reachable pool
3. **Pricing & Unit Economics** — price points, CAC/LTV, margin structure (pricing DECISIONS route to `pricing-architect` — D12; this pack never re-implements pricing logic)
4. **Channel / GTM** — where demand is found and converted
5. **Pipeline & Sales Motion** — capture, qualify, close mechanics
6. **Delivery / Fulfillment** — how the promise is kept after purchase
7. **Legal & Compliance** — contracts, terms, regulatory exposure
8. **Finance & Cash** — runway, billing, collections
9. **Measurement** — the numbers that prove the motion works

## Default Phase Sequence (chart)
thesis → offer-design → validation-sprint → launch → scale-loop

## Gate Templates (numeric exit criteria)
- thesis: "≥ 5 discovery conversations logged with evidence file; ICP doc exists with ≥ 3 named segments" — evidence: external + self-authored
- offer-design: "offer doc exists; unit-economics sheet exists with CAC/LTV cells computed, LTV:CAC ≥ 3 or an explicit exception logged in the Decision Log" — evidence: command (cell assertion) + self-authored
- validation-sprint: "≥ N qualified pipeline entries in pipeline sheet; ≥ 1 pricing test result recorded" — evidence: command + external. REQUIRES ≥1 command or external item (D14).
- launch: "pricing page/offer doc published at URL (reachable); launch checklist 100% complete" — evidence: external (URL check). REQUIRES ≥1 command or external item (D14).
- scale-loop: "baseline metric captured + 1 full loop iteration logged with before/after numbers" — evidence: command

## Verification Harness (gate)
Evidence-file checks and spreadsheet cell assertions via script, not vibes:
- [command] evidence-files :: count $EVIDENCE_GLOB >= $N
- [command] sheet-cells :: grep "$CELL_PATTERN" $SHEET_EXPORT_FILE
- [external] published-url :: url $URL
- [self-authored] docs :: file $DOC_PATH

## Notes
- This pack is how any mission gains the business layer: a software product mission stacks `software + business` and gets commercial gates alongside code gates.
- "Minimum Complete Outcome" replaces MVP semantics; internal field stays `mvp`.
- Validation and launch gates can never be satisfied by 100% self-authored evidence — the agent grading its own homework is not a gate (D14).
