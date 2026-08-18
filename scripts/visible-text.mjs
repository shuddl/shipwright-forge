#!/usr/bin/env node
// Extract the DEFAULT-VISIBLE text of a rendered Mission Map — everything the
// owner sees before opening any engine room. Used by audit.sh for the
// banned-jargon check. The shell composes the default view client-side from
// the injected mission JSON, so we read that JSON and emit exactly the fields
// the shell renders OUTSIDE .engine expanders (engine-room-only fields —
// task rows, agents, harness lines, criteria verbatim, relay log, lane
// detail — are deliberately excluded, as they are display:none by default).
// The shell's own static English was verified against the banned list in the
// browser-driven acceptance tests; this keeps that check re-runnable.
// Usage: visible-text.mjs <path-to-map.html>
import { readFileSync } from "node:fs";

const path = process.argv[2];
if (!path) { console.error("usage: visible-text.mjs <map.html>"); process.exit(2); }
const html = readFileSync(path, "utf8");
const m = html.match(/<script id="mission-data" type="application\/json">([\s\S]*?)<\/script>/);
if (!m) { console.error("visible-text: no mission-data block"); process.exit(2); }
const d = JSON.parse(m[1].replace(/<\\\//g, "</"));

const humanize = (s) => String(s || "").replace(/[-_]/g, " ");
const out = [];
out.push(d.plainGoal || humanize(d.mission));
out.push(d.classes, d.status, d.phase && humanize(d.phase));
for (const s of (d.journey?.steps || [])) {
  out.push(humanize(s.name), s.plain, s.target, s.completedAt && String(s.completedAt).slice(0, 10));
}
for (const w of (d.yourMove || [])) out.push(w.action, ...(w.unblocksPlain || []));
if (d.status === "complete") {
  for (const i of (d.dod?.items || [])) out.push(i.plain || i.text + " (plain summary missing)");
  for (const o of (d.delivery || [])) out.push(o.label, o.plain);
}
if (d.projection) out.push(d.projection.projectedDate, String(d.projection.daysLostWaiting));
console.log(out.filter(Boolean).join("\n"));
