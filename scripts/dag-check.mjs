#!/usr/bin/env node
// Deterministic DEADLOCK detector. Reads the current-phase task table via the
// shared parser and reports dependency cycles and dangling references by name.
// Exit 0 = DAG valid · 1 = cycle/dangling found (printed) · 2 = no mission.
// Called by chart (exit-gate validation), relay (DEADLOCK stop condition),
// and pickup — cycle detection is a command, not a judgment call.
// Usage: node dag-check.mjs [mission-root]
import { parseState } from "./state-parse.mjs";

const root = process.argv[2] || process.cwd();
const state = parseState(root);
if (!state) { console.error("dag-check: no mission at " + root); process.exit(2); }

const tasks = new Map(state.tasks.map((t) => [t.id, (t.deps || "").match(/T-\d+/g) || []]));
const done = new Set([
  ...state.tasks.filter((t) => t.status === "done").map((t) => t.id),
  ...state.completedTasks.map((t) => t.id),
]);

let bad = 0;

// dangling deps
for (const [id, deps] of tasks) {
  for (const d of deps) {
    if (!tasks.has(d) && !done.has(d)) { console.log(`DANGLING: ${id} depends on ${d}, which does not exist`); bad++; }
  }
}

// cycles among unfinished tasks (DFS with color marking)
const color = new Map(); // 0 white, 1 gray, 2 black
const stack = [];
function visit(id) {
  if (done.has(id)) return;
  const c = color.get(id) || 0;
  if (c === 1) {
    const cycle = stack.slice(stack.indexOf(id)).concat(id).join(" → ");
    console.log(`CYCLE: ${cycle}`);
    bad++;
    return;
  }
  if (c === 2) return;
  color.set(id, 1); stack.push(id);
  for (const d of tasks.get(id) || []) if (tasks.has(d)) visit(d);
  stack.pop(); color.set(id, 2);
}
for (const id of tasks.keys()) visit(id);

if (bad === 0) { console.log("DAG valid: " + tasks.size + " tasks, no cycles, no dangling deps"); process.exit(0); }
console.log(`DEADLOCK RISK: ${bad} problem(s) — the relay must report this, not spin`);
process.exit(1);
