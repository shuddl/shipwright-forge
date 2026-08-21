// COPY PER UI CAPABILITY — replace every $VAR, delete this header block.
// The pattern the gate requires: drive the real flow a user would, assert
// the visible result, then PROVE persistence by reloading and re-asserting.
// A spec that passes against a stub or a static dump is a defect: break the
// feature once and show this spec red before its green counts (gate step 5).
import { test, expect } from "@playwright/test";

test("$CAPABILITY: $PRIMARY_TASK end to end", async ({ page }) => {
  await page.goto("$ROUTE");
  // 1 — real interaction: fill the form / click the control a user would
  await page.fill("$INPUT_SELECTOR", "$VALUE");
  await page.click("$SUBMIT_SELECTOR");
  // 2 — observable result in the UI
  await expect(page.locator("$RESULT_SELECTOR")).toContainText("$EXPECTED");
  // 3 — persistence: reload; the state change must survive
  await page.reload();
  await expect(page.locator("$RESULT_SELECTOR")).toContainText("$EXPECTED");
});
