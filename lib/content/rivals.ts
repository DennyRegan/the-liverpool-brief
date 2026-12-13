import { getResultArchive } from "./league.ts";
import { getConnectedPieces } from "./related.ts";
import { getLiveMatchRevisited } from "./history.ts";
import { summary } from "../league.ts";
import { records } from "../statistics.ts";
export const rivals = new Map([
  ["everton", "Everton"],
  ["manchester-united", "Manchester United"],
  ["arsenal", "Arsenal"],
  ["chelsea", "Chelsea"],
  ["manchester-city", "Manchester City"],
  ["real-madrid", "Real Madrid"],
  ["ac-milan", "AC Milan"],
  ["barcelona", "Barcelona"],
  ["borussia-dortmund", "Borussia Dortmund"],
]);
export function rivalry(slug: string, venue = "") {
  const name = rivals.get(slug);
  if (!name) return;
  const all = getResultArchive().seasons.flatMap((s) =>
    s.games
      .filter((g) => g[1] === name)
      .map((game) => ({ game, season: s.id })),
  );
  const games = all.filter((f) => !venue || f.game[2] === venue);
  const matches = getLiveMatchRevisited().filter((m) => m.opponent === name);
  const reading = getConnectedPieces().filter(
    (p) => p.opponents.includes(slug) && p.kind !== "Match Revisited",
  );
  return {
    name,
    all,
    games,
    reading,
    matches,
    total: summary(games.map((f) => f.game)),
    record: records(games),
  };
}

import cups from "./cup-games.json" with { type: "json" };
export function cupMeetings(club: string, requested = "") {
  const rows = cups.filter((r) => r.rivalSlug === club);
  const choices = [...new Set(rows.map((r) => r.competition))].sort();
  const competition = choices.includes(requested) ? requested : "";
  return {
    choices,
    competition,
    fixtures: rows.filter((r) => !competition || r.competition === competition),
  };
}
