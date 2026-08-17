#!/usr/bin/env node
// shipwright-forge Mission Map renderer.
// Reads .shipwright/state.md + .shipwright/metrics.json from the cwd,
// injects mission data into templates/map-shell.html, writes .shipwright/map.html.
// Zero external deps; renders identically offline. Logs a map-render event
// (the compute path for the D3 map-freshness metric). Never writes state.md.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadMetrics, computeRollup, worstThree, sparkline, appendEvent } from "./metrics.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = join(HERE, "..", "templates", "map-shell.html");
const STATE = join(process.cwd(), ".shipwright", "state.md");
const OUT = join(process.cwd(), ".shipwright", "map.html");

if (!existsSync(STATE)) {
  console.error("render-map: no .shipwright/state.md in " + process.cwd());
  process.exit(1);
}

const md = readFileSync(STATE, "utf8");
const lines = md.split("\n");

// ── Section splitter: '## Heading' → block of lines ──
function section(name) {
  const start = lines.findIndex((l) => l.trim().toLowerCase().startsWith("## " + name.toLowerCase()));
  if (start === -1) return [];
  const end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  return lines.slice(start + 1, end === -1 ? lines.length : end);
}

// ── Meta ──
function metaValue(key) {
  const re = new RegExp("^\\- \\*\\*" + key + "\\*\\*:\\s*(.+)$");
  for (const l of section("Meta")) {
    const m = l.match(re);
    if (m) return m[1].trim();
  }
  return "";
}

// ── Mission DoD (checkboxes under Decode Contract → Mission DoD) ──
function dod() {
  const block = section("Decode Contract");
  const items = [];
  let inDod = false;
  for (const l of block) {
    if (/^### /.test(l)) inDod = /^### Mission DoD/i.test(l);
    if (!inDod) continue;
    const m = l.match(/^\- \[([ xX])\]\s*(.+)$/);
    if (m) items.push({ done: m[1] !== " ", text: m[2].trim() });
  }
  return { items, done: items.filter((i) => i.done).length, total: items.length };
}

// ── Phases & Gates ──
function phases() {
  const block = section("Phases & Gates");
  const out = [];
  let cur = null;
  for (const l of block) {
    const ph = l.match(/^### Phase:\s*(.+)$/);
    if (ph) { cur = { name: ph[1].trim(), status: "pending", objective: "", criteria: [], harness: [], strikes: 0 }; out.push(cur); continue; }
    if (!cur) continue;
    let m;
    if ((m = l.match(/^\- \*\*Objective\*\*:\s*(.+)$/))) cur.objective = m[1].trim();
    else if ((m = l.match(/^\- \*\*Status\*\*:\s*(\S+)/))) cur.status = m[1].trim();
    else if ((m = l.match(/^\- \*\*Gate Strikes\*\*:\s*(\d+)/))) cur.strikes = +m[1];
    else if ((m = l.match(/^\s+\- \[([ xX])\]\s*(.+?)(?:\s+—\s+evidence:\s*(\S+))?$/)))
      cur.criteria.push({ done: m[1] !== " ", text: m[2].trim(), evidence: m[3] || "" });
    else if ((m = l.match(/^\s+\- (\[(?:command|external|self-authored)\].*::.*)$/)))
      cur.harness.push(m[1].trim());
  }
  return out;
}

// ── Generic markdown table parser: rows of | a | b | ... | ──
function tableRows(sectionLines) {
  return sectionLines
    .filter((l) => /^\|/.test(l) && !/^\|[\s:-]*\|/.test(l) && !/^\|\s*ID\s*\|/i.test(l) && !/^\|\s*Artifact/i.test(l))
    .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
}

function tasks() {
  return tableRows(section("Tasks (Current Phase)"))
    .filter((c) => c.length >= 7 && /^T-\d+/.test(c[0]))
    .map((c) => ({ id: c[0], title: c[1], status: c[2], agent: c[3], deps: c[4], size: c[5], ac: c[6] }));
}

function humanLane() {
  return tableRows(section("Human Lane"))
    .filter((c) => c.length >= 5 && c[0] && !/^-+$/.test(c[0]))
    .map((c) => ({ id: c[0], ask: c[1], status: c[2], since: c[3], followup: c[4] }));
}

function relayLog() {
  return section("Relay Log").filter((l) => /^\- \d{4}/.test(l)).map((l) => l.replace(/^\- /, ""));
}

// ── Metrics ──
const metricsFile = loadMetrics();
const rollup = computeRollup(metricsFile.events);
const mission = {
  mission: metaValue("Mission"),
  classes: metaValue("Goal Classes"),
  release: metaValue("Current Release"),
  phase: metaValue("Current Phase"),
  status: metaValue("Status"),
  baton: metaValue("Baton"),
  updated: metaValue("Last Updated"),
  dod: dod(),
  phases: phases(),
  tasks: tasks(),
  humanLane: humanLane(),
  relayLog: relayLog(),
  metrics: { ...rollup, worst: worstThree(rollup), sparkline: sparkline(metricsFile.events) },
};

// ── Inject & write ──
const shell = readFileSync(TEMPLATE, "utf8");
// </script inside JSON would terminate the data block — escape it.
const json = JSON.stringify(mission).replace(/<\//g, "<\\/");
if (!shell.includes("__MISSION_DATA__")) {
  console.error("render-map: template missing __MISSION_DATA__ injection token");
  process.exit(1);
}
writeFileSync(OUT, shell.replace("__MISSION_DATA__", json));
appendEvent({ type: "map-render" });
console.log("map rendered → " + OUT);
