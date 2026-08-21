// shipwright-forge kept test suite — the failure paths, fired for real.
// Run from the repo root: node --test tests/
import test from "node:test";
import assert from "node:assert";
import { execFileSync, execSync } from "node:child_process";
import { mkdtempSync, cpSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { computeRollup } from "../scripts/metrics.mjs";
import { parseState } from "../scripts/state-parse.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const fx = (name) => join(ROOT, "fixtures", name);
// tests never write into fixtures — every mutating step runs on a temp copy
function tempCopy(name) {
  const dir = mkdtempSync(join(tmpdir(), "swf-"));
  cpSync(fx(name), dir, { recursive: true });
  return dir;
}

// ── Phase B1: single gate failure — the imperfect numbers are the proof ──
test("gate failure produces first-pass rate < 100% and rework ratio > 0", () => {
  const events = JSON.parse(readFileSync(join(fx("gate-fail"), ".shipwright", "metrics.json"), "utf8")).events;
  const r = computeRollup(events);
  assert.ok(r.firstPassGateRate < 1, "first verdict was FAIL → rate must be < 1, got " + r.firstPassGateRate);
  assert.strictEqual(r.firstPassGateRate, 0, "1 gate, first verdict FAIL → 0");
  assert.ok(r.reworkRatio > 0, "rework event logged → ratio > 0");
  assert.strictEqual(r.holds, 2);
});

test("metrics hand-trace: rollup gate verdict matches a raw-event recount", () => {
  const events = JSON.parse(readFileSync(join(fx("gate-fail"), ".shipwright", "metrics.json"), "utf8")).events;
  const firstVerdicts = new Map();
  for (const e of events.filter((e) => e.type === "gate"))
    if (!firstVerdicts.has(e.gate)) firstVerdicts.set(e.gate, e.verdict);
  const recount = [...firstVerdicts.values()].filter((v) => v === "PASS").length / firstVerdicts.size;
  assert.strictEqual(computeRollup(events).firstPassGateRate, recount);
});

test("gate-fail fixture state carries the strike and the rework task", () => {
  const s = parseState(fx("gate-fail"));
  assert.strictEqual(s.phases[0].strikes, 1);
  assert.ok(s.tasks.some((t) => /Rework of T-001/.test(t.title) && t.status === "todo"));
});

// ── Phase B2: 3-strike escalation text exists where the gate acts ──
test("gate skill escalation names the 3-strike rule and glass-box routing", () => {
  const gate = readFileSync(join(ROOT, "skills", "gate", "SKILL.md"), "utf8");
  assert.match(gate, /3 times on the same\s+criterion/);
  assert.match(gate, /glass-box/);
  const guard = readFileSync(join(ROOT, "scripts", "stop-guard.sh"), "utf8");
  assert.match(guard, /3-STRIKE/);
});

// ── Phase B3: DEADLOCK — the cycle is named, deterministically ──
test("dag-check names the dependency cycle and exits non-zero", () => {
  let out = "", code = 0;
  try { out = execFileSync("node", [join(ROOT, "scripts", "dag-check.mjs"), fx("deadlock")], { encoding: "utf8" }); }
  catch (e) { code = e.status; out = e.stdout; }
  assert.strictEqual(code, 1);
  assert.match(out, /CYCLE: T-00[12] → T-00[12] → T-00[12]/);
});

test("dag-check passes a clean DAG", () => {
  const out = execFileSync("node", [join(ROOT, "scripts", "dag-check.mjs"), fx("fresh")], { encoding: "utf8" });
  assert.match(out, /DAG valid/);
});

// ── Phase B4: HOLD batching — every wait is dated with a follow-up ──
test("hold batching: waiting lane rows carry dates and follow-ups; stop-guard says HOLD", () => {
  const s = parseState(fx("gate-fail"));
  const waiting = s.humanLane.filter((h) => h.status === "waiting");
  assert.strictEqual(waiting.length, 2);
  for (const h of waiting) {
    assert.match(h.since, /\d{4}-\d{2}-\d{2}/, "every external wait is dated");
    assert.ok(h.followup.length > 0, "every external wait has a follow-up");
  }
  const dir = tempCopy("gate-fail");
  // remove todo/rework so HOLD is the derived reason
  let st = readFileSync(join(dir, ".shipwright", "state.md"), "utf8");
  st = st.replace("| T-002 | Rework of T-001 — page was missing at gate | todo |", "| T-002 | Rework of T-001 — page was missing at gate | done |");
  writeFileSync(join(dir, ".shipwright", "state.md"), st);
  const out = execSync(`cd "${dir}" && echo '{"stop_hook_active":false}' | bash "${join(ROOT, "scripts", "stop-guard.sh")}"`, { encoding: "utf8" });
  assert.match(out, /waiting on you \(HOLD\)/);
});

// ── Stop-guard reason derivation (kept from the manual exercise) ──
test("stop-guard: turn boundary with queued jobs prints the resume command", () => {
  const dir = tempCopy("fresh");
  const out = execSync(`cd "${dir}" && echo '{"stop_hook_active":false}' | CLAUDE_PLUGIN_ROOT="${ROOT}" bash "${join(ROOT, "scripts", "stop-guard.sh")}"`, { encoding: "utf8" });
  assert.match(out, /MISSION PAUSED/);
  assert.match(out, /relay resumes the build/);
});

// ── Stop-guard scoping: release/phase rows never trip the task guard ──
// (v2.5.2 root cause: the template's mvp release row is in-progress for the
// whole mission; an unscoped grep blocked every stop, then the loop guard
// swallowed the second stop silently.)
test("stop-guard: a release-plan in-progress row alone does not block", () => {
  const dir = tempCopy("fresh");
  const st = join(dir, ".shipwright", "state.md");
  writeFileSync(st, readFileSync(st, "utf8") +
    "\n## Release Plan\n| Release | Outcome | Phases | Status | Shipped |\n|---------|---------|--------|--------|---------|\n| mvp | everything | P1 | in-progress | ❌ |\n");
  const out = execSync(`cd "${dir}" && echo '{"stop_hook_active":false}' | CLAUDE_PLUGIN_ROOT="${ROOT}" bash "${join(ROOT, "scripts", "stop-guard.sh")}"`, { encoding: "utf8" });
  assert.doesNotMatch(out, /"decision"/, "release row must not be counted as a mid-build task");
  assert.match(out, /MISSION PAUSED/);
});

test("stop-guard: a real in-progress task still blocks the first stop", () => {
  const dir = tempCopy("midflight");
  const out = execSync(`cd "${dir}" && echo '{"stop_hook_active":false}' | CLAUDE_PLUGIN_ROOT="${ROOT}" bash "${join(ROOT, "scripts", "stop-guard.sh")}"`, { encoding: "utf8" });
  assert.match(out, /"decision": "block"/);
});

test("stop-guard: a declared shortfall is a legal, named stop", () => {
  const dir = tempCopy("fresh");
  const st = join(dir, ".shipwright", "state.md");
  writeFileSync(st, readFileSync(st, "utf8").replaceAll("| todo |", "| done |") +
    "\n## Shortfall\n- UI capability X: needs an interactive browser flow not yet built — attempted via view-model only, evidence in .shipwright/gates/\n");
  const out = execSync(`cd "${dir}" && echo '{"stop_hook_active":false}' | CLAUDE_PLUGIN_ROOT="${ROOT}" bash "${join(ROOT, "scripts", "stop-guard.sh")}"`, { encoding: "utf8" });
  assert.doesNotMatch(out, /"decision"/, "an honest shortfall must never be blocked");
  assert.match(out, /SHORTFALL/);
  assert.match(out, /nothing was falsely closed/);
});

test("stop-guard: the loop-guard stop is never silent", () => {
  const dir = tempCopy("midflight");
  const out = execSync(`cd "${dir}" && echo '{"stop_hook_active":true}' | CLAUDE_PLUGIN_ROOT="${ROOT}" bash "${join(ROOT, "scripts", "stop-guard.sh")}"`, { encoding: "utf8" });
  assert.match(out, /MISSION PAUSED/, "stop_hook_active must still print the pause block");
  assert.match(out, /mid-build after a forced continuation/);
});

// ── E2E scaffold ships complete with its load-bearing markers ──
test("e2e scaffold: config, smoke, flow template present with required patterns", () => {
  const scaffold = join(ROOT, "templates", "e2e-scaffold");
  const config = readFileSync(join(scaffold, "playwright.config.ts"), "utf8");
  assert.match(config, /E2E_BASE_URL/);
  const smoke = readFileSync(join(scaffold, "e2e", "smoke.spec.ts"), "utf8");
  assert.match(smoke, /toBeLessThan\(400\)/, "smoke must assert a real 2xx/3xx response");
  const flow = readFileSync(join(scaffold, "e2e", "flow.spec.template.ts"), "utf8");
  assert.match(flow, /page\.reload\(\)/, "flow template must prove persistence via reload");
  assert.match(flow, /red before its green counts/, "flow template must carry the red-run rule");
  const chart = readFileSync(join(ROOT, "skills", "chart", "SKILL.md"), "utf8");
  assert.match(chart, /e2e-scaffold/, "chart must seed the scaffold");
  const pack = readFileSync(join(ROOT, "templates", "goal-classes", "software.md"), "utf8");
  assert.match(pack, /npx playwright test \(REQUIRED for every UI phase\)/);
});

// ── verify.sh fails loudly on a failing harness ──
test("verify.sh exits non-zero and prints FAIL when a check fails", () => {
  const dir = tempCopy("deadlock");
  let code = 0, out = "";
  try { out = execSync(`cd "${dir}" && bash "${join(ROOT, "scripts", "verify.sh")}" build`, { encoding: "utf8" }); }
  catch (e) { code = e.status; out = e.stdout; }
  assert.strictEqual(code, 1);
  assert.match(out, /FAIL \[command\] never/);
});

// ── Map default view: zero banned jargon across all three states ──
const BANNED = [/\bT-\d+/, /\bH-\d+/, /\b(builder|operator|sentinel|pathfinder|forgemaster)\b/i,
  /\bharness\b/i, /\bDoD\b/, /\bgate\b/i, /\bstrike/i, /\brelay\b/i, /\bbaton\b/i,
  /\[command\]/, /\[external\]/, /\[self-authored\]/, /\d{4}-\d{2}-\d{2}T/, /\bphase\b/i, /\btask\b/i];
for (const name of ["fresh", "midflight", "complete"]) {
  test(`map default-visible text is jargon-free: ${name}`, () => {
    const dir = tempCopy(name);
    execSync(`cd "${dir}" && node "${join(ROOT, "scripts", "render-map.mjs")}"`, { encoding: "utf8" });
    const text = execFileSync("node", [join(ROOT, "scripts", "visible-text.mjs"), join(dir, ".shipwright", "map.html")], { encoding: "utf8" });
    const leaks = BANNED.filter((re) => re.test(text));
    assert.deepStrictEqual(leaks.map(String), [], "leaks in " + name + ":\n" + text.slice(0, 400));
  });
}

// ── open-map debounce: opens once, never duplicates ──
test("open-map debounces via the marker file", () => {
  const dir = tempCopy("fresh");
  execSync(`cd "${dir}" && node "${join(ROOT, "scripts", "render-map.mjs")}"`, { encoding: "utf8" });
  const first = execSync(`cd "${dir}" && bash "${join(ROOT, "scripts", "open-map.sh")}" --dry-run`, { encoding: "utf8" });
  assert.match(first, /would open/);
  execSync(`cd "${dir}" && touch .shipwright/.map-last-opened`);
  const second = execSync(`cd "${dir}" && bash "${join(ROOT, "scripts", "open-map.sh")}"`, { encoding: "utf8" });
  assert.match(second, /not opening another/);
});
