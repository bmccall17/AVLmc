import assert from "node:assert/strict";
import { test } from "node:test";
import { INITIAL_BOARD_CARDS, pickInitialScores } from "../lib/board-payload";
import type { DiscoveryScoresByEvent } from "../lib/discovery";

const events = Array.from({ length: 100 }, (_, i) => ({ id: `e${i}` }));
const scores = Object.fromEntries(
  events.map(({ id }, i) => [id, { bestBetsScore: i, bestMatchScore: 100 - i }])
) as unknown as DiscoveryScoresByEvent;

test("only the first screen's scores ship, picked by the active default sort", () => {
  const bets = Object.keys(pickInitialScores(events, scores, "bestBetsScore"));
  const match = Object.keys(pickInitialScores(events, scores, "bestMatchScore"));
  assert.equal(bets.length, INITIAL_BOARD_CARDS);
  assert.equal(bets[0], "e99");
  assert.equal(match[0], "e0");
});
