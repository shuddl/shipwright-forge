---
name: map
description: Force a Mission Map re-render, print its path, and optionally open it. Diagnoses render failures. Callable anytime; the map is otherwise maintained automatically by the state-write hook and stage skills.
argument-hint: "[open]"
metrics:
  - name: map freshness
    target: 100% of state writes have a same-turn map render
    verify: metrics.mjs rollup → mapFreshness == 1 (map-render events ≥ state-write events)
---

# MAP

1. Run `node ${CLAUDE_PLUGIN_ROOT}/scripts/render-map.mjs` from the mission
   root and report the result.
2. On failure, diagnose: missing `.shipwright/state.md`? malformed section
   (compare against `${CLAUDE_PLUGIN_ROOT}/templates/state.md`)? Fix the
   state file's structure (content untouched), re-render.
3. Print the path `.shipwright/map.html` and the freshness metric from
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs rollup` (mapFreshness —
   anything under 100% is a D3 defect: say so).
4. With argument `open`: `open .shipwright/map.html` (macOS) /
   `xdg-open` (Linux).
5. Archive copies from past gate passes live in `.shipwright/map-archive/` —
   mention them when they exist (the mission's inversion history).
