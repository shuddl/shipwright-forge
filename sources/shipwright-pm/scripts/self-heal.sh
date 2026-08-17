#!/bin/bash
# Utility script for self-healing: attempts common automated fixes.
# Called from skills/agents, not from hooks.
# Usage: self-heal.sh <action> [target]
# Actions: tests, lint, format, types, build

ACTION=$1
TARGET=${2:-.}

case "$ACTION" in
  tests)
    if [ -f "package.json" ]; then
      npm test -- --watchAll=false 2>&1
    elif [ -f "pyproject.toml" ] || [ -f "setup.py" ]; then
      pytest 2>&1
    elif [ -f "go.mod" ]; then
      go test ./... 2>&1
    else
      echo "No recognized test runner found." >&2
      exit 1
    fi
    ;;
  lint)
    if [ -f "package.json" ]; then
      npm run lint -- --fix 2>&1 || npm run lint 2>&1
    elif command -v ruff &>/dev/null; then
      ruff check --fix "$TARGET" 2>&1
    else
      echo "No recognized linter found." >&2
      exit 1
    fi
    ;;
  format)
    if [ -f "package.json" ]; then
      npx prettier --write "$TARGET" 2>&1
    elif command -v black &>/dev/null; then
      black "$TARGET" 2>&1
    else
      echo "No recognized formatter found." >&2
      exit 1
    fi
    ;;
  types)
    if command -v tsc &>/dev/null; then
      tsc --noEmit 2>&1
    elif command -v mypy &>/dev/null; then
      mypy "$TARGET" 2>&1
    else
      echo "No recognized type checker found." >&2
      exit 1
    fi
    ;;
  build)
    if [ -f "package.json" ]; then
      npm run build 2>&1
    elif [ -f "go.mod" ]; then
      go build ./... 2>&1
    else
      echo "No recognized build command found." >&2
      exit 1
    fi
    ;;
  *)
    echo "Unknown action: $ACTION. Valid: tests, lint, format, types, build" >&2
    exit 1
    ;;
esac
