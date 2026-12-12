import { getSeasons, getSeasonNames, leagueFinish } from "./seasons.ts";
import { getLiveMatchRevisited, getLiveBiographies, MATCH_REVISITED_PATH } from "./history.ts";
import { seasonOf } from "./related.ts";
import { getLondonToday } from "./homepage.ts";
import titles from "../../content/timeline/headlines.json" with { type: "json" };

export function getYears(now = new Date()) {
  const names = getSeasonNames();
  const bios = new Set(getLiveBiographies(now).map((b) => b.slug));
  const person = (id: string) => ({ name: names[id], id, linked: bios.has(id) });
  const reports = getLiveMatchRevisited(now).sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  const headlines: Record<string, string> = titles;
  return getSeasons()
    .filter((s) => s.season < seasonOf(getLondonToday(now)))
    .reverse()
    .map((s) => ({
      id: s.season,
      label: s.season.replace("-", "–"),
      title:
        headlines[s.season] ?? leagueFinish(s.league.position) + " in the " + names[s.league.competitionId],
      finish: leagueFinish(s.league.position),
      division: names[s.league.competitionId],
      managers: s.managerIds.map(person),
      scorers: s.topScorers.map((t) => ({ ...person(t.personId), goals: t.goals })),
      honours: s.trophyIds.map((id) => ({ id, name: names[id] })),
      matches: reports
        .filter((r) => seasonOf(r.eventDate) === s.season)
        .map((r) => ({
          title: r.title,
          score: "Liverpool " + r.scoreline + " " + r.opponent,
          href: MATCH_REVISITED_PATH + "/" + r.slug,
        })),
    }));
}
export type Year = ReturnType<typeof getYears>[number];
