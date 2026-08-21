// Seeded by shipwright-forge chart. This is the floor, not the ceiling:
// every UI capability adds its own flow spec (copy flow.spec.template.ts).
import { test, expect } from "@playwright/test";

test("app serves a real page at baseURL", async ({ page }) => {
  const response = await page.goto("/");
  expect(response, "no response — is the app running at E2E_BASE_URL?").toBeTruthy();
  expect(response!.status(), "root must serve 2xx/3xx").toBeLessThan(400);
  await expect(page.locator("body")).not.toBeEmpty();
});
