#!/bin/bash
# SessionStart hook: mission banner + staleness nudge.
# If the cwd holds a mission, print where it stands; if it has sat idle,
# say so and point at pickup BEFORE any work happens (the pickup skill's
# never-trust-state rule is only useful if someone remembers to run it).

[ -f .shipwright/state.md ] || exit 0

# Print the engine version so a stale session is visible instantly —
# plugins do NOT auto-update running sessions; restart after upgrades.
V=$(grep -m1 '"version"' "${CLAUDE_PLUGIN_ROOT}/.claude-plugin/plugin.json" 2>/dev/null | sed -E 's/[^0-9.]//g')
echo "⚓ shipwright-forge mission detected (engine v${V:-unknown}):"
grep -m1 -E '\*\*Mission\*\*' .shipwright/state.md
grep -m1 -E '\*\*Current Phase\*\*' .shipwright/state.md
grep -m1 -E '^\- \*\*Status\*\*' .shipwright/state.md

# Staleness: newest relay-log timestamp, else Last Updated
LAST=$(grep -E '^\- [0-9]{4}-[0-9]{2}-[0-9]{2}' .shipwright/state.md 2>/dev/null | tail -1 | sed -E 's/^- ([^ ·]+).*/\1/')
[ -z "$LAST" ] && LAST=$(grep -m1 -E '\*\*Last Updated\*\*' .shipwright/state.md | sed -E 's/.*: *//')
if [ -n "$LAST" ]; then
  LAST_EPOCH=$(date -j -f "%Y-%m-%dT%H:%M" "$(echo "$LAST" | cut -c1-16)" +%s 2>/dev/null || date -d "$LAST" +%s 2>/dev/null)
  if [ -n "$LAST_EPOCH" ]; then
    DAYS=$(( ($(date +%s) - LAST_EPOCH) / 86400 ))
    STATUS=$(grep -m1 -E '^\- \*\*Status\*\*' .shipwright/state.md)
    if [ "$DAYS" -ge 3 ] && ! echo "$STATUS" | grep -q complete; then
      echo "⚠️  Last activity ${DAYS} day(s) ago — run /shipwright-forge:pickup BEFORE resuming (state may have drifted from reality)."
    fi
  fi
fi

echo 'Map: .shipwright/map.html · Fleet: ~/.claude/shipwright-armory/fleet.html'
echo '/shipwright-forge:status | :relay | :pickup | :fleet'
exit 0
