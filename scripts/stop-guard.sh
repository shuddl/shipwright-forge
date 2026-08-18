#!/bin/bash
# Stop hook: blocks Claude from stopping if relay tasks are still in-progress,
# and on ANY other halt of an active mission prints a structured pause block —
# why it stopped and exactly what resumes it. A silent stop is a defect.
# MUST check stop_hook_active to prevent infinite loops.

INPUT=$(cat)
STOP_ACTIVE=$(echo "$INPUT" | jq -r '.stop_hook_active // false')

# CRITICAL: if stop hook already fired and forced continuation, allow stop.
if [ "$STOP_ACTIVE" = "true" ]; then
  exit 0
fi

# No state file = no enforcement
if [ ! -f ".shipwright/state.md" ]; then
  exit 0
fi

STATUS=$(grep -m1 -E '^\- \*\*Status\*\*:' .shipwright/state.md | sed -E 's/.*: *//')
[ "$STATUS" = "complete" ] && exit 0

count() { local n; n=$(grep -c "$1" .shipwright/state.md 2>/dev/null || true); echo "${n:-0}"; }
INPROG=$(count "| in-progress |")
OPEN_TASKS=$(count "| todo |")
WAITING=$(count "| needs-human |")
LANE_WAIT=$(count "| waiting |")
BLOCKED=$(count "| blocked |")

if [ "$INPROG" -gt 0 ]; then
  echo "{\"decision\": \"block\", \"reason\": \"shipwright-forge: $INPROG job(s) are mid-build. Finish them, mark them done, or mark them blocked/needs-human with a reason in .shipwright/state.md — then print the pause block (why stopped + what resumes it) before ending. Legal stops: GATE, HOLD, 3-STRIKE, DEADLOCK.\"}"
  exit 0
fi

# Derive the reason so the user is never left guessing
if [ "$STATUS" = "gate-check" ]; then
  WHY="a checkpoint is being verified (GATE)"
  NEXT="/shipwright-forge:gate finishes the check; a pass auto-continues the loop"
elif [ "$WAITING" -gt 0 ] || [ "$LANE_WAIT" -gt 0 ]; then
  WHY="$((WAITING + LANE_WAIT)) item(s) are waiting on you (HOLD)"
  NEXT="answer the 'Your move' items on the map, then /shipwright-forge:relay"
elif [ "$BLOCKED" -gt 0 ] && [ "$OPEN_TASKS" -eq 0 ]; then
  WHY="$BLOCKED job(s) are blocked and nothing else is startable (DEADLOCK or 3-STRIKE — see the last gate report)"
  NEXT="/shipwright-forge:status shows the blockers; /shipwright-forge:relay retries rework"
elif [ "$OPEN_TASKS" -gt 0 ]; then
  WHY="the turn ended with $OPEN_TASKS job(s) still queued — this is a turn boundary, NOT one of the four legal stops"
  NEXT="/shipwright-forge:relay resumes the build immediately"
  node "${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs" append "{\"type\":\"relay-stop\",\"reason\":\"stopped-with-todos\",\"todos\":$OPEN_TASKS}" >/dev/null 2>&1
else
  WHY="all charted jobs are done; the next stage (checkpoint, next step, or ship) has not run yet"
  NEXT="/shipwright-forge:relay advances to it"
fi

echo "⚓ MISSION PAUSED — $WHY"
echo "▶ Next: $NEXT"
echo "  Anytime: /shipwright-forge:status (the picture) · map: .shipwright/map.html · fresh session? run /shipwright-forge:pickup first"
exit 0
