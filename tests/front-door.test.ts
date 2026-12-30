import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
// @ts-expect-error -- plain JS config, no declarations
import nextConfig from "../next.config.mjs";
import { pickVisibleShows, type FrontDoorShow } from "../lib/front-door";

const show = (id: string, startsAt: string | null) => ({ id, startsAt }) as FrontDoorShow;
const shows = [
  show("a", "2027-01-01T20:00:00Z"),
  show("b", "2027-01-01T23:00:00Z"),
  show("c", null),
  show("d", "2027-01-02T23:00:00Z"),
];

test("static render shows the first three; the browser swaps out started shows", () => {
  assert.deepEqual(pickVisibleShows(shows, null).map((s) => s.id), ["a", "b", "c"]);
  const now = Date.parse("2027-01-01T21:00:00Z");
  assert.deepEqual(pickVisibleShows(shows, now).map((s) => s.id), ["b", "c", "d"]);
});

test("the front door stays static", () => {
  const source = readFileSync("app/page.tsx", "utf8");
  assert.match(source, /export const revalidate = \d+/);
  assert.doesNotMatch(source, /force-dynamic|next\/headers|searchParams[,:?]|@\/auth/);
});

test("known listeners and every shareable filter link go straight to the board", async () => {
  const { beforeFiles } = await nextConfig.rewrites() as {
    beforeFiles: { source: string; destination: string; has: { type: string; key: string }[] }[];
  };
  assert.ok(beforeFiles.every((r) => r.source === "/" && r.destination === "/board"));
  const keys = beforeFiles.map((r) => r.has[0].key);
  const board = readFileSync("components/EventBoard.tsx", "utf8");
  const params = /FILTER_URL_PARAMS = \[([^\]]+)\]/.exec(board)![1].match(/\w+/g)!;
  const cookie = /ANONYMOUS_SESSION_COOKIE_NAME = "(\w+)"/.exec(readFileSync("lib/anonymous-session.ts", "utf8"))![1];
  for (const key of [...params, "keepIntent", cookie, "__Secure-authjs.session-token"]) {
    assert.ok(keys.includes(key), key);
  }
});
