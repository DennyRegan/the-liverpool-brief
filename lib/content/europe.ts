import ties from "./europe-ties.json" with { type: "json" };
import { getSeasons, getSeasonNames } from "./seasons.ts";
import { places } from "./explore.ts";
import { getLiveMatchRevisited } from "./history.ts";
import { seasonOf } from "./related.ts";
export function europeanCompetition(competition: string) {
  if (/^(?:UEFA )?(?:European )?Cup Winners[’']? Cup(?: |$)/.test(competition)) return "european-cup-winners-cup";
  if (competition.startsWith("Inter-Cities Fairs Cup ")) return "inter-cities-fairs-cup";
  if (/^(European Cup|Champions League) /.test(competition)) return "european-cup";
  if (/^(Europa League|UEFA Cup) /.test(competition)) return "uefa-cup";
}

export function campaignAnchor(season: string, id: string) {
  return id + "-" + season;
}

export function europe() {
  const names = getSeasonNames();
  const reports = getLiveMatchRevisited().filter((m) =>
    europeanCompetition(m.competition),
  );
  const cities = places()
    .map((c) => ({
      ...c,
      games: c.games.filter((g) => reports.some((r) => r.eventDate === g.date)),
    }))
    .filter((c) => c.games.length);
  const campaigns = getSeasons().flatMap((s) =>
    s.competitions
      .filter((c) => c.kind === "europe")
      .map((c) => {
        const id = c.competitionId;
        return {
          id,
          season: s.season,
          result: c.result,
          won: s.trophyIds.includes(id),
          ties: ties.filter(
            (t) => t.season === s.season && t.competitionId === id,
          ),
          title:
            id === "european-cup"
              ? s.season < "1992-93"
                ? "European Cup"
                : "UEFA Champions League"
              : id === "uefa-cup"
                ? s.season < "2009-10"
                  ? "UEFA Cup"
                  : "UEFA Europa League"
                : names[id],
          name:
            id === "european-cup"
              ? "European Cup / Champions League"
              : id === "uefa-cup"
                ? "UEFA Cup / Europa League"
                : names[id],
          reports: reports
            .filter(
              (r) =>
                seasonOf(r.eventDate) === s.season &&
                europeanCompetition(r.competition) === id,
            )
            .map((m) => ({
              title: m.headline ?? m.title,
              detail: m.competition + " · " + m.opponent,
              href: "/looking-back/match-revisited/" + m.slug,
            })),
        };
      }),
  );
  return { cities, campaigns };
}
