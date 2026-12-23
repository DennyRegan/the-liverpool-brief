import { z } from "zod";
import data from "../../content/league/games.json" with { type: "json" };
import { getTimeline } from "./timeline.ts";
import { SeasonIdSchema } from "./seasons.ts";
import { wartimeCompetition, getLiveMatchRevisited, MATCH_REVISITED_PATH } from "./history.ts";
import { getLiveLookingBack, LOOKING_BACK_PATH } from "./looking-back.ts";
import type { Game, SeasonGames } from "../league.ts";

const goals = z.number().int().nonnegative();
const row = z.tuple([z.iso.date(), z.string().min(1), z.enum(["H", "A"]), goals, goals, z.string()]);
const games = z.record(SeasonIdSchema, z.array(row).min(1)).parse(data);
type Report = ReturnType<typeof getLiveMatchRevisited>[number];

export function matchesLeagueGame(game: Game, division: string, report: Report) {
  const glossop = game[1] === "Glossop North End" && game[5] === "Glossop" && report.opponent === "Glossop FC";
  const sameClub = game[1] === report.opponent || (game[5] !== "" && game[5] === report.opponent) || glossop;
  return game[0] === report.eventDate && sameClub &&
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
  const byDate = Map.groupBy(getLiveMatchRevisited(now), r => r.eventDate);
  for (const candidates of byDate.values()) {
    if (candidates.length !== 1) continue;
    const [r] = candidates;
    const row = dates.get(r.eventDate);
    const href = MATCH_REVISITED_PATH + "/" + r.slug;
    if (row && matchesLeagueGame(row.game, row.division, r))
      reports[r.eventDate] = { title: r.headline ?? r.title, href, kind: "Match Revisited" };
    // The date finder also presents non-league reading under its own competition name.
    else if (!row && (r.competition === "Test Match" || r.competition.endsWith("(expunged)") || r.competition === "Lancashire League" || wartimeCompetition.test(r.competition) || /Cup|Champions League|Europa League|Community Shield|Charity Shield/.test(r.competition)))
      cupReading[r.eventDate] = { title: r.competition + " · " + r.opponent, href };
  }
  for (const r of getLiveLookingBack(now)) {
    const row = dates.get(r.eventDate);
    if (!reports[r.eventDate] && row && r.scoreline?.includes(row.game[1]))
      reports[r.eventDate] = { title: r.title, kind: "On This Day", href: LOOKING_BACK_PATH + "/" + r.slug };
  }
  // This one report covers both Saturdays. Keep the return's own result and
  // never displace independent reading, including a future dedicated report.
  const first = reports["1921-10-22"];
  const home = "1921-10-29";
  const campaign = seasons.find(s => s.id === "1921-22");
  if (first?.href === MATCH_REVISITED_PATH + "/a-week-against-tottenham" &&
      !reports[home] && !byDate.has(home) && campaign?.division === "First Division" &&
      campaign.games.some(([d, club, venue, gf, ga]) =>
        d === "1921-10-22" && club === "Tottenham Hotspur" && venue === "A" && gf === 1 && ga === 0) &&
      campaign.games.some(([d, club, venue, gf, ga]) =>
        d === home && club === "Tottenham Hotspur" && venue === "H" && gf === 1 && ga === 1)) {
    reports[home] = first;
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
