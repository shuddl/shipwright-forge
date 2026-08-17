#!/usr/bin/env node
// shipwright-forge Fleet renderer — the read-only cross-mission portfolio view.
// Reads the fleet registry (~/.claude/shipwright-armory/fleet.json), parses
// every registered mission via the shared parser, and writes one page:
// ~/.claude/shipwright-armory/fleet.html. Read-only by contract (D12):
// selection and prioritization decisions stay upstream — this page reports.
//
// Usage:
//   node render-fleet.mjs                 render from registry
//   node render-fleet.mjs add <dir>       register a mission root and render
//   node render-fleet.mjs remove <dir>    unregister and render
//   node render-fleet.mjs list            print registry
// Self-healing: entries whose state.md has vanished are flagged (kept once,
// marked missing; use `remove` to drop them deliberately).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { computeRollup } from "./metrics.mjs";
import { parseState, daysSince } from "./state-parse.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const HOME_DIR = join(homedir(), ".claude", "shipwright-armory");
const REGISTRY = join(HOME_DIR, "fleet.json");
const TEMPLATE = join(HERE, "..", "templates", "fleet-shell.html");
const OUT = join(HOME_DIR, "fleet.html");

function loadRegistry() {
  if (!existsSync(REGISTRY)) return { missions: [] };
  try { return JSON.parse(readFileSync(REGISTRY, "utf8")); }
  catch { return { missions: [] }; }
}
function saveRegistry(r) {
  mkdirSync(HOME_DIR, { recursive: true });
  writeFileSync(REGISTRY, JSON.stringify(r, null, 2) + "\n");
}

const [, , cmd, arg] = process.argv;
const reg = loadRegistry();

if (cmd === "add" && arg) {
  const path = resolve(arg);
  if (!existsSync(join(path, ".shipwright", "state.md"))) {
    console.error("fleet add: no .shipwright/state.md under " + path);
    process.exit(1);
  }
  if (!reg.missions.some((m) => m.path === path))
    reg.missions.push({ path, added: new Date().toISOString() });
  saveRegistry(reg);
  console.log("registered: " + path);
} else if (cmd === "remove" && arg) {
  const path = resolve(arg);
  reg.missions = reg.missions.filter((m) => m.path !== path);
  saveRegistry(reg);
  console.log("removed: " + path);
} else if (cmd === "list") {
  reg.missions.forEach((m) => console.log(m.path + (existsSync(join(m.path, ".shipwright", "state.md")) ? "" : "  [missing]")));
  process.exit(0);
}

// ── Render ──
const missions = reg.missions.map((entry) => {
  const s = parseState(entry.path);
  if (!s) return { path: entry.path, missing: true };
  const rollup = computeRollup(s.events);
  return {
    path: entry.path,
    missing: false,
    mission: s.mission,
    classes: s.classes,
    status: s.status,
    phase: s.phase,
    baton: s.baton,
    dod: s.dod,
    phases: s.phases.map((p) => ({ name: p.name, status: p.status, target: p.target })),
    needsYou: s.needsYou,
    remaining: s.remaining,
    nextUp: s.nextUp,
    lastActivity: s.lastActivity,
    staleDays: daysSince(s.lastActivity),
    firstPassGateRate: rollup.firstPassGateRate,
    relayIdleEvents: rollup.relayIdleEvents,
    mapPath: "file://" + join(entry.path, ".shipwright", "map.html"),
  };
});

const fleet = {
  generated: new Date().toISOString(),
  today: new Date().toISOString().slice(0, 10),
  missions,
  needsYou: missions.filter((m) => !m.missing).flatMap((m) =>
    (m.needsYou || []).map((n) => ({ ...n, mission: m.mission }))),
  dodAggregate: (() => {
    const live = missions.filter((m) => !m.missing);
    const done = live.reduce((n, m) => n + m.dod.done, 0);
    const total = live.reduce((n, m) => n + m.dod.total, 0);
    return { done, total };
  })(),
};

if (!existsSync(TEMPLATE)) {
  console.error("render-fleet: missing template " + TEMPLATE);
  process.exit(1);
}
const shell = readFileSync(TEMPLATE, "utf8");
const json = JSON.stringify(fleet).replace(/<\//g, "<\\/");
writeFileSync(OUT, shell.replace("__FLEET_DATA__", json));
console.log("fleet rendered → " + OUT + " (" + missions.length + " missions)");
