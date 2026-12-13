import { getYears } from "./years.ts";
import { getResultArchive } from "./league.ts";
import { summary } from "../league.ts";
export function recordBook() {
  const scorers = getYears()
    .flatMap((y) => y.scorers.map((p) => ({ ...p, season: y.id })))
    .sort((a, b) => b.goals - a.goals);
  const leaders = [...new Set(scorers.map((s) => s.id))]
    .map((id) => {
      const rows = scorers.filter((r) => r.id === id);
      return {
        id,
        name: rows[0].name,
        rows: rows.sort((a, b) => a.season.localeCompare(b.season)),
      };
    })
    .sort((a, b) => b.rows.length - a.rows.length);
  const games = getResultArchive()
    .seasons.flatMap((s) => s.games.map((game) => ({ game, season: s.id })))
    .sort((a, b) => a.game[0].localeCompare(b.game[0]));
  let goals = 0,
    wins = 0;
  const marks = games.flatMap(({ season, game }, i) => {
    const labels = [];
    if ((i + 1) % 500 === 0)
      labels.push((i + 1).toLocaleString("en-GB") + " games");
    if (game[3] > game[4] && ++wins % 500 === 0)
      labels.push(wins.toLocaleString("en-GB") + " wins");
    const before = goals;
    goals += game[3];
    if (Math.floor(before / 1000) < Math.floor(goals / 1000))
      labels.push(
        (Math.floor(goals / 1000) * 1000).toLocaleString("en-GB") + " goals",
      );
    return labels.map((label) => ({ label, season, game }));
  });
  return { scorers, leaders, marks, total: summary(games.map((f) => f.game)) };
}

import careers from "./careers.json" with { type: "json" };
export const metrics = {
  allAppearances: "All appearances",
  leagueAppearances: "League appearances",
  allGoals: "All goals",
  leagueGoals: "League goals",
};
export function careerTable(requested?: string) {
  const metric =
    (Object.keys(metrics) as Array<keyof typeof metrics>).find(
      (key) => key === requested,
    ) ?? "allAppearances";
  const rankKey = `${metric}Rank` as const;
  const rows = careers
    .flatMap((c) => {
      const rank = c[rankKey];
      return rank && rank <= 25 ? [{ ...c, rank, value: c[metric] }] : [];
    })
    .sort((a, b) => a.rank - b.rank);
  return { metric, rows };
}
