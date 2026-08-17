#!/bin/bash
# Open the Mission Map in the default browser, debounced.
# A marker file (.shipwright/.map-last-opened) prevents duplicate tabs:
# re-renders within 10 minutes never spawn a new one. The live view's
# 20-second meta refresh keeps an already-open tab current.
# Usage: open-map.sh [--dry-run]   (run from the mission root)

MAP=".shipwright/map.html"
MARKER=".shipwright/.map-last-opened"
TTL=600

if [ ! -f "$MAP" ]; then
  echo "open-map: no $MAP yet (render first)" >&2
  exit 1
fi

if [ -f "$MARKER" ]; then
  AGE=$(( $(date +%s) - $(stat -f%m "$MARKER" 2>/dev/null || stat -c%Y "$MARKER" 2>/dev/null || echo 0) ))
  if [ "$AGE" -lt "$TTL" ]; then
    echo "open-map: opened ${AGE}s ago — tab is live-refreshing, not opening another"
    exit 0
  fi
fi

if [ "$1" = "--dry-run" ]; then
  echo "open-map: would open $MAP and touch $MARKER"
  exit 0
fi

touch "$MARKER"
case "$(uname -s)" in
  Darwin) open "$MAP" ;;
  Linux) xdg-open "$MAP" >/dev/null 2>&1 & ;;
  MINGW*|MSYS*|CYGWIN*) start "" "$MAP" ;;
  *) echo "open-map: unknown platform — open $MAP manually" ;;
esac
echo "open-map: opened $MAP"
