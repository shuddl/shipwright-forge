# Goal Class: content

## Capability Dimensions (forge)
1. **Narrative / Angle** — the one idea that makes this worth attention
2. **Asset Production** — drafts, media, editing pipeline
3. **Distribution Channels** — owned, earned, paid surfaces and their mechanics
4. **Repurposing Matrix** — one asset → N formats/surfaces
5. **Measurement** — baseline and per-piece performance capture

## Default Phase Sequence (chart)
angle → produce → package → distribute → measure

## Gate Templates (numeric exit criteria)
- angle: "angle doc exists with 1 core narrative + ≥ 3 supporting hooks" — evidence: self-authored + command (file check)
- produce: "≥ N asset drafts exist as files (count check)" — evidence: command
- package: "≥ N assets in final format; repurposing matrix filled for each" — evidence: command
- distribute: "published URLs exist and respond; scheduled-send confirmations captured" — evidence: external. REQUIRES ≥1 command or external item (D14).
- measure: "baseline metric captured in a dated evidence file" — evidence: command + external

## Verification Harness (gate)
- [command] asset-count :: count $DRAFT_GLOB >= $N
- [external] published :: url $URL
- [external] send-confirm :: file $CONFIRMATION_EXPORT (connector export or screenshot)
- [command] baseline :: grep "$METRIC_PATTERN" $BASELINE_FILE

## Notes
- Stacks naturally with `business` for paid content products (newsletter, course): content gates prove the assets exist and shipped; business gates prove someone pays.
- Distribution gates can never be satisfied by 100% self-authored evidence (D14).
