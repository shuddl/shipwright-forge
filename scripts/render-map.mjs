#!/usr/bin/env node
// shipwright-forge Mission Map renderer.
// Reads .shipwright/state.md + .shipwright/metrics.json from the cwd via the
// shared parser (state-parse.mjs), injects mission data into
// templates/map-shell.html, writes .shipwright/map.html. Zero external deps;
// renders identically offline. Logs a map-render event (the compute path for
// the D3 map-freshness metric). Never writes state.md.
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

const rollup = computeRollup(state.events);
const { events, root, ...missionFields } = state;
const mission = {
  ...missionFields,
  today: new Date().toISOString().slice(0, 10),
  staleDays: daysSince(state.lastActivity),
  metrics: { ...rollup, worst: worstThree(rollup), sparkline: sparkline(events) },
};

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
