import { target } from "../../app/exhibition/links.ts";
import type { Match } from "../explore.ts";
import { loadPack } from "../exhibition/pack.ts";
import { featuredMuseum } from "../exhibition/published.ts";
import { fixtures } from "../exhibition/season.ts";
import { matches } from "./explore.ts";

type FinderRow = Match & { museum?: string; museumStage?: string };

// Only the Finder gets the extra fixtures. Never infer an article from a tie-wide map pointer.
export function finderMatches() {
  const base = matches();
  const museum = featuredMuseum();
  const rows: FinderRow[] = [...base.rows];
  if (!museum) return { ...base, rows, campaign: null };

  const games = fixtures(museum.id);
  const readings = loadPack(museum.id).entries.filter(e => e.kind === "fixture");
  const dates = new Set(games.map(g => g.iso));
  if (games.length !== 62 || readings.length !== games.length || dates.size !== games.length)
    throw Error("Check the released museum schedule before indexing it");

  for (const game of games) {
    const { iso: date, opponent: club, venue, number, competition, cup } = game;
    const score = game.gf + "–" + game.ga;
    const entries = readings.filter(e => e.games.length === 1 && e.games[0] === number);
    if (entries.length !== 1 || entries[0].date !== date ||
        entries[0].title !== "Liverpool " + score + " " + club)
      throw Error("Check museum fixture " + number);
    const href = museum.href + target("match", String(number));
    const index = rows.findIndex(row => row.date === date);
    if (index >= 0) {
      const row = rows[index];
      if (row.club !== club || row.venue !== venue || row.score.split(" ")[0] !== score ||
          (row.reportCompetition ?? row.competition) !== competition ||
          rows.some((r, i) => i !== index && r.date === date))
        throw Error("Ambiguous Finder match at " + date);
      rows[index] = { ...row, museum: href };
    } else {
      if (cup === "League") throw Error("Missing Results Book entry at " + date);
      rows.push({ date, club, venue, score, alias: "", competition: cup, museumStage: competition, href });
    }
  }
  rows.sort((a, b) => b.date.localeCompare(a.date));
  const campaign = { year: museum.year, count: games.length, from: games[0].iso, until: games[games.length - 1].iso };
  return { ...base, rows, campaign };
}
