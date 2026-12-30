import type { DiscoveryScoresByEvent } from "@/lib/discovery";
import type { EventRecord } from "@/lib/events";

/** Shows on screen, and how many the static page carries so started ones can be swapped out. */
export const FRONT_DOOR_SHOWS = 3;
export const FRONT_DOOR_CANDIDATES = 12;

export type FrontDoorShow = Pick<
  EventRecord,
  "id" | "eventTitle" | "venueName" | "eventDate" | "eventTime" | "startsAt" | "imageUrl"
>;

/** Only what the cards render: everything here ships in the static page. */
export function toFrontDoorShow(event: EventRecord): FrontDoorShow {
  const { id, eventTitle, venueName, eventDate, eventTime, startsAt, imageUrl } = event;
  return { id, eventTitle, venueName, eventDate, eventTime, startsAt, imageUrl };
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * The board's "Best bets" order (score, then soonest), limited to the next seven days. Later shows
 * follow only as filler, so a quiet week still fills the row. `events` arrive soonest-first.
 */
export function rankBestBets<E extends Pick<EventRecord, "id" | "eventDate" | "startsAt">>(
  events: E[],
  scores: DiscoveryScoresByEvent,
  now: number
): E[] {
  const score = (event: E) => scores[event.id]?.bestBetsScore ?? 0;
  const isThisWeek = (event: E) =>
    new Date(event.startsAt ?? `${event.eventDate}T00:00:00Z`).getTime() <= now + WEEK_MS;
  return [...events].sort(
    (a, b) => Number(isThisWeek(b)) - Number(isThisWeek(a)) || score(b) - score(a)
  );
}

/** The first few shows that have not started. `now` is null for the shared static render. */
export function pickVisibleShows(shows: FrontDoorShow[], now: number | null): FrontDoorShow[] {
  return shows
    .filter((show) => now === null || !show.startsAt || new Date(show.startsAt).getTime() >= now)
    .slice(0, FRONT_DOOR_SHOWS);
}
