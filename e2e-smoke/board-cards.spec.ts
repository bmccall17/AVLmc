import { expect, test } from "@playwright/test";

// The server renders only the first cards (lib/board-payload.ts); the browser must add the rest.
test("every show gets a card once the board loads, without hydration errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && /hydrat|did not match/i.test(message.text())) {
      errors.push(message.text());
    }
  });
  await page.goto("/board");
  const total = Number(/of (\d+) music events/.exec(await page.locator("body").innerText())?.[1]);
  expect(total).toBeGreaterThan(0);
  await expect(page.locator("article.sandbox-event-card")).toHaveCount(total);
  expect(errors).toEqual([]);
});
