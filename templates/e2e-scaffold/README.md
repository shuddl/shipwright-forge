# E2E scaffold (seeded by chart)

Chart copies this directory into every UI-bearing `software` mission at
setup, before any UI task exists. Existing files are never overwritten.

Wiring (chart creates a first-phase task for this):
1. `npm i -D @playwright/test && npx playwright install chromium`
2. package.json script: `"test:e2e": "playwright test"`
3. Prove the rig both directions at birth: smoke spec green against the
   running app, then break the root route once, capture the red run,
   restore, re-run green. A rig that has never been red proves nothing.

Rules the gate enforces:
- Every UI capability gets its own flow spec (copy `flow.spec.template.ts`);
  the task's acceptance criteria name that spec, and the capability closes
  only when it passes against the real app — no mocked backend.
- Every UI phase's verification block carries
  `[command] e2e :: run npx playwright test`.
- The persistence step (reload, re-assert) is mandatory — it is what
  separates a working product from a rendered dump.
