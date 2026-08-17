#!/bin/bash
# Stop hook: blocks Claude from stopping if tasks are still in-progress.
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

# Count in-progress tasks
INPROG=$(grep -c "| in-progress |" .shipwright/state.md 2>/dev/null || echo "0")

if [ "$INPROG" -gt 0 ]; then
  # Return JSON to block stopping
  echo "{\"decision\": \"block\", \"reason\": \"Shipwright: $INPROG task(s) are still in-progress. Complete them, mark them done, or explicitly mark them blocked with a reason in .shipwright/state.md before stopping.\"}"
  exit 0
fi

# No in-progress tasks; allow stop
exit 0
