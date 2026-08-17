# Task decomposition standards by work type

Kept from shipwright-pm and extended per goal class. Every task lands S or M;
anything larger splits along these seams.

## software
- **UI components**: types → component shell → styling → props/state →
  event handlers → unit test.
- **API routes**: route definition → input validation → business logic →
  database query → error handling → response format → integration test.
- **Data models**: schema → migrations → seed data → validation →
  relationships.
- **Integration**: API client/hooks → state management → error states →
  loading states → E2E test.
- **CLI tools**: arg parsing → core transform → output writer → fixtures →
  smoke test.

## business
- **Discovery**: interview script → outreach batch → conversations logged →
  synthesis note.
- **Offer**: value-prop draft → pricing inputs (route decisions to
  pricing-architect, D12) → offer doc → internal review pass.
- **Pipeline**: list build → qualification pass → sheet entries → follow-up
  schedule.
- Every business task's AC points at an evidence FILE or sheet cell, never
  at a feeling ("3 calls logged :: count evidence/call-*.md >= 3").

## content
- **Asset**: outline → draft → edit pass → final format → repurpose entries.
- **Distribution**: channel checklist → schedule/send → confirmation capture
  → URL recorded.
- **Measurement**: baseline capture → per-piece metric file.

## operations
- **Process**: current-state map → target design → SOP section → owner
  sign-off entry.
- **Pilot/rollout**: run script → execution evidence → checklist ticks →
  variance note.

## research
- **Gather**: source list → per-source read+citation entry → quote/claim
  extraction.
- **Synthesize**: claim table → counter-evidence pass → synthesis section.
- **Decide**: options table → decision record → revisit trigger.

## Sizing discipline
- S = one sitting, one artifact touched, < 10 min.
- M = one artifact plus its verification, 10–30 min.
- If the AC needs the word "and" twice, it is two tasks.
- Rework tasks (created by gate failures or verification misses) are always
  S and reference the task they correct: `T-041 rework of T-033`.

## DAG rules
- `Depends On` lists task IDs only; no forward references to tasks that do
  not exist; no cycles (validate by topological walk before writing).
- A task with an unmet dependency is not selectable — the relay never
  starts it.
- Leverage tasks (Decode Contract § Leverage) get the earliest legal slots.
