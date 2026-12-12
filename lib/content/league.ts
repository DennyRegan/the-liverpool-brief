import { z } from "zod";
import data from "../../content/league/games.json" with { type: "json" };
import { getTimeline } from "./timeline.ts";
import { SeasonIdSchema } from "./seasons.ts";
import { getLiveMatchRevisited, MATCH_REVISITED_PATH } from "./history.ts";
import { getLiveLookingBack, LOOKING_BACK_PATH } from "./looking-back.ts";
import type { SeasonGames } from "../league.ts";

const goals = z.number().int().nonnegative();
const row = z.tuple([z.iso.date(), z.string().min(1), z.enum(["H", "A"]), goals, goals, z.string()]);
const games = z.record(SeasonIdSchema, z.array(row).min(1)).parse(data);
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
  const dates = new Set(seasons.flatMap((s) => s.games.map((g) => g[0])));
  const reports: Record<string, { title: string; href: string }> = {};
  for (const r of getLiveMatchRevisited(now)) {
    if (dates.has(r.eventDate) && /Division|Premier League/.test(r.competition))
      reports[r.eventDate] = { title: r.title, href: MATCH_REVISITED_PATH + "/" + r.slug };
  }
  for (const r of getLiveLookingBack(now)) {
    if (
      dates.has(r.eventDate) &&
      r.scoreline &&
      seasons.some((s) => s.games.some((g) => g[0] === r.eventDate && r.scoreline?.includes(g[1])))
    )
      reports[r.eventDate] = { title: r.title, href: LOOKING_BACK_PATH + "/" + r.slug };
  }
  return { seasons, reports };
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
