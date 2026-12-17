import { z } from "zod";
import data from "../../content/league/games.json" with { type: "json" };
import { getTimeline } from "./timeline.ts";
import { SeasonIdSchema } from "./seasons.ts";
import { getLiveMatchRevisited, MATCH_REVISITED_PATH } from "./history.ts";
import { getLiveLookingBack, LOOKING_BACK_PATH } from "./looking-back.ts";
import type { Game, SeasonGames } from "../league.ts";

const goals = z.number().int().nonnegative();
const row = z.tuple([z.iso.date(), z.string().min(1), z.enum(["H", "A"]), goals, goals, z.string()]);
const games = z.record(SeasonIdSchema, z.array(row).min(1)).parse(data);
type Report = ReturnType<typeof getLiveMatchRevisited>[number];

export function matchesLeagueGame(game: Game, division: string, report: Report) {
  return game[0] === report.eventDate && game[1] === report.opponent &&
    division === report.competition && game[3] + "–" + game[4] === report.scoreline;
}

export function getResultArchive(now = new Date()) {
  const { league } = getTimeline(now);
  const seasons: SeasonGames[] = league
    .filter((s) => games[s.season])
    .map((s) => ({
      id: s.season,
      division: s.division,
      position: s.position,
      href: s.href,
      games: games[s.season],
    }));
  const dates = new Map(seasons.flatMap(s => s.games.map(game => [game[0], { game, division: s.division }] as const)));
  const reports: Record<string, { title: string; href: string; kind: "Match Revisited" | "On This Day" }> = {};
  const cupReading: Record<string, { title: string; href: string }> = {};
  const live = getLiveMatchRevisited(now);
  const seen = new Set<string>();
  const ambiguous = new Set<string>();
  for (const { eventDate } of live) {
    if (seen.has(eventDate)) ambiguous.add(eventDate);
    seen.add(eventDate);
  }
  for (const r of live) {
    if (ambiguous.has(r.eventDate)) continue;
    const row = dates.get(r.eventDate);
    const href = MATCH_REVISITED_PATH + "/" + r.slug;
    if (row && matchesLeagueGame(row.game, row.division, r))
      reports[r.eventDate] = { title: r.headline ?? r.title, href, kind: "Match Revisited" };
    else if (!row && /Cup|Champions League|Europa League/.test(r.competition))
      cupReading[r.eventDate] = { title: r.competition + " · " + r.opponent, href };
  }
  for (const r of getLiveLookingBack(now)) {
    if (
      !reports[r.eventDate] && dates.has(r.eventDate) &&
      r.scoreline &&
      seasons.some((s) => s.games.some((g) => g[0] === r.eventDate && r.scoreline?.includes(g[1])))
    )
      reports[r.eventDate] = { title: r.title, kind: "On This Day", href: LOOKING_BACK_PATH + "/" + r.slug };
  }
  return { seasons, reports, cupReading };
}
export function leagueGames(id: string) {
  return games[id] ?? [];
}
export function opponentIndex() {
  const clubs = new Map<string, Set<string>>();
  for (const game of Object.values(games).flat()) {
    const name = game[1];
    if (!clubs.has(name)) clubs.set(name, new Set());
    if (game[5]) clubs.get(name)!.add(game[5]);
  }
  return Array.from(clubs, ([name, old]) => ({ name, aliases: Array.from(old) })).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}
