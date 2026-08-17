#!/usr/bin/env node
// shipwright-forge metrics engine — append-only events + computed rollup.
// Zero external deps. No metric may be reported that isn't computed from
// logged events (§7.5). Usage (from the mission root):
//   node metrics.mjs append '{"type":"task-done","task":"T-003","size":"S"}'
//   node metrics.mjs rollup
//   node metrics.mjs retro
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const METRICS_PATH = join(process.cwd(), ".shipwright", "metrics.json");

export function loadMetrics() {
  if (!existsSync(METRICS_PATH)) return { schema: 1, events: [], rollup: {}, missionRollups: [] };
  try { return JSON.parse(readFileSync(METRICS_PATH, "utf8")); }
  catch { return { schema: 1, events: [], rollup: {}, missionRollups: [] }; }
}

export function saveMetrics(m) {
  mkdirSync(join(process.cwd(), ".shipwright"), { recursive: true });
  writeFileSync(METRICS_PATH, JSON.stringify(m, null, 2) + "\n");
}

export function appendEvent(event) {
  const m = loadMetrics();
  m.events.push({ ts: new Date().toISOString(), ...event });
  m.rollup = computeRollup(m.events);
  saveMetrics(m);
  return m;
}

export function computeRollup(events) {
  const byType = (t) => events.filter((e) => e.type === t);

  // Gate metrics: first verdict per gate id decides first-pass
  const gateEvents = byType("gate");
  const firstVerdicts = new Map();
  for (const g of gateEvents) {
    const id = g.gate || "unnamed";
    if (!firstVerdicts.has(id)) firstVerdicts.set(id, g.verdict);
  }
  const gatesSeen = firstVerdicts.size;
  const firstPass = [...firstVerdicts.values()].filter((v) => v === "PASS").length;

  // Task metrics
  const done = byType("task-done");
  const rework = byType("task-rework");
  const taskIds = new Set([...done, ...rework].map((e) => e.task).filter(Boolean));
  const starts = new Map(byType("task-start").map((e) => [e.task, e.ts]));
  const cycle = { S: [], M: [] };
  for (const d of done) {
    const s = starts.get(d.task);
    if (s && d.size && cycle[d.size]) cycle[d.size].push((new Date(d.ts) - new Date(s)) / 60000);
  }
  const avg = (a) => (a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null);

  // Map freshness: renders ÷ state writes (hook renders after every write)
  const writes = byType("state-write").length;
  const renders = byType("map-render").length;

  // Armory
  const forged = byType("armory-forge").length;
  const reused = byType("armory-reuse").length;

  // DoD-before-execution: decode event must precede the first task-start
  const firstDecode = byType("decode")[0];
  const firstStart = byType("task-start")[0];
  const dodCompliance =
    firstStart == null ? null
    : firstDecode != null && firstDecode.ts <= firstStart.ts ? 1 : 0;

  return {
    computedAt: new Date().toISOString(),
    eventCount: events.length,
    firstPassGateRate: gatesSeen ? +(firstPass / gatesSeen).toFixed(2) : null,
    gatesSeen,
    reworkRatio: taskIds.size ? +(rework.length / taskIds.size).toFixed(2) : null,
    tasksDone: done.length,
    reworkTasks: rework.length,
    avgCycleMinutes: { S: avg(cycle.S), M: avg(cycle.M) },
    mapFreshness: writes ? +Math.min(1, renders / writes).toFixed(2) : null,
    stateWrites: writes,
    mapRenders: renders,
    armoryForged: forged,
    armoryReused: reused,
    armoryReuseRate: forged ? +(reused / forged).toFixed(2) : null,
    relayIdleEvents: byType("relay-stop").filter((e) => e.reason === "stopped-with-todos").length,
    relayStops: byType("relay-stop").map((e) => e.reason),
    holds: byType("hold").length,
    capabilityGaps: byType("capability-gap").length,
    dodBeforeExecution: dodCompliance,
  };
}

// Excellence table verdicts (thresholds from the build spec)
export function excellence(rollup) {
  const grade = (v, ex, ok) =>
    v == null ? "no data" : v >= ex ? "excellent" : ok != null && v >= ok ? "acceptable" : "failing";
  const gradeLow = (v, ex, ok) =>
    v == null ? "no data" : v <= ex ? "excellent" : ok != null && v <= ok ? "acceptable" : "failing";
  return {
    firstPassGateRate: { value: rollup.firstPassGateRate, verdict: grade(rollup.firstPassGateRate, 0.8, 0.6) },
    reworkRatio: { value: rollup.reworkRatio, verdict: gradeLow(rollup.reworkRatio, 0.15, 0.3) },
    mapFreshness: { value: rollup.mapFreshness, verdict: rollup.mapFreshness == null ? "no data" : rollup.mapFreshness >= 1 ? "excellent" : "failing" },
    armoryReuseRate: { value: rollup.armoryReuseRate, verdict: grade(rollup.armoryReuseRate, 0.25, 0.1) },
    dodBeforeExecution: { value: rollup.dodBeforeExecution, verdict: rollup.dodBeforeExecution == null ? "no data" : rollup.dodBeforeExecution === 1 ? "excellent" : "failing" },
    relayIdleEvents: { value: rollup.relayIdleEvents, verdict: rollup.relayIdleEvents === 0 ? "excellent" : "failing" },
  };
}

// Worst three trending numbers for status/map cluster
export function worstThree(rollup) {
  const ranked = [];
  const push = (label, verdict) => { if (verdict === "failing") ranked.push([0, label]); else if (verdict === "acceptable") ranked.push([1, label]); else if (verdict !== "no data") ranked.push([2, label]); };
  const ex = excellence(rollup);
  push(`first-pass gate ${fmtPct(rollup.firstPassGateRate)}`, ex.firstPassGateRate.verdict);
  push(`rework ${fmtPct(rollup.reworkRatio)}`, ex.reworkRatio.verdict);
  push(`map freshness ${fmtPct(rollup.mapFreshness)}`, ex.mapFreshness.verdict);
  push(`armory reuse ${fmtPct(rollup.armoryReuseRate)}`, ex.armoryReuseRate.verdict);
  push(`relay idles ${rollup.relayIdleEvents}`, ex.relayIdleEvents.verdict);
  return ranked.sort((a, b) => a[0] - b[0]).slice(0, 3).map((r) => r[1]);
}

const fmtPct = (v) => (v == null ? "–" : Math.round(v * 100) + "%");

// Cumulative tasks-done over time → map sparkline
export function sparkline(events) {
  let n = 0;
  return events.filter((e) => e.type === "task-done").map(() => ++n);
}

// D17: compact events into a per-mission rollup after retro
export function compact(missionName) {
  const m = loadMetrics();
  m.rollup = computeRollup(m.events);
  m.missionRollups = m.missionRollups || [];
  m.missionRollups.push({ mission: missionName, ...m.rollup, excellence: excellence(m.rollup) });
  m.events = m.events.slice(-20); // keep a short live tail
  saveMetrics(m);
  return m;
}

// ── CLI (only when executed directly, not when imported) ──
import { pathToFileURL } from "node:url";
const isEntrypoint = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
const [, , cmd, arg] = isEntrypoint ? process.argv : [];
if (cmd === "append") {
  const evt = JSON.parse(arg || "{}");
  appendEvent(evt);
} else if (cmd === "rollup") {
  const m = loadMetrics();
  m.rollup = computeRollup(m.events);
  saveMetrics(m);
  console.log(JSON.stringify(m.rollup, null, 2));
} else if (cmd === "retro") {
  const m = loadMetrics();
  const rollup = computeRollup(m.events);
  console.log(JSON.stringify({ rollup, excellence: excellence(rollup), worst: worstThree(rollup) }, null, 2));
} else if (cmd === "compact") {
  compact(arg || "unnamed-mission");
  console.log("compacted");
} else if (cmd !== undefined) {
  console.error("usage: metrics.mjs append '<json>' | rollup | retro | compact <mission>");
  process.exit(1);
}
