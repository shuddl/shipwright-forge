#!/bin/bash
# Stop hook: blocks Claude from stopping if relay tasks are still in-progress.
# MUST check stop_hook_active to prevent infinite loops.
# The relay's only legal halts are: GATE, HOLD, 3-STRIKE, DEADLOCK (§ stop conditions).
# Any other halt is a bug — this guard blocks it or logs it as a relay idle event.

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

# Count in-progress tasks
INPROG=$(grep -c "| in-progress |" .shipwright/state.md 2>/dev/null || true)
INPROG=${INPROG:-0}

if [ "$INPROG" -gt 0 ]; then
  echo "{\"decision\": \"block\", \"reason\": \"shipwright-forge: $INPROG task(s) are still in-progress. Complete them, mark them done, or mark them blocked/needs-human with a reason in .shipwright/state.md before stopping. Legal stop conditions are only: GATE, HOLD, 3-STRIKE, DEADLOCK.\"}"
  exit 0
fi

# Idle detection: stopping while todo work remains in an active phase is a
# potential D7 violation — log it as a relay-stop event so the metrics ledger
# (Relay idle events) is computed from logged facts, not vibes.
OPEN_TASKS=$(grep -c "| todo |" .shipwright/state.md 2>/dev/null || true)
OPEN_TASKS=${OPEN_TASKS:-0}
PHASE_ACTIVE=$(grep -cE '^\- \*\*Status\*\*: in-progress' .shipwright/state.md 2>/dev/null || true)
PHASE_ACTIVE=${PHASE_ACTIVE:-0}

if [ "$OPEN_TASKS" -gt 0 ] && [ "$PHASE_ACTIVE" -gt 0 ]; then
  node "${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs" append "{\"type\":\"relay-stop\",\"reason\":\"stopped-with-todos\",\"todos\":$OPEN_TASKS}" >/dev/null 2>&1
  echo "⚠️  shipwright-forge: stopped with $OPEN_TASKS todo task(s) remaining — logged as a potential relay idle event. If this halt was not GATE/HOLD/3-STRIKE/DEADLOCK, resume with /shipwright-forge:relay."
fi

exit 0
