# PHASE GATE: $PHASE_NAME (Release: $RELEASE_NAME)

- **Verdict**: $PASS_OR_FAIL — no partial passes; 9/10 = FAIL
- **Tasks**: $X/$Y verified as done
- **Exit Criteria**: $X/$Y met
- **Strikes on this gate**: $N/3 (3 same-criterion failures → escalate with full diagnostic; if the stall is $-material, run glass-box instead of retrying harder — D12)

## Evidence Provenance (D14)
| Criterion | Evidence | Tag |
|-----------|----------|-----|
| $CRITERION | $POINTER | command / external / self-authored |

Mix: $N_COMMAND command · $N_EXTERNAL external · $N_SELF self-authored
$THEATER_BANNER_IF_100PCT_SELF_AUTHORED
(banner text when triggered: `⚠ THEATER RISK — every criterion satisfied by agent-authored evidence; add ≥1 command or external check`)
Business-pack validation and launch gates REQUIRE ≥1 command or external item — absence = FAIL.

## ✅ PASSED
- $CRITERION: $EVIDENCE

## ❌ FAILED
- $CRITERION: $WHAT_FAILED → $FIX_REQUIRED (rework task: $T_ID)

## Harness Results
- $CHECK_NAME: $PASS_OR_FAIL ($COMMAND_OR_CHECK)

A phase with an undefined harness is an automatic FAIL (missing verification tooling).

## Actions Taken
- metrics.json: gate event appended (gate id, verdict, criteria pass count, rework tasks, timestamps)
- Mission Map re-rendered; snapshot archived to `.shipwright/map-archive/$PHASE-$DATE.html` on PASS (D17)
- On PASS (non-final phase): mini-DECODE + `chart` auto-run for next phase
- On PASS (final phase of final release): proceed to `ship`
- On FAIL: Phase Status → blocked; rework tasks created; relay resumes
