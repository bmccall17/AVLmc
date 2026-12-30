import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AI_TRAINING_CRAWLERS,
  buildRobotsRules,
  CRAWL_DISALLOWED_PATHS,
  isArchivedEvent,
} from "../lib/crawl-policy";

const now = new Date("2026-12-01T15:00:00Z");

test("upcoming, today, and recent shows still render", () => {
  assert.equal(isArchivedEvent("2026-12-05", now), false);
  assert.equal(isArchivedEvent("2026-12-01", now), false);
  assert.equal(isArchivedEvent("2026-11-30", now), false);
  assert.equal(isArchivedEvent("2026-11-29", now), false);
});

test("shows past the grace window are archived", () => {
  assert.equal(isArchivedEvent("2026-11-28", now), true);
  assert.equal(isArchivedEvent("2026-07-04", now), true);
});

test("missing or unparseable dates are never archived", () => {
  assert.equal(isArchivedEvent(null, now), false);
  assert.equal(isArchivedEvent("", now), false);
  assert.equal(isArchivedEvent("TBA", now), false);
});

test("robots: public pages open, private/API paths closed, AI trainers opted out", () => {
  const [all, ai] = buildRobotsRules();
  assert.equal(all.userAgent, "*");
  assert.equal(all.allow, "/");
  for (const path of ["/api/", "/board", "/admin", "/_next/image"]) {
    assert.ok(CRAWL_DISALLOWED_PATHS.includes(path), path);
  }
  assert.ok(!CRAWL_DISALLOWED_PATHS.some((p) => "/event/abc".startsWith(p)));
  assert.deepEqual(ai.userAgent, AI_TRAINING_CRAWLERS);
  assert.equal(ai.disallow, "/");
});
