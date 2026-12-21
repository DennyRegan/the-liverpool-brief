import games from "../../content/looking-back/season-maps/1976-77/games.json" with { type: "json" };
import {
  getLiveBiographies,
  getLiveMatchRevisited,
  getLiveSeriesPartItem,
  BIOGRAPHIES_PATH,
  MATCH_REVISITED_PATH,
} from "./history.ts";
import { seasonMapPath, competitionLine } from "./season-map.ts";
import { featuredMuseum } from "../exhibition/published.ts";

export function romeJourney(now = new Date()) {
  const reports = getLiveMatchRevisited(now);
  const chapter = getLiveSeriesPartItem(
    "/looking-back/series/the-paisley-era/the-road-to-rome",
    now,
  );
  const museum = featuredMuseum();
  const destinations = [
    { href: "/looking-back/seasons/1976-77", title: "The 1976–77 season" },
    ...(museum ? [{ href: museum.href, title: museum.name }] : []),
  ];
  const links = [
    ...(chapter ? [{ href: chapter.href, title: chapter.title }] : []),
    ...getLiveBiographies(now)
      .filter((b) =>
        ["bob-paisley", "kevin-keegan", "tommy-smith"].includes(b.slug),
      )
      .map((b) => ({ href: BIOGRAPHIES_PATH + "/" + b.slug, title: b.title })),
  ];
  return {
    destinations,
    links,
    games: games
      .filter((g) => g.competition === "European Cup")
      .map((g) => {
        const stage = competitionLine(g.competition, g.round);
        const report = reports.find(
          (r) =>
            r.eventDate === g.date &&
            r.opponent === g.opponent &&
            r.competition === stage,
        );
        return {
          date: g.date,
          opponent: g.opponent,
          score: g.lfc + "–" + g.opp,
          round: stage.replace("European Cup ", ""),
          href: seasonMapPath("1976-77") + "#game-" + g.n,
          report: report && MATCH_REVISITED_PATH + "/" + report.slug,
        };
      }),
  };
}
