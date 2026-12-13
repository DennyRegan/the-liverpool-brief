import { getTimeline } from "./timeline.ts";
import { getSeasonNames, getSeasons, leagueFinish } from "./seasons.ts";
import { getLiveBiographies } from "./history.ts";
import { leagueGames } from "./league.ts";
import { gamePath, summary } from "../league.ts";

export function timeMachineIndex(now = new Date()) {
  const { league, moments } = getTimeline(now);
  // Keep both ends of a recorded campaign, including wartime boundaries.
  const available = new Set(moments.map((m) => m.year));
  for (const c of league) {
    const start = Number(c.season.slice(0, 4));
    available.add(start);
    available.add(start + 1);
  }
  const years = [...available].sort((a, b) => a - b);
  return { league, moments, years };
}
export function timeMachine(year: number, now = new Date(), index = timeMachineIndex(now)) {
  const { years, league, moments } = index;
  if (!years.includes(year)) return;
  const people = getSeasonNames();
  const bios = new Set(getLiveBiographies(now).map((b) => b.slug));
  const records = getSeasons();
  const chapters = moments.filter((m) => m.year === year && m.topic !== "Season");
  const campaigns = league
    .filter((c) => [year - 1, year].includes(Number(c.season.slice(0, 4))))
    .map((c) => {
      const record = records.find((s) => s.season === c.season);
      const recap = moments.find((m) => m.id === c.season);
      const games = leagueGames(c.season);
      const seasonGames = games.filter((g) => Number(g[0].slice(0, 4)) === year);
      const person = (id: string) => ({
        name: people[id],
        href: bios.has(id) ? "/looking-back/biographies/" + id : undefined,
      });
      return {
        ...c,
        finish: leagueFinish(c.position),
        recap,
        players: record?.keyPlayerIds.map(person) ?? [],
        managers: record?.managerIds.map(person) ?? [],
        managerNote: record?.managerNote,
        seasonGames,
        href: c.href ?? (games.length ? gamePath(c.season) : undefined),
      };
    });
  const games = campaigns
    .flatMap((c) => c.seasonGames.map((game) => ({ game, season: c.season })))
    .sort((a, b) => a.game[0].localeCompare(b.game[0]));
  const record = summary(games.map((g) => g.game));
  const closing = campaigns.find((c) => Number(c.season.slice(0, 4)) === year - 1);
  const lead =
    chapters.find((m) => m.topic === "Remembrance") ??
    chapters.find((m) => m.match) ??
    chapters[0] ??
    closing?.recap;
  const covered = campaigns.filter((c) => c.seasonGames.length);
  return { year, years, chapters, campaigns, games, record, lead, partial: covered.length !== 2 };
}
export type Almanac = NonNullable<ReturnType<typeof timeMachine>>;
