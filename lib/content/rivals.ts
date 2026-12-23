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
  const matches = getLiveMatchRevisited().filter((m) =>
    m.opponent === name || (slug === "arsenal" && m.opponent === "Woolwich Arsenal"),
  );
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
// The source lists teams in fixture order. Only compare scores after
// converting to Liverpool first. Penalties never count as match goals.
export function cupReport(row: (typeof cups)[number], matches: ReturnType<typeof getLiveMatchRevisited>) {
  const home = row.first === "Liverpool";
  if (!home && row.second !== "Liverpool") return;
  const opponent = home ? row.second : row.first;
  const goals = row.score.split("-");
  const score = (home ? goals : goals.reverse()).join("–");
  const competition = row.competition === "UEFA European Cup Winners Cup"
    ? "Cup Winners’ Cup"
    : row.competition.replace(/^UEFA (Champions League|Europa League)$/, "$1");
  const candidates = matches.filter(m => m.eventDate === row.date);
  if (candidates.length !== 1) return;
  const [m] = candidates;
  const sameCompetition = m.competition.startsWith(competition + " ") ||
    (competition === "UEFA Super Cup" && m.competition === competition) ||
    (competition === "FA Charity Shield" && m.competition === "Charity Shield") ||
    (competition === "FA Community Shield" && m.competition === "Community Shield");
  if (m.opponent !== opponent || !sameCompetition ||
      m.scoreline.split(" ")[0] !== score) return;
  const pens = row.shootoutLiverpoolFirst?.replace("-", "–");
  if (pens !== m.scoreline.match(/\((\d+–\d+) pens\)/)?.[1]) return;
  return m;
}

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
