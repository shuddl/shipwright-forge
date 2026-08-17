#!/usr/bin/env node
// shipwright-forge Mission Map renderer (map v2 — owner-first).
// Parses the mission via state-parse.mjs, computes the projection engine,
// journey-line geometry, and "your move" unblock analysis in Node (the shell
// only renders), injects JSON into templates/map-shell.html, writes
// .shipwright/map.html. Zero external deps; renders identically offline.
// Logs a map-render event. Never writes state.md. The renderer never invents
// owner English — plain fields come from state; missing ones are flagged.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { computeRollup, worstThree, sparkline, appendEvent } from "./metrics.mjs";
import { parseState, daysSince } from "./state-parse.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = join(HERE, "..", "templates", "map-shell.html");
const OUT = join(process.cwd(), ".shipwright", "map.html");

const state = parseState(process.cwd());
if (!state) {
  console.error("render-map: no .shipwright/state.md in " + process.cwd());
  process.exit(1);
}

const NOW = Date.now();
const median = (a) => {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};

// ── Projection engine ──────────────────────────────────────────────
// remaining_build = Σ(remaining jobs × median observed duration by size)
// fallbacks S=8min M=25min; + median checkpoint runtime × remaining
// checkpoints (fallback 10min). waiting = open items × median observed
// response latency (fallback 1 day). Always an estimate.
function projection() {
  const starts = new Map(state.events.filter((e) => e.type === "task-start").map((e) => [e.task, e.ts]));
  const dur = { S: [], M: [] };
  for (const d of state.events.filter((e) => e.type === "task-done")) {
    const s = starts.get(d.task);
    if (s && dur[d.size]) {
      const m = (Date.parse(d.ts) - Date.parse(s)) / 60000;
      if (m > 0) dur[d.size].push(m);
    }
  }
  const mS = median(dur.S) ?? 8;
  const mM = median(dur.M) ?? 25;
  const samples = dur.S.length + dur.M.length;

  // open jobs in the current step (blocked = still to build; waiting items excluded)
  const open = state.tasks.filter((t) => ["todo", "in-progress", "blocked"].includes(t.status));
  let buildMin = open.reduce((n, t) => n + (t.size === "M" ? mM : mS), 0);

  // future steps are not yet planned — estimate jobs per step from history
  const perPhase = {};
  for (const t of state.completedTasks) perPhase[t.phase] = (perPhase[t.phase] || 0) + 1;
  const knownCounts = Object.values(perPhase).concat(state.tasks.length ? [state.tasks.length] : []);
  const jobsPerStep = median(knownCounts) ?? 4;
  const futureSteps = state.phases.filter((p) => p.status === "pending").length;
  buildMin += futureSteps * jobsPerStep * ((mS + mM) / 2);

  // checkpoints: gate runtime observed as gate.ts − last preceding task-done.ts
  const gateRuns = [];
  const dones = state.events.filter((e) => e.type === "task-done").map((e) => Date.parse(e.ts));
  for (const g of state.events.filter((e) => e.type === "gate")) {
    const prev = dones.filter((t) => t < Date.parse(g.ts)).pop();
    if (prev) { const m = (Date.parse(g.ts) - prev) / 60000; if (m > 0 && m < 240) gateRuns.push(m); }
  }
  const checkpointMin = median(gateRuns) ?? 10;
  const remainingCheckpoints = state.phases.filter((p) => p.status !== "passed").length;
  buildMin += remainingCheckpoints * checkpointMin;

  // waiting: median observed hold latency (hold → that task's done), fallback 1 day
  const latencies = [];
  for (const h of state.events.filter((e) => e.type === "hold")) {
    const d = state.events.find((e) => e.type === "task-done" && e.task === h.task && e.ts > h.ts);
    if (d) latencies.push((Date.parse(d.ts) - Date.parse(h.ts)) / 86400000);
  }
  const latencyDays = median(latencies) ?? 1;
  const openWaiting = state.needsYou.length;
  const waitDays = openWaiting * latencyDays;

  // days lost waiting: resolved hold latency + open hold age
  let lost = latencies.reduce((n, d) => n + d, 0);
  for (const w of state.needsYou) {
    const d = daysSince(w.since || "");
    if (d != null && d > 0) lost += d;
  }

  const finish = new Date(NOW + buildMin * 60000 + waitDays * 86400000);
  const range = samples < 3
    ? new Date(finish.getTime() + Math.max(1, waitDays * 0.5) * 86400000)
    : null;
  return {
    buildMinutes: Math.round(buildMin),
    waitingDays: +waitDays.toFixed(1),
    openWaiting,
    projectedDate: finish.toISOString().slice(0, 10),
    rangeEndDate: range ? range.toISOString().slice(0, 10) : null,
    daysLostWaiting: Math.round(lost),
    samples,
  };
}

// ── Journey geometry: segments weighted by job share ───────────────
function journey() {
  const perPhase = {};
  for (const t of state.completedTasks) perPhase[t.phase] = (perPhase[t.phase] || 0) + 1;
  const knownCounts = Object.values(perPhase).concat(state.tasks.length ? [state.tasks.length] : []);
  const fallback = median(knownCounts) ?? 4;
  const steps = state.phases.map((p) => {
    let jobsTotal, jobsDone, planned = true;
    if (p.status === "passed") { jobsTotal = perPhase[p.name] || fallback; jobsDone = jobsTotal; }
    else if (p.name === state.phase) { jobsTotal = state.tasks.length || fallback; jobsDone = state.remaining.done; }
    else { jobsTotal = fallback; jobsDone = 0; planned = false; }
    return {
      name: p.name, plain: p.plain, status: p.status, target: p.target,
      completedAt: p.completedAt, strikes: p.strikes, weight: jobsTotal,
      jobsDone, jobsTotal, planned,
      doneFrac: jobsTotal ? jobsDone / jobsTotal : 0,
    };
  });
  const targets = state.phases.map((p) => p.target).filter(Boolean).sort();
  return { steps, missionTarget: targets[targets.length - 1] || "", missionStart: (metaCreated() || "").slice(0, 10) };
}
function metaCreated() {
  // Created lives in Meta; parseState exposes updated — read created via a light regex on the raw file
  try {
    const md = readFileSync(join(process.cwd(), ".shipwright", "state.md"), "utf8");
    const m = md.match(/^\- \*\*Created\*\*:\s*(.+)$/m);
    return m ? m[1].trim() : "";
  } catch { return ""; }
}

// ── "Your move": what each waiting item unblocks (dependency graph) ─
function yourMove() {
  const openIds = new Set(state.tasks.filter((t) => t.status !== "done").map((t) => t.id));
  function dependents(id) {
    const out = new Set();
    let grew = true;
    while (grew) {
      grew = false;
      for (const t of state.tasks) {
        const deps = (t.deps || "").match(/T-\d+/g) || [];
        if (!out.has(t.id) && deps.some((d) => d === id || out.has(d))) { out.add(t.id); grew = true; }
      }
    }
    return [...out].filter((x) => openIds.has(x));
  }
  return state.needsYou.map((w) => {
    const isLaneRow = !/^T-\d+/.test(w.id);
    const heldId = isLaneRow ? (w.followup || "").match(/T-\d+/)?.[0] || "" : w.id;
    // a lane ask unblocks its follow-up job itself plus everything behind it;
    // a waiting job unblocks only what depends on it
    const unblocked = heldId
      ? (isLaneRow && openIds.has(heldId) ? [heldId] : []).concat(dependents(heldId))
      : [];
    const otherOpen = [...openIds].filter((x) => x !== heldId);
    return {
      action: w.text,
      sinceDays: daysSince(w.since || "") ?? null,
      unblocksCount: unblocked.length,
      unblocksPlain: unblocked.map((id) => {
        const t = state.tasks.find((x) => x.id === id);
        return t ? (t.plain || t.title) : id;
      }),
      blocksEverything: otherOpen.length > 0 && unblocked.length >= otherOpen.length,
    };
  }).sort((a, b) => b.unblocksCount - a.unblocksCount);
}

const rollup = computeRollup(state.events);
const { events, root, ...missionFields } = state;
const mission = {
  ...missionFields,
  today: new Date(NOW).toISOString().slice(0, 10),
  renderedAt: new Date(NOW).toISOString(),
  staleDays: daysSince(state.lastActivity),
  projection: projection(),
  journey: journey(),
  yourMove: yourMove(),
  metrics: { ...rollup, worst: worstThree(rollup), sparkline: sparkline(events) },
};

const shell = readFileSync(TEMPLATE, "utf8");
const json = JSON.stringify(mission).replace(/<\//g, "<\\/");
if (!shell.includes("__MISSION_DATA__")) {
  console.error("render-map: template missing __MISSION_DATA__ injection token");
  process.exit(1);
}
writeFileSync(OUT, shell.replace("__MISSION_DATA__", json));
appendEvent({ type: "map-render" });
console.log("map rendered → " + OUT);
