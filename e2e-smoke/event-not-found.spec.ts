import { expect, test } from "@playwright/test";

// Crawlers walk thousands of dead /event/<id> urls, so this response must stay a real 404 and
// stay small: no redirect to the board (lib/crawl-policy.ts).
test("dead event links return a small 404 without redirecting", async ({ request }) => {
  const response = await request.get("/event/00000000-0000-4000-8000-000000000000", {
    maxRedirects: 0,
  });

  expect(response.status()).toBe(404);
  const html = await response.text();
  expect(html).toContain("on the board.");
  expect(html.length).toBeLessThan(60_000);
});
