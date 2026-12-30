import { additionalRows } from "./season-archive.ts";
import { featuredMuseum } from "../exhibition/published.ts";
import { opponentIndex } from "./league.ts";
import { dateName, gamePath, rivalPath, seasonName } from "../league.ts";
import { getConnectedPieces } from "./related.ts";
import { getArticles } from "./articles.ts";
import { isReganOnFootball } from "./regan-on-football.ts";
import { getTimeline } from "./timeline.ts";
import { getSeasonNames, getSeasons } from "./seasons.ts";
import { getLiveBiographies, getLiveMatchRevisited } from "./history.ts";
import { getLondonToday } from "./homepage.ts";
import { playerName } from "./player-names.ts";
import { opponentName } from "./opponents.ts";

export type LibraryRow = {
  group: string;
  title: string;
  href: string;
  detail: string;
  keywords: string;
  matchCompetition?: string;
  matchOpponent?: string;
  chapterSeasons?: string[];
  destinationAliases?: string[];
  reading?: { title: string; detail: string };
};

export function museumRows(root = process.cwd()): LibraryRow[] {
  const museum = featuredMuseum(root);
  if (!museum) return [];
  const detail = "1977 European Cup";
  return [{
    group: "Seasons",
    title: museum.name + " · " + museum.title,
    href: museum.href,
    detail,
    keywords: "season exhibition Kop Wembley Rome",
    destinationAliases: [
      "Museum", "Liverpool Museum", museum.name, museum.title,
      museum.year + " Museum", museum.year, detail,
    ],
  }];
}

export function getLibrary(now = new Date()) {
  const people = getSeasonNames();
  const matches = new Map(getLiveMatchRevisited(now).map((m) => [m.slug, m]));
  const bios = new Map(getLiveBiographies(now).map((b) => [b.slug, b]));
  const records = new Map(getSeasons().map((s) => [s.season, s]));
  const { moments, league } = getTimeline(now);
  const rows: LibraryRow[] = getConnectedPieces(now).map((p) => {
    const id = p.href.split("/").at(-1)!;
    const match = p.kind === "Match Revisited" ? matches.get(id) : undefined;
    const bio = p.kind === "Biography" ? bios.get(id) : undefined;
    const group = match
      ? "Matches"
      : bio
        ? "People"
        : p.series
          ? "Series"
          : p.kind === "On This Day"
            ? "On This Day"
            : "Writing";
    const fixture = match
      ? [match.competition, "Liverpool " + match.scoreline + " " + match.opponent]
      : [];
    const detail = match
      ? [match.eventDate.slice(0, 4), ...fixture].join(" · ")
      : bio
        ? [bio.historicalPeriod, bio.role].filter(Boolean).join(" · ")
        : [p.studyReading ? "How Liverpool Played · The Liverpool Brief" : p.kind, p.season?.replace("-", "–")].filter(Boolean).join(" · ");
    return {
      group,
      title: p.title,
      matchCompetition: match?.competition,
      matchOpponent: match?.opponent,
      chapterSeasons: p.chapterSeasons,
      reading: match
        ? {
            title: match.headline ?? match.title,
            detail: [dateName(match.eventDate), ...fixture].join(" · "),
          }
        : undefined,
      href: p.href,
      detail,
      keywords: [
        ...(bio && people[id] && !p.title.includes(people[id]) ? [people[id]] : []),
        ...p.players.map(playerName),
        ...p.opponents.map(opponentName),
        p.competition,
        match?.headline,
        match?.eventDate,
        p.season,
        p.history ? "" : p.date,
      ].join(" "),
    };
  });
  for (const a of getArticles().filter((a) => a.date <= getLondonToday(now) && isReganOnFootball(a))) {
    rows.push({
      group: "Writing",
      title: a.title,
      href: "/articles/" + a.slug,
      detail: "Football Observed · " + a.date + (a.staffColumn ? " · By The Liverpool Brief" : ""),
      keywords: a.staffColumn ? "The Liverpool Brief" : "Denny Regan",
    });
  }
  for (const m of moments) {
    const s = m.topic === "Season" ? records.get(m.id) : undefined;
    if (s) {
      const record = [
        ...s.managerIds,
        ...s.trophyIds,
        ...s.keyPlayerIds,
        ...s.topScorers.map((p) => p.personId),
      ];
      rows.push({
        group: "Seasons",
        title: m.date + " · " + m.title,
        href: "/looking-back/seasons/" + s.season,
        detail: [people[s.league.competitionId], ...s.managerIds.map((id) => people[id])].join(" · "),
        keywords: record.map((id) => people[id]).join(" "),
      });
    } else if (!m.match && !m.id.startsWith("story-")) {
      rows.push({
        group: "Timeline",
        title: m.title,
        href: "/looking-back/timeline#" + m.id,
        detail: m.date,
        keywords: [m.topic, m.text, m.season].join(" "),
      });
    }
  }
  for (const { name, aliases } of opponentIndex())
    rows.push({
      group: "Results",
      href: rivalPath(name),
      title: "Liverpool v " + name,
      detail: "Head to head",
      keywords: aliases.join(" "),
    });
  for (const r of league.filter((r) => r.season !== "1892-93"))
    rows.push({
      group: "Results",
      href: gamePath(r.season),
      title: seasonName(r.season) + " · League results",
      detail: r.division,
      keywords: "fixtures scores",
    });
  return rows.concat(additionalRows(), museumRows());
}
