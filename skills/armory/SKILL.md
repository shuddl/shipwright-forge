---
name: armory
description: Search, list, and stack reusable artifacts (forged skills, templates, components, prompts) across the global and mission-local armories. Stacking composes two compatible artifacts into a combined invocation template that is itself registered. Callable anytime.
argument-hint: "search <tags> | list | stack <a> <b>"
metrics:
  - name: index integrity
    target: 100% of index entries resolve to existing files; 0 duplicate capability-tag owners
    verify: every `path` in both index.yaml files exists; tag sets are disjoint across entries of the same goal class
---

# ARMORY

Indexes: `~/.claude/shipwright-armory/index.yaml` (global — compounds across
missions; created from `${CLAUDE_PLUGIN_ROOT}/templates/armory-seed/` if
absent, so it never starts empty) and `.shipwright/armory/index.yaml`
(mission-local). Forge queries global first, then local.

## `search <tags>`
Match the given capability tags (and near-synonyms) against both indexes.
Print per hit: id, name, goal classes, risk level, reuse_count, provisional
flag, `composes_with`, path. No hit → say so and name the closest entries.

## `list` (default)
Both indexes as tables (global first): id · name · tags · classes ·
reuse_count · provisional · provenance mission/date. Flag entries whose
`path` no longer exists (→ recommend `pickup` to reconcile).

## `stack <a> <b>`
1. Load both entries; **validate compatibility**: `composes_with` of one
   names the other's id, tag, or goal class — otherwise refuse with the
   reason and the closest compatible alternatives.
2. Emit a combined invocation template: a short markdown file with both
   skills' trigger context, the order of application, the joined metrics
   blocks, and a worked usage example.
3. Register the stack itself as a NEW artifact in the same index tier as its
   parents (id sequential, tags = union, `composes_with` = union minus the
   parents, provenance = this mission, `reuse_count: 0`,
   `provisional: true`). Log
   `node ${CLAUDE_PLUGIN_ROOT}/scripts/metrics.mjs append '{"type":"armory-forge","artifact":"<stack-id>","stack":true}'`.
4. Stacks that get reused are the compounding payoff — retro watches their
   reuse counts.

## Reuse discipline
Whenever ANY artifact is used instead of regenerating: increment its
`reuse_count`, add/update the mission's § Armory Refs row with Reuse ✓, and
log `append '{"type":"armory-reuse","artifact":"<id>"}'`. Every reuse claim
must trace to these events.
