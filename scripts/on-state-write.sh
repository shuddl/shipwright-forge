#!/bin/bash
# PostToolUse hook (Write|Edit): when .shipwright/state.md is written,
# log a state-write event and re-render the Mission Map.
# This hook is what makes D3 (100% map freshness) mechanical, not aspirational.
# Advisory exit codes only — never blocks the edit.

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty' 2>/dev/null)

case "$FILE_PATH" in
  */.shipwright/state.md|.shipwright/state.md) ;;
  *) exit 0 ;;
esac

# Mission root = parent of the .shipwright directory that holds state.md
STATE_DIR=$(dirname "$FILE_PATH")
MISSION_ROOT=$(dirname "$STATE_DIR")
cd "$MISSION_ROOT" 2>/dev/null || exit 0

node "${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs" append '{"type":"state-write"}' >/dev/null 2>&1

if node "${CLAUDE_PLUGIN_ROOT}/scripts/render-map.mjs" >/dev/null 2>&1; then
  echo "🗺️  Mission Map re-rendered → .shipwright/map.html"
else
  echo "⚠️  shipwright-forge: map render failed after writing $FILE_PATH — run /shipwright-forge:map to diagnose."
fi

exit 0
