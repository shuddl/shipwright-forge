#!/bin/bash
# shipwright-forge verification harness runner.
# Executes the current phase's harness lines from .shipwright/state.md and
# prints per-check PASS/FAIL with evidence tags (D14). Exit 0 = all pass.
#
# Harness line format (inside the '### Phase: <name>' block):
#   - [command] tests :: run npm test
#   - [command] asset-count :: count drafts/issue-*.md >= 4
#   - [command] cells :: grep "LTV:CAC" finance/unit-economics.csv
#   - [self-authored] prd :: file .shipwright/epics/mvp/discovery.md
#   - [external] published :: url https://example.com/pricing
#
# Usage: verify.sh [phase-name]   (default: Current Phase from Meta)

set -u
STATE=".shipwright/state.md"
if [ ! -f "$STATE" ]; then
  echo "verify: no $STATE — run /shipwright-forge:chart first" >&2
  exit 2
fi

PHASE="${1:-}"
if [ -z "$PHASE" ]; then
  PHASE=$(grep -m1 -E '^\- \*\*Current Phase\*\*:' "$STATE" | sed -E 's/^- \*\*Current Phase\*\*:[[:space:]]*//')
fi
if [ -z "$PHASE" ]; then
  echo "verify: could not determine current phase" >&2
  exit 2
fi

# Extract harness lines for this phase block
HARNESS=$(awk -v phase="### Phase: $PHASE" '
  $0 == phase { inphase=1; next }
  /^### Phase:/ { inphase=0 }
  /^## / { inphase=0 }
  inphase && /^[[:space:]]+- \[(command|external|self-authored)\]/ { sub(/^[[:space:]]+- /, ""); print }
' "$STATE")

if [ -z "$HARNESS" ]; then
  echo "VERDICT: FAIL — phase '$PHASE' has no verification harness defined (undefined harness = automatic FAIL)"
  exit 1
fi

PASS=0; FAIL=0
N_COMMAND=0; N_EXTERNAL=0; N_SELF=0

# Phase D transparency: every harness execution is transcribed verbatim —
# command, source phase, provenance tag, and stderr tail on failure — to a
# dated log the gate report points at. Visibility, not restriction.
mkdir -p .shipwright/gates
TRANSCRIPT=".shipwright/gates/harness-$(date +%Y-%m-%d).log"
echo "── harness run $(date -u +%Y-%m-%dT%H:%M:%SZ) · phase: $PHASE ──" >> "$TRANSCRIPT"

while IFS= read -r line; do
  TAG=$(echo "$line" | sed -E 's/^\[([a-z-]+)\].*/\1/')
  NAME=$(echo "$line" | sed -E 's/^\[[a-z-]+\][[:space:]]*([^:]*[^ :])[[:space:]]*::.*/\1/')
  SPEC=$(echo "$line" | sed -E 's/^.*::[[:space:]]*//')
  KIND=$(echo "$SPEC" | awk '{print $1}')
  ARGS=$(echo "$SPEC" | cut -d' ' -f2-)

  case "$TAG" in
    command) N_COMMAND=$((N_COMMAND+1)) ;;
    external) N_EXTERNAL=$((N_EXTERNAL+1)) ;;
    self-authored) N_SELF=$((N_SELF+1)) ;;
  esac

  OK=1
  DETAIL=""
  case "$KIND" in
    run)
      OUT=$(bash -c "$ARGS" 2>&1); RC=$?
      [ $RC -eq 0 ] || { OK=0; DETAIL=$(echo "$OUT" | tail -3 | tr '\n' ' '); }
      ;;
    file)
      [ -e "$ARGS" ] || { OK=0; DETAIL="missing: $ARGS"; }
      ;;
    count)
      GLOB=$(echo "$ARGS" | sed -E 's/[[:space:]]*>=.*//')
      MIN=$(echo "$ARGS" | sed -E 's/.*>=[[:space:]]*//')
      FOUND=$(bash -c "ls -1 $GLOB 2>/dev/null | wc -l" | tr -d ' ')
      [ "$FOUND" -ge "$MIN" ] 2>/dev/null || { OK=0; DETAIL="found $FOUND, need >= $MIN ($GLOB)"; }
      ;;
    grep)
      PAT=$(echo "$ARGS" | sed -E 's/^"([^"]*)".*/\1/')
      TARGET=$(echo "$ARGS" | sed -E 's/^"[^"]*"[[:space:]]*//')
      grep -q -E "$PAT" $TARGET 2>/dev/null || { OK=0; DETAIL="pattern '$PAT' not found in $TARGET"; }
      ;;
    url)
      for U in $ARGS; do
        curl -sfI --max-time 10 "$U" >/dev/null 2>&1 || { OK=0; DETAIL="unreachable: $U"; }
      done
      ;;
    *)
      OK=0; DETAIL="unknown check kind '$KIND' (valid: run file count grep url)"
      ;;
  esac

  if [ "$OK" -eq 1 ]; then
    PASS=$((PASS+1)); echo "PASS [$TAG] $NAME :: $SPEC"
    echo "PASS [$TAG] $NAME :: $SPEC" >> "$TRANSCRIPT"
  else
    FAIL=$((FAIL+1)); echo "FAIL [$TAG] $NAME :: $SPEC — $DETAIL"
    { echo "FAIL [$TAG] $NAME :: $SPEC"; echo "  stderr/detail: $DETAIL"; } >> "$TRANSCRIPT"
  fi
done <<< "$HARNESS"
echo "(transcript → $TRANSCRIPT)"

TOTAL=$((PASS+FAIL))
echo "---"
echo "HARNESS: $PASS/$TOTAL passed · evidence mix: $N_COMMAND command / $N_EXTERNAL external / $N_SELF self-authored"
if [ "$N_COMMAND" -eq 0 ] && [ "$N_EXTERNAL" -eq 0 ] && [ "$N_SELF" -gt 0 ]; then
  echo "⚠ THEATER RISK — every check is self-authored evidence; add ≥1 command or external check (D14)"
fi
[ "$FAIL" -eq 0 ] && exit 0 || exit 1
