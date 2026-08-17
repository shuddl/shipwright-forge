#!/bin/bash
# PostToolUse hook (Write|Edit): heuristic design-system violation detector.
# Checks UI files for hardcoded values that should use tokens.
# Advisory only (exit 0).

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

# Only check UI-relevant files
case "$FILE_PATH" in
  *.tsx|*.jsx|*.vue|*.svelte|*.css|*.scss) ;;
  *) exit 0 ;;
esac

# Skip token/theme definition files themselves
case "$FILE_PATH" in
  *token*|*theme*|*tailwind.config*) exit 0 ;;
esac

if [ ! -f "$FILE_PATH" ]; then
  exit 0
fi

VIOLATIONS=""

# Hardcoded hex colors
HEX_COUNT=$(grep -cE '#[0-9a-fA-F]{3,8}[^-]' "$FILE_PATH" 2>/dev/null || echo "0")
if [ "$HEX_COUNT" -gt 0 ]; then
  VIOLATIONS="$VIOLATIONS Found $HEX_COUNT hardcoded color value(s);"
fi

# Hardcoded rgb/rgba/hsl
RGB_COUNT=$(grep -cE 'rgb[a]?\(' "$FILE_PATH" 2>/dev/null || echo "0")
if [ "$RGB_COUNT" -gt 0 ]; then
  VIOLATIONS="$VIOLATIONS Found $RGB_COUNT rgb/rgba color(s);"
fi

# Excessive hardcoded px values (more than 5 suggests missing spacing tokens)
PX_COUNT=$(grep -cE ':\s*[0-9]+px' "$FILE_PATH" 2>/dev/null || echo "0")
if [ "$PX_COUNT" -gt 5 ]; then
  VIOLATIONS="$VIOLATIONS Found $PX_COUNT hardcoded px values (use spacing tokens);"
fi

# Hardcoded font-size
FONT_COUNT=$(grep -cE 'font-size:\s*[0-9]' "$FILE_PATH" 2>/dev/null || echo "0")
if [ "$FONT_COUNT" -gt 0 ]; then
  VIOLATIONS="$VIOLATIONS Found $FONT_COUNT hardcoded font-size(s);"
fi

if [ -n "$VIOLATIONS" ]; then
  echo "🎨 Shipwright Design Lint [$FILE_PATH]:$VIOLATIONS Use design tokens."
fi

exit 0
