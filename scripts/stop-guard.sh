#!/bin/bash
# Stop hook: blocks Claude from stopping if relay TASKS are still in-progress,
# and on ANY other halt of an active mission prints a structured pause block —
# why it stopped and exactly what resumes it. A silent stop is a defect —
# including the loop-guard stop (stop_hook_active=true), which still reports.
# Status greps are scoped to their own state.md sections: the Release Plan and
# phase rows share the task vocabulary, and an unscoped grep made the mvp
# release row (legitimately in-progress for the whole mission) trip the task
# guard on every stop, then the loop guard swallowed the second stop silently
# (v2.5.2 root cause).
# MUST check stop_hook_active to prevent infinite loops.

INPUT=$(cat)
STOP_ACTIVE=$(echo "$INPUT" | jq -r '.stop_hook_active // false')

# No state file = no enforcement
if [ ! -f ".shipwright/state.md" ]; then
  exit 0
fi

STATUS=$(grep -m1 -E '^\- \*\*Status\*\*:' .shipwright/state.md | sed -E 's/.*: *//')
[ "$STATUS" = "complete" ] && exit 0

# Section-scoped counts: task statuses come ONLY from "## Tasks", waiting
# rows ONLY from "## Human Lane".
section() { awk -v h="$1" '$0 ~ "^## "h {f=1; next} /^## / {f=0} f' .shipwright/state.md; }
scount() { local n; n=$(section "$1" | grep -c "| $2 |" 2>/dev/null || true); echo "${n:-0}"; }
INPROG=$(scount "Tasks" "in-progress")
OPEN_TASKS=$(scount "Tasks" "todo")
WAITING=$(scount "Tasks" "needs-human")
LANE_WAIT=$(scount "Human Lane" "waiting")
BLOCKED=$(scount "Tasks" "blocked")
SHORTFALL=$(section "Shortfall" | grep -v '(none)' | grep -c '^- ' 2>/dev/null || true)
SHORTFALL=${SHORTFALL:-0}

# Block once per stop cycle. stop_hook_active=true means one continuation was
# already forced — the loop guard then allows the stop, but never silently:
# it falls through to the pause block below.
if [ "$INPROG" -gt 0 ] && [ "$STOP_ACTIVE" != "true" ]; then
  echo "{\"decision\": \"block\", \"reason\": \"shipwright-forge: $INPROG job(s) are mid-build. Finish them, mark them done, or mark them blocked/needs-human with a reason in .shipwright/state.md — then print the pause block (why stopped + what resumes it) before ending. Legal stops: GATE, HOLD, 3-STRIKE, DEADLOCK, SHORTFALL.\"}"
  exit 0
fi

# Derive the reason so the user is never left guessing
if [ "$INPROG" -gt 0 ]; then
  WHY="$INPROG job(s) are still mid-build after a forced continuation (the loop guard let the turn end)"
  NEXT="/shipwright-forge:relay finishes them or marks them blocked/needs-human"
  node "${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs" append "{\"type\":\"relay-stop\",\"reason\":\"stopped-mid-build\",\"inProgress\":$INPROG}" >/dev/null 2>&1
elif [ "$STATUS" = "gate-check" ]; then
  WHY="a checkpoint is being verified (GATE)"
  NEXT="/shipwright-forge:gate finishes the check; a pass auto-continues the loop"
elif [ "$SHORTFALL" -gt 0 ] && [ "$OPEN_TASKS" -eq 0 ]; then
  # A truthful shortfall is a LEGAL stop — honesty outranks completion.
  WHY="a truthful shortfall is declared: $SHORTFALL item(s) this mission cannot reach as charted (SHORTFALL)"
  NEXT="read state.md § Shortfall, then re-chart, descope, or make the call — nothing was falsely closed"
elif { [ "$WAITING" -gt 0 ] || [ "$LANE_WAIT" -gt 0 ]; } && [ "$OPEN_TASKS" -eq 0 ]; then
  # HOLD is only a legal stop when no selectable work remains (relay D16);
  # with todos still queued the halt is a turn boundary, reported below.
  WHY="$((WAITING + LANE_WAIT)) item(s) are waiting on you (HOLD)"
  NEXT="answer the 'Your move' items on the map, then /shipwright-forge:relay"
elif [ "$BLOCKED" -gt 0 ] && [ "$OPEN_TASKS" -eq 0 ]; then
  WHY="$BLOCKED job(s) are blocked and nothing else is startable (DEADLOCK or 3-STRIKE — see the last gate report)"
  NEXT="/shipwright-forge:status shows the blockers; /shipwright-forge:relay retries rework"
elif [ "$OPEN_TASKS" -gt 0 ]; then
  WHY="the turn ended with $OPEN_TASKS job(s) still queued — this is a turn boundary, NOT one of the five legal stops"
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
