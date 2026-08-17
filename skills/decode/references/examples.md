# Decode Contract — worked examples

## Example 1: software goal

Raw input: "CLI tool that converts a folder of markdown notes into a static
site with search"

- **Real goal**: Let a note-taker publish and search their existing markdown
  vault as a website without changing how they write.
- **Classes**: software
- **Reconstructed request**: "Build a zero-config Node CLI: `mdsite build
  <dir>` emits a self-contained static site (index + per-note pages +
  client-side search over a prebuilt JSON index). Must handle nested folders,
  wiki-links, and 1k notes in under 10s. Ship with fixtures and tests."
- **Mission DoD**:
  - [ ] D-1: `mdsite build fixtures/` exits 0 and emits ≥ 1 HTML page per fixture note — verify: run command, count dist/*.html
  - [ ] D-2: search query on a known term returns ≥ 1 hit — verify: node test-search.mjs
  - [ ] D-3: 100-note corpus builds in < 10s — verify: timed run logged to evidence file
- **Assumptions**: Node ≥ 18 available; output is static hosting-agnostic;
  [⚠ notes are CommonMark — non-standard syntax degrades gracefully]
- **Leverage**: the markdown→HTML pipeline and the search index format — every
  other feature hangs off these two.

## Example 2: non-software, stacked classes

Raw input: "Launch a paid weekly newsletter: positioning, first 4 issues
drafted, landing page copy, pricing decision, launch checklist — 30-day
window"

- **Real goal**: A stranger can find, understand, and pay for the newsletter
  within 30 days, with 4 issues banked so delivery cannot slip.
- **Classes**: content + business
- **Reconstructed request**: "Position a weekly paid newsletter (angle doc
  with 1 narrative + 3 hooks), draft 4 complete issues as files, write
  landing-page copy with a priced offer (pricing decision via
  pricing-architect, recorded with rationale), and produce a 100%-checkable
  launch checklist — all gated on evidence files, inside 30 days."
- **Mission DoD**:
  - [ ] D-1: 4 issue drafts exist as files — verify: count drafts/issue-*.md >= 4
  - [ ] D-2: pricing decision recorded with rationale + price point — verify: grep price docs/pricing-decision.md
  - [ ] D-3: landing copy file complete (headline, offer, price, CTA) — verify: grep sections copy/landing.md
  - [ ] D-4: launch checklist 100% checked — verify: grep -c "\[x\]" launch/checklist.md equals total
- **Assumptions**: platform Substack-class (no custom build);
  [⚠ price band $8–15/mo assumed — validate before publishing]
- **Leverage**: the angle doc — positioning drives issue drafts, landing
  copy, and pricing narrative; sequence it first.

## Mini-DECODE example (phase scope)

Entering phase `produce` (content class): real objective = "4 sendable
issues, not 4 outlines"; gap fill = house style from the angle doc; leverage
= issue 1 sets the template the other three reuse; phase exit criteria =
"count drafts/issue-*.md >= 4" + "each file > 500 words (grep -c . per
file)". Write criteria into the phase block before task decomposition.
