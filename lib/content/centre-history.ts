import { summary, type Game } from "../league.ts";
import { featureAuthor, getArchiveFeatures } from "./archive.ts";
import { getLondonToday } from "./homepage.ts";
import { getLiveMatchRevisited, MATCH_REVISITED_PATH } from "./history.ts";
import { getResultArchive } from "./league.ts";
import type { Centre } from "./fixtures.ts";

// Confirmed match essays only. An unrelated event on a match date isn't a match account.
const essays = new Set([
  "liverpool-nottingham-forest-1988-five-at-anfield",
  "liverpools-manager-scored-after-21-seconds-at-goodison",
  "liverpool-7-tottenham-0",
]);
type Reading = { label: string; title: string; href: string };
export function leagueRecord(f: Centre, games: Game[], today: string) {
  const cutoff = f.date ?? f.weekCommencing;
  if (!cutoff || f.postponed) return;
  const before = games
    .filter((g) => g[0] < cutoff && g[0] < today && g[1] === f.opponent)
    .sort((a, b) => a[0].localeCompare(b[0]));
  if (!before.length) return;
  const venue = before.filter(
    (g) => g[2] === (f.venue === "Home" ? "H" : f.venue === "Away" ? "A" : ""),
  );
  return {
    all: summary(before),
    venue: venue.length ? summary(venue) : undefined,
    last: before.at(-1)![0],
    first: before[0][0],
  };
}
export function centreHistory(f: Centre, now = new Date()) {
  const today = getLondonToday(now);
  const cutoff = f.date ?? f.weekCommencing;
  const games = getResultArchive(now).seasons.flatMap((s) => s.games);
  const groups = new Map<string, Reading[]>();
  function add(day: string, item: Reading) {
    if (day >= today || (cutoff && day >= cutoff)) return;
    groups.set(day, [...(groups.get(day) ?? []), item]);
  }
  for (const a of getArchiveFeatures()) {
    if (a.date > today || !a.historicalEventDate || !essays.has(a.slug))
      continue;
    if (
      games.some((g) => g[0] === a.historicalEventDate && g[1] === f.opponent)
    )
      add(a.historicalEventDate, {
        label: featureAuthor(a) + " · Archive",
        title: a.title,
        href: "/archive/" + a.slug,
      });
  }
  for (const a of getLiveMatchRevisited(now)
    .filter((a) => a.opponent === f.opponent)
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate))) {
    add(a.eventDate, {
      label: "Match Revisited · " + a.competition,
      title: a.headline ?? a.title,
      href: MATCH_REVISITED_PATH + "/" + a.slug,
    });
  }
  return {
    record: leagueRecord(f, games, today),
    reading: [...groups.entries()],
  };
}
