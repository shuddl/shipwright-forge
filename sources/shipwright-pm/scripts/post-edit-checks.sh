#!/bin/bash
# PostToolUse hook (Write|Edit): warns on untracked edits, runs quick checks.
# This hook is advisory (exit 0); it does NOT block edits.

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

# Skip if no file path or if editing state files
if [ -z "$FILE_PATH" ] || [[ "$FILE_PATH" == *".shipwright/"* ]]; then
  exit 0
fi

# Skip if no shipwright project
if [ ! -f ".shipwright/state.md" ]; then
  exit 0
fi

OUTPUT=""

# Check 1: warn if no task is in-progress
INPROG_LINE=$(grep "| in-progress |" .shipwright/state.md 2>/dev/null | head -1)
if [ -z "$INPROG_LINE" ]; then
  OUTPUT="⚠️ Shipwright: File '$FILE_PATH' modified but no task is in-progress. Start a task first or create one for this work."
fi

# Check 2: run tests if available (JS/TS stack)
if [ -f "package.json" ]; then
  HAS_TEST=$(jq -e '.scripts.test' package.json 2>/dev/null)
  if [ $? -eq 0 ] && [ "$HAS_TEST" != "null" ]; then
    TEST_OUT=$(npm test -- --watchAll=false 2>&1)
    if [ $? -ne 0 ]; then
      OUTPUT="$OUTPUT
⚠️ Shipwright: Tests failing after editing $FILE_PATH."
    fi
  fi

  HAS_LINT=$(jq -e '.scripts.lint' package.json 2>/dev/null)
  if [ $? -eq 0 ] && [ "$HAS_LINT" != "null" ]; then
    LINT_OUT=$(npm run lint 2>&1)
    if [ $? -ne 0 ]; then
      OUTPUT="$OUTPUT
⚠️ Shipwright: Lint errors after editing $FILE_PATH."
    fi
  fi
fi

# Check 3: run tests if available (Python stack)
if [ -f "pyproject.toml" ] || [ -f "setup.py" ]; then
  if command -v pytest &>/dev/null; then
    PYTEST_OUT=$(pytest --tb=no -q 2>&1)
    if [ $? -ne 0 ]; then
      OUTPUT="$OUTPUT
⚠️ Shipwright: Python tests failing after editing $FILE_PATH."
    fi
  fi
fi

# Output warnings (if any)
if [ -n "$OUTPUT" ]; then
  echo "$OUTPUT"
fi

exit 0
