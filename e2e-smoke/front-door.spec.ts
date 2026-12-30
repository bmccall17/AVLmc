import { expect, test } from "@playwright/test";

const BOARD = /Discovery controls/;

test("new visitors get the front door; its button opens the board", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Find your next show." })).toBeVisible();
  await page.getByRole("link", { name: "Open the full board" }).click();
  await expect(page).toHaveURL(/\/board$/);
  await expect(page.getByLabel("Discovery controls")).toBeVisible();
});

test("known listeners and shared filter links skip the front door", async ({ request }) => {
  const cold = await (await request.get("/")).text();
  expect(cold).not.toMatch(BOARD);
  expect(await (await request.get("/?tag=Bluegrass")).text()).toMatch(BOARD);
  for (const cookie of ["avl_anonymous_session=x", "__Secure-authjs.session-token=x"]) {
    expect(await (await request.get("/", { headers: { cookie } })).text()).toMatch(BOARD);
  }
});
