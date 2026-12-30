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

/** The first few shows that have not started. `now` is null for the shared static render. */
export function pickVisibleShows(shows: FrontDoorShow[], now: number | null): FrontDoorShow[] {
  return shows
    .filter((show) => now === null || !show.startsAt || new Date(show.startsAt).getTime() >= now)
    .slice(0, FRONT_DOOR_SHOWS);
}
