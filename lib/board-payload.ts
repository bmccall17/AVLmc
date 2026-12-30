import type { DiscoveryScoresByEvent } from "@/lib/discovery";

/**
 * Cards the server renders. The browser draws the rest on mount from the event data it already
 * has: rendering all ~480 on the server was most of the page's CPU and ~1.8 MB of HTML.
 */
export const INITIAL_BOARD_CARDS = 24;

/**
 * Scores for just the cards in the server-rendered first screen, in the board's default sort.
 * EventBoard re-scores every event on mount, so sending the full map (~0.75 MB) bought nothing.
 * `events` arrive soonest-first, which the stable sort keeps as the tiebreak.
 */
export function pickInitialScores(
  events: { id: string }[],
  scores: DiscoveryScoresByEvent,
  sortBy: "bestBetsScore" | "bestMatchScore"
): DiscoveryScoresByEvent {
  const value = (id: string) => scores[id]?.[sortBy] ?? 0;
  return Object.fromEntries(
    [...events]
      .sort((a, b) => value(b.id) - value(a.id))
      .slice(0, INITIAL_BOARD_CARDS)
      .map((event) => [event.id, scores[event.id]])
  );
}
