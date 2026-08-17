# Map pipeline inventory — pre-v2-redesign (protocol step 1)

## Render pipeline (current)
- `scripts/state-parse.mjs` — shared parser: Meta, Decode Contract DoD, phase
  blocks (status/target/criteria/harness/strikes), task table, Human Lane,
  Relay Log, Completed Tasks, archives, metrics events. Both views consume it.
- `scripts/render-map.mjs` — parses cwd mission, computes rollup/worst/
  sparkline via `metrics.mjs`, injects JSON into `templates/map-shell.html`
  → `.shipwright/map.html`, logs map-render event.
- `scripts/render-fleet.mjs` + `templates/fleet-shell.html` — portfolio view.
  OUT OF SCOPE for this redesign (prompt scopes one artifact, the Mission
  Map); fleet keeps v1 vocabulary until its own pass.
- Hooks (`hooks/hooks.json`): PostToolUse Write|Edit → `on-state-write.sh`
  (render on every state write — unchanged); SessionStart →
  `session-banner.sh`; Stop → `stop-guard.sh`. Freshness metric unchanged.

## Who writes state, and who must start emitting `plain:` (D-M6)
| Skill | Writes today | New plain obligation |
|---|---|---|
| decode | Meta, Decode Contract (DoD, assumptions) | `**Plain Goal**` in Meta; ` — plain:` on every Mission DoD line |
| chart | Release Plan, phase blocks, criteria, harness, task rows, mermaid | `**Plain**` sentence per step; ` — plain:` per checkpoint criterion; `Plain` column per job; VALIDATES all three (missing = chart exit-gate fail) |
| forge | Capability Map summary, armory refs | capability rows carry a plain description for chart to reuse (not rendered directly) |
| relay | task statuses, Relay Log, Human Lane rows, capability gaps | verb-first plain `Ask` text; rework jobs it creates carry the Plain column |
| gate | phase status, criteria boxes, Metrics Snapshot, rework tasks | rework jobs carry the Plain column |
| ship | DoD checks, release status, changelog | NEW `## Delivery` section: outputs as `- <label> :: <path-or-url> :: plain: <what you can do with it>` |
| retro | Metrics Snapshot | none (not rendered in default view) |
| pickup | reconciliation, v1→v2 migration | ONE-PASS BACKFILL: adds every missing plain field on existing missions (A-M5) |

## Renderer duties gained
Projection engine (observed medians from metrics events, fallbacks S=8m,
M=25m, checkpoint 10m, response latency 1d), journey-line geometry (segments
by job share), unblocks derivation from the dependency graph, vocabulary
mapping (render uses plain fields; never invents English — missing plain
renders the raw state text flagged "summary missing — run pickup"),
auto-launch marker (`scripts/open-map.sh`, 10-min debounce), live refresh.
