import early from "../../content/timeline/early-league.json" with { type: "json" };
import { getSeasonNames, getSeasonRecords } from "./seasons.ts";
import { campaignTitle, campaignScope } from "../season-display.ts";

export function conflictsWithLeague(id: string, division: string, position: number) {
  const prior = early.find(row => row.season === id);
  return !!prior && (prior.division !== division || prior.position !== position);
}

export function seasonArchive() {
  const seasons = getSeasonRecords();
  const published = seasons.filter(s => s.season >= "1959-60");
  const additional = seasons.filter(s => s.season < "1959-60");
  const names = getSeasonNames();
  const conflicts = new Set(additional.filter(s =>
    conflictsWithLeague(s.season, names[s.league.competitionId], s.league.position)
  ).map(s => s.season));
  return { published, seasons, names, additional, conflicts };
}

export function additionalRows() {
  const { additional, names, conflicts } = seasonArchive();
  return additional.map(s => ({
    group: "Seasons",
    title: "Liverpool " + campaignTitle(s.season),
    href: "/looking-back/seasons/" + s.season,
    detail: [conflicts.has(s.season) ? "Division under review" : names[s.league.competitionId], ...s.managerIds.map(id => campaignScope(s.season, s.league.competitionId).secretary ? "Secretary · " + names[id] : names[id])].join(" · "),
    keywords: [s.season, ...[...(conflicts.has(s.season) ? [] : s.trophyIds), ...s.keyPlayerIds, ...s.topScorers.map(p => p.personId)].map(id => names[id])].join(" "),
  }));
}
