import { getLiveMatchRevisited, MATCH_REVISITED_PATH } from "./history.ts";
import { fixtureRecord } from "./references.ts";
import { seasonOf } from "./related.ts";
import type { LookingBackSeason } from "./seasons.ts";

// Moments have no opponent field. Only these reviewed season/event pairs
// identify a fixture. Never infer a match from a date or prose alone.
const fixtures = new Map<string, [date: string, opponent: string]>([
  ["1964-65/first-fa-cup", ["1965-05-01", "leeds-united"]],
  ["1964-65/inter-anfield", ["1965-05-04", "inter-milan"]],
  ["1972-73/title-clinched-1973", ["1973-04-28", "leicester-city"]],
  ["1973-74/fa-cup-final-1974", ["1974-05-04", "newcastle-united"]],
  ["1976-77/saint-etienne-1977", ["1977-03-16", "saint-etienne"]],
  ["1976-77/rome-1977", ["1977-05-25", "borussia-monchengladbach"]],
  ["1977-78/wembley-1978", ["1978-05-10", "club-brugge"]],
]);

export function momentReports(
  season: LookingBackSeason,
  names: Record<string, string>,
  reports?: ReturnType<typeof getLiveMatchRevisited>,
) {
  const links = new Map<string, { href: string; title: string }>();

  for (const event of season.events) {
    const fixture = fixtures.get(season.season + "/" + event.id);
    if (!fixture || event.date !== fixture[0] || !fixtureRecord(event.date))
      continue;
    reports ??= getLiveMatchRevisited();
    const matches = reports.filter((report) => report.eventDate === event.date);
    if (matches.length !== 1) continue;
    const [report] = matches;
    if (
      seasonOf(report.eventDate) !== season.season ||
      report.opponents?.length !== 1 ||
      report.opponents[0] !== fixture[1]
    )
      continue;
    if (
      !event.competitionIds?.some(
        (id) =>
          report.competition === names[id] ||
          report.competition.startsWith(names[id] + " "),
      )
    )
      continue;
    links.set(event.id, {
      href: MATCH_REVISITED_PATH + "/" + report.slug,
      title: report.headline ?? report.title,
    });
  }
  return links;
}
