#!/bin/bash
# shipwright-forge permanent self-audit — every DoD claim, re-runnable.
# Run from the repo root: bash scripts/audit.sh   (exit 0 only if ALL pass)
set -u
cd "$(dirname "$0")/.." || exit 2
PASS=0; FAIL=0
ok()  { PASS=$((PASS+1)); echo "PASS $1"; }
bad() { FAIL=$((FAIL+1)); echo "FAIL $1${2:+ — $2}"; }

# 1 — placeholder grep (plugin tree; sources/ is read-only reference).
# Patterns are bracketed so this script never trips its own check.
PG='TOD[O]\|TB[D]\|PLACEHOLDE[R]\|FIXM[E]'
if grep -rn "$PG" --exclude-dir=sources --exclude-dir=.git --exclude-dir=node_modules . >/dev/null 2>&1; then
  bad "placeholder-grep" "$(grep -rln "$PG" --exclude-dir=sources --exclude-dir=.git . | head -3 | tr '\n' ' ')"
else ok "placeholder-grep = 0 hits"; fi

# 2 — every SKILL.md ≤150 lines
LONG=$(wc -l skills/*/SKILL.md | awk '$1>150 && $2!="total" {print $2}')
[ -z "$LONG" ] && ok "skill-length: all ≤150 lines" || bad "skill-length" "$LONG"

# 3 — banned-jargon over map default-visible text (all three fixture states)
JARGON_FAIL=""
for f in fresh midflight complete; do
  T=$(mktemp -d) && cp -R "fixtures/$f/." "$T/" 2>/dev/null
  (cd "$T" && node "$OLDPWD/scripts/render-map.mjs" >/dev/null 2>&1)
  TEXT=$(node scripts/visible-text.mjs "$T/.shipwright/map.html" 2>/dev/null)
  echo "$TEXT" | grep -qiE '\bT-[0-9]+|\bH-[0-9]+|\b(builder|operator|sentinel|pathfinder|forgemaster)\b|harness|\bDoD\b|\bgate\b|strike|\brelay\b|\bbaton\b|\[command\]|\[external\]|\[self-authored\]|[0-9]{4}-[0-9]{2}-[0-9]{2}T|\bphase\b|\btask\b' && JARGON_FAIL="$JARGON_FAIL $f"
  rm -rf "$T"
done
[ -z "$JARGON_FAIL" ] && ok "map-jargon: 0 leaks across 3 fixture states" || bad "map-jargon" "$JARGON_FAIL"

# 4 — metrics hand-trace: recount one gate verdict from raw events, match rollup
node --input-type=module - <<'EOF' >/dev/null 2>&1 && ok "metrics-hand-trace: rollup matches raw-event recount" || bad "metrics-hand-trace"
import { readFileSync } from "node:fs";
import { computeRollup } from "./scripts/metrics.mjs";
const ev = JSON.parse(readFileSync("fixtures/gate-fail/.shipwright/metrics.json","utf8")).events;
const first = new Map();
for (const e of ev.filter(e=>e.type==="gate")) if (!first.has(e.gate)) first.set(e.gate, e.verdict);
const recount = [...first.values()].filter(v=>v==="PASS").length / first.size;
if (computeRollup(ev).firstPassGateRate !== recount) process.exit(1);
EOF

# 5 — all 9 legacy aliases resolve as command files
MISSING_ALIAS=""
for c in init-project plan-phase next-task gate-check status pickup release-plan ship-release design-system; do
  [ -f "commands/$c.md" ] || MISSING_ALIAS="$MISSING_ALIAS $c"
done
[ -z "$MISSING_ALIAS" ] && ok "legacy-aliases: 9/9 resolve" || bad "legacy-aliases" "$MISSING_ALIAS"

# 6 — armory seed 0001 present in the global index
grep -q 'id: "0001"' "$HOME/.claude/shipwright-armory/index.yaml" 2>/dev/null \
  && ok "armory-seed 0001 in global index" || bad "armory-seed" "global index missing 0001"

# 7 — hooks.json registers the state-write render hook
grep -q "on-state-write.sh" hooks/hooks.json && ok "state-write render hook registered" || bad "render-hook"

# 8 — kept tests all green
node --test tests/engine.test.mjs >/dev/null 2>&1 && ok "tests: all green" || bad "tests" "node --test tests/engine.test.mjs"

# 9 — stop-guard scoping, both directions: a release-plan in-progress row
#     alone never blocks; a real in-progress task still does
T=$(mktemp -d) && cp -R fixtures/fresh/. "$T/"
printf '\n## Release Plan\n| Release | Outcome | Phases | Status | Shipped |\n|---------|---------|--------|--------|---------|\n| mvp | everything | P1 | in-progress | ❌ |\n' >> "$T/.shipwright/state.md"
R9A=$(cd "$T" && echo '{"stop_hook_active":false}' | CLAUDE_PLUGIN_ROOT="$OLDPWD" bash "$OLDPWD/scripts/stop-guard.sh" 2>/dev/null)
rm -rf "$T"
T=$(mktemp -d) && cp -R fixtures/midflight/. "$T/"
R9B=$(cd "$T" && echo '{"stop_hook_active":false}' | CLAUDE_PLUGIN_ROOT="$OLDPWD" bash "$OLDPWD/scripts/stop-guard.sh" 2>/dev/null)
if echo "$R9A" | grep -q '"decision"'; then bad "stop-guard-scope" "release row tripped the task guard"
elif ! echo "$R9B" | grep -q '"decision": "block"'; then bad "stop-guard-scope" "real in-progress task no longer blocks"
else ok "stop-guard-scope: release row ignored, real task still blocks"; fi

# 10 — loop-guard stop is never silent (stop_hook_active=true still reports)
R10=$(cd "$T" && echo '{"stop_hook_active":true}' | CLAUDE_PLUGIN_ROOT="$OLDPWD" bash "$OLDPWD/scripts/stop-guard.sh" 2>/dev/null)
rm -rf "$T"
echo "$R10" | grep -q 'MISSION PAUSED' && ok "stop-guard-loop-guard: pause block printed" || bad "stop-guard-loop-guard" "silent stop"

echo "---"
echo "AUDIT: $PASS passed · $FAIL failed"
[ "$FAIL" -eq 0 ] && exit 0 || exit 1
