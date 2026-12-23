import { wartimeCompetition, getLiveMatchRevisited, MATCH_REVISITED_PATH } from "./history.ts";

// Match the full competition name before the stage. The Cup Winners’ Cup
// must never be counted as a European Cup campaign.
const families: Record<string, RegExp> = {
  "league-titles": /^(First Division|Premier League)$/,
  "second-division": /^Second Division$/,
  "fa-cup": /^FA Cup\b/,
  "league-cup": /^League Cup\b/,
  "charity-community-shield": /^(?:FA )?(?:Charity|Community) Shield\b/,
  "european-cup-champions-league":
    /^(?:European Cup(?! Winners)|Champions League)\b/,
  "uefa-cup": /^(?:UEFA Cup|Europa League)\b/,
  "european-super-cup": /^(?:European|UEFA) Super Cup\b/,
  "fifa-club-world-cup": /^(?:FIFA )?Club World Cup\b/,
  "football-league-super-cup": /^Football League Super Cup\b/,
  "Inter-Cities Fairs Cup": /^Inter-Cities Fairs Cup\b/,
  "Cup Winners’ Cup": /^(?:European )?Cup Winners[’'] Cup\b/,
  "Lancashire League": /^Lancashire League$/,
  "Wartime football": wartimeCompetition,
  "Expunged fixtures": /\(expunged\)$/,
  "Test Match": /^Test Match$/,
};
export function trophyReading(now = new Date()) {
  const matches = [...getLiveMatchRevisited(now)].sort((a, b) =>
    a.eventDate.localeCompare(b.eventDate),
  );
  return Object.fromEntries(
    Object.entries(families).map(([id, pattern]) => [
      id,
      matches
        .filter((m) => pattern.test(m.competition))
        .map((m) => ({
          date: m.eventDate,
          opponent: m.opponent,
          title: m.headline ?? m.title,
          href: MATCH_REVISITED_PATH + "/" + m.slug,
        })),
    ]),
  );
}
