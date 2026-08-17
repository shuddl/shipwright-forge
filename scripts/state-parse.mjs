// shipwright-forge shared state parser.
// Single source of truth for reading a mission directory: render-map.mjs and
// render-fleet.mjs both import parseState(), so the two views can never drift.
// Zero external deps. Pure read — never writes anything.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

export function parseState(root) {
  const statePath = join(root, ".shipwright", "state.md");
  if (!existsSync(statePath)) return null;
  const lines = readFileSync(statePath, "utf8").split("\n");

  function section(name) {
    const start = lines.findIndex((l) => l.trim().toLowerCase().startsWith("## " + name.toLowerCase()));
    if (start === -1) return [];
    const end = lines.findIndex((l, i) => i > start && /^## /.test(l));
    return lines.slice(start + 1, end === -1 ? lines.length : end);
  }

  function metaValue(key) {
    const re = new RegExp("^\\- \\*\\*" + key + "\\*\\*:\\s*(.+)$");
    for (const l of section("Meta")) {
      const m = l.match(re);
      if (m) return m[1].trim();
    }
    return "";
  }

  function dod() {
    const block = section("Decode Contract");
    const items = [];
    let inDod = false;
    for (const l of block) {
      if (/^### /.test(l)) inDod = /^### Mission DoD/i.test(l);
      if (!inDod) continue;
      const m = l.match(/^\- \[([ xX])\]\s*(.+)$/);
      if (m) {
        let text = m[2].trim(), plain = "";
        const pm = text.match(/^(.*?)\s+—\s+plain:\s*(.+)$/);
        if (pm) { text = pm[1].trim(); plain = pm[2].trim(); }
        items.push({ done: m[1] !== " ", text, plain });
      }
    }
    return { items, done: items.filter((i) => i.done).length, total: items.length };
  }

  function phases() {
    const block = section("Phases & Gates");
    const out = [];
    let cur = null;
    for (const l of block) {
      const ph = l.match(/^### Phase:\s*(.+)$/);
      if (ph) { cur = { name: ph[1].trim(), status: "pending", objective: "", plain: "", target: "", criteria: [], harness: [], strikes: 0 }; out.push(cur); continue; }
      if (!cur) continue;
      let m;
      if ((m = l.match(/^\- \*\*Objective\*\*:\s*(.+)$/))) cur.objective = m[1].trim();
      else if ((m = l.match(/^\- \*\*Plain\*\*:\s*(.+)$/))) cur.plain = m[1].trim();
      else if ((m = l.match(/^\- \*\*Status\*\*:\s*(\S+)/))) cur.status = m[1].trim();
      else if ((m = l.match(/^\- \*\*Target\*\*:\s*(\S+)/))) cur.target = m[1].trim();
      else if ((m = l.match(/^\- \*\*Gate Strikes\*\*:\s*(\d+)/))) cur.strikes = +m[1];
      else if ((m = l.match(/^\s+\- \[([ xX])\]\s*(.+?)(?:\s+—\s+evidence:\s*(\S+))?(?:\s+—\s+plain:\s*(.+))?$/)))
        cur.criteria.push({ done: m[1] !== " ", text: m[2].trim(), evidence: m[3] || "", plain: (m[4] || "").trim() });
      else if ((m = l.match(/^\s+\- (\[(?:command|external|self-authored)\].*::.*)$/)))
        cur.harness.push(m[1].trim());
    }
    return out;
  }

  function tableRows(sectionLines) {
    return sectionLines
      .filter((l) => /^\|/.test(l) && !/^\|[\s:-]*\|/.test(l) && !/^\|\s*ID\s*\|/i.test(l) && !/^\|\s*Artifact/i.test(l))
      .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
  }

  const taskList = tableRows(section("Tasks (Current Phase)"))
    .filter((c) => c.length >= 7 && /^T-\d+/.test(c[0]))
    .map((c) => ({ id: c[0], title: c[1], status: c[2], agent: c[3], deps: c[4], size: c[5], ac: c[6], plain: (c[7] || "").trim() }));

  const lane = tableRows(section("Human Lane"))
    .filter((c) => c.length >= 5 && c[0] && !/^-+$/.test(c[0]))
    .map((c) => ({ id: c[0], ask: c[1], status: c[2], since: c[3], followup: c[4] }));

  const log = section("Relay Log").filter((l) => /^\- \d{4}/.test(l)).map((l) => l.replace(/^\- /, ""));

  const completed = tableRows(section("Completed Tasks"))
    .filter((c) => c.length >= 4 && /^T-\d+/.test(c[0]))
    .map((c) => ({ id: c[0], title: c[1], phase: c[2], completedAt: c[3] }));

  function phaseCompletedAt(name) {
    const dates = completed.filter((t) => t.phase === name).map((t) => t.completedAt).sort();
    if (dates.length) return dates[dates.length - 1];
    const gateLine = log.filter((l) => l.includes("gate:" + name) && l.includes("PASS")).pop();
    return gateLine ? gateLine.split(" ")[0] : "";
  }

  const phaseList = phases().map((p) => ({
    ...p,
    completedAt: p.status === "passed" ? phaseCompletedAt(p.name) : "",
  }));

  const doneSet = new Set([
    ...taskList.filter((t) => t.status === "done").map((t) => t.id),
    ...completed.map((t) => t.id),
  ]);
  const nextUp = taskList
    .filter((t) => t.status === "todo")
    .filter((t) => ((t.deps || "").match(/T-\d+/g) || []).every((d) => doneSet.has(d)))
    .slice(0, 3)
    .map((t) => t.id);

  const open = taskList.filter((t) => t.status === "todo" || t.status === "in-progress");
  const remaining = {
    open: open.length,
    done: taskList.filter((t) => t.status === "done").length,
    total: taskList.length,
    estMinutes: open.reduce((n, t) => n + (t.size === "M" ? 30 : 10), 0),
  };

  const needsYou = lane.filter((h) => h.status === "waiting")
    .map((h) => ({ id: h.id, text: h.ask, since: h.since, followup: h.followup }));
  const laneText = needsYou.map((i) => i.text).join(" ");
  for (const t of taskList.filter((t) => t.status === "needs-human"))
    if (!laneText.includes(t.id)) needsYou.push({ id: t.id, text: t.title, since: "", followup: "" });

  const archiveDir = join(root, ".shipwright", "map-archive");
  const archives = existsSync(archiveDir)
    ? readdirSync(archiveDir).filter((f) => f.endsWith(".html")).sort()
        .map((f) => ({ file: "map-archive/" + f, label: f.replace(/\.html$/, "") }))
    : [];

  let events = [];
  const metricsPath = join(root, ".shipwright", "metrics.json");
  if (existsSync(metricsPath)) {
    try { events = JSON.parse(readFileSync(metricsPath, "utf8")).events || []; } catch { events = []; }
  }

  const delivery = section("Delivery")
    .map((l) => l.match(/^\- (.+?)\s*::\s*(\S+)\s*::\s*plain:\s*(.+)$/))
    .filter(Boolean)
    .filter((m) => !m[1].startsWith("$"))
    .map((m) => ({ label: m[1].trim(), target: m[2].trim(), plain: m[3].trim() }));

  return {
    root,
    mission: metaValue("Mission"),
    plainGoal: metaValue("Plain Goal"),
    delivery,
    classes: metaValue("Goal Classes"),
    release: metaValue("Current Release"),
    phase: metaValue("Current Phase"),
    status: metaValue("Status"),
    baton: metaValue("Baton"),
    updated: metaValue("Last Updated"),
    dod: dod(),
    phases: phaseList,
    tasks: taskList,
    humanLane: lane,
    relayLog: log,
    completedTasks: completed,
    nextUp,
    remaining,
    needsYou,
    archives,
    lastActivity: log.length ? log[log.length - 1].split(" ")[0] : metaValue("Last Updated"),
    events,
  };
}

// Days between an ISO-ish timestamp and now; null if unparseable.
export function daysSince(ts) {
  const t = Date.parse(ts);
  if (Number.isNaN(t)) return null;
  return Math.floor((Date.now() - t) / 86400000);
}
