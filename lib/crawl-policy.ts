// Crawl-cost policy (Fluid Active CPU investigation, Dec 2026).
//
// No code shipped between Aug 14 and Dec 1 2026, signed-in users stayed at 3, and the
// upcoming-event window the board reads actually shrank — yet Active CPU grew ~4x. What did grow
// was the crawlable surface: every ingested event got a permanent, force-dynamic `/event/<id>`
// page (2.5k ids in July → 7.1k by December), and there was no robots.txt. Each crawler hit on
// an old show was a full server render. This module holds the two levers, both pure so they are
// unit-tested without Next:
//   1. `isArchivedEvent` — shows more than ARCHIVE_GRACE_DAYS past return a small 404 before
//      any render work, so the old-id frontier stops costing CPU and crawlers drop those URLs.
//   2. `buildRobotsRules` — keep search engines on the public board/event pages, keep every
//      crawler off API/admin/auth/sandbox/image-proxy paths, and opt out of AI-training crawlers.

/** Days after a show's date before its page stops rendering (covers timezone slop + "last night"). */
export const ARCHIVE_GRACE_DAYS = 2;

const DAY_MS = 24 * 60 * 60 * 1000;

/** `eventDate` is the stored local `YYYY-MM-DD`. Unparseable dates are never archived. */
export function isArchivedEvent(
  eventDate: string | null | undefined,
  now: Date = new Date(),
  graceDays: number = ARCHIVE_GRACE_DAYS
): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(eventDate ?? "");
  if (!match) return false;
  const eventDayUtc = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return todayUtc - eventDayUtc > graceDays * DAY_MS;
}

/** Paths no crawler needs: the full board (`/` is its static front door), per-user, admin, API, auth, internal tools, and the image optimizer. */
export const CRAWL_DISALLOWED_PATHS = [
  "/api/",
  "/board",
  "/admin",
  "/auth/",
  "/sandbox",
  "/saved",
  "/curators/manage",
  "/curators/apply",
  "/curators/recommend",
  "/spotify-access",
  "/_next/image",
];

/**
 * AI-training / bulk-scrape crawlers. They follow robots.txt, crawl aggressively, and bring no
 * visitors. User-triggered fetchers (e.g. ChatGPT-User) are deliberately not listed.
 */
export const AI_TRAINING_CRAWLERS = [
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "CCBot",
  "Google-Extended",
  "Applebot-Extended",
  "Bytespider",
  "Amazonbot",
  "meta-externalagent",
  "FacebookBot",
  "PerplexityBot",
  "cohere-ai",
  "Diffbot",
  "ImagesiftBot",
  "Omgilibot",
  "Timpibot",
];

export type RobotsRule = { userAgent: string | string[]; allow?: string; disallow: string | string[] };

export function buildRobotsRules(): RobotsRule[] {
  return [
    { userAgent: "*", allow: "/", disallow: CRAWL_DISALLOWED_PATHS },
    { userAgent: AI_TRAINING_CRAWLERS, disallow: "/" },
  ];
}
