// Keep review files outside the application. Only expose a specific public record
// and the question it answers. Article frontmatter stays strict.
import { gamePath } from "../league.ts";
import { leagueGames } from "./league.ts";
import fixtures from "../../content/timeline/results.json" with { type: "json" };
import careers from "./careers.json" with { type: "json" };
import profiles from "./profile-references.json" with { type: "json" };
import cups from "./cup-games.json" with { type: "json" };
import { getSeason, seasonLabel } from "./seasons.ts";
import { seasonOf } from "./related.ts";

export type Reference = { href: string; label: string; scope: string };
const fixtureUrls: Record<string, string> = fixtures;
const people: Record<string, string> = profiles;

export function fixtureRecord(date: string) {
  return fixtureUrls[date] ?? cups.find((c) => c.date === date)?.source;
}

export function matchReferences(date: string): Reference[] {
  const href = fixtureRecord(date);
  if (!href) return [];
  const host = new URL(href).hostname;
  const label = host.endsWith("uefa.com")
    ? "UEFA match sheet (PDF)"
    : host.endsWith("dfb.de")
      ? "DFB match record"
      : host.endsWith("11v11.com")
        ? "11v11 results"
        : "LFChistory match record";
  const refs = [{ href, label, scope: "Date, opponents and result" }];
  if (date === "1947-05-31")
    refs.push({
      href: "https://lfchistory.net/articles/343",
      label: "Daily Mail, 2 June 1947",
      scope: "Contemporary report transcribed by LFChistory",
    });
  return refs;
}

const departures: Record<string, Reference> = {
  "darwin-nunez": {
    label: "Liverpool FC",
    scope: "Transfer to Al-Hilal",
    href: "https://www.liverpoolfc.com/news/darwin-nunez-completes-permanent-transfer-al-hilal",
  },
  "ibrahima-konate": {
    label: "Liverpool FC",
    scope: "Departure from Liverpool",
    href: "https://www.liverpoolfc.com/news/ibrahima-konate-leave-liverpool-fc",
  },
  "luis-diaz": {
    label: "FC Bayern",
    scope: "Transfer from Liverpool",
    href: "https://fcbayern.com/en/news/2025/07/fc-bayern-sign-luis-diaz-from-liverpool",
  },
};
export function profileReference(slug: string): Reference[] {
  if (departures[slug]) return [departures[slug]];
  const href =
    careers.find((c) => c.biographySlug === slug)?.source ?? people[slug];
  if (!href) return [];
  return [
    {
      href,
      label: href.includes("lfchistory.net") ? "LFChistory" : "Liverpool FC",
      scope: href.includes("/players/")
        ? "Playing record"
        : href.includes("/managers/")
          ? "Managerial record"
          : "Club profile",
    },
  ];
}

function seasonRecords(id?: string): Reference[] {
  const season = id && getSeason(id);
  if (!season) return [];
  return [
    {
      href: "/looking-back/seasons/" + id + "#sources",
      label: seasonLabel(season.season) + " sources",
      scope: "Season record and competition results",
    },
  ];
}

export function chapterReferences(
  series: string,
  slug: string,
  id?: string,
): Reference[] {
  if (series === "the-shankly-revolution") {
    switch (slug) {
      case "who-picks-the-team":
        return profileReference("bill-shankly");
      case "a-place-in-the-first-division":
        return [...seasonRecords("1962-63"), ...seasonRecords("1963-64")];
      case "a-club-in-colour":
        return [...seasonRecords("1963-64"), ...seasonRecords("1964-65")];
      case "what-the-fog-concealed":
        return [...seasonRecords("1966-67"), ...seasonRecords("1967-68")];
      case "the-man-to-replace":
        return [...seasonRecords(id), ...seasonRecords("1974-75")];
    }
  }
  if (series === "klopps-liverpool") {
    if (slug === "the-inheritance")
      return [
        {
          href: "https://www.liverpoolfc.com/news/first-team/195175-liverpool-fc-part-company-with-brendan-rodgers",
          label: "Liverpool FC",
          scope: "Announcement of Brendan Rodgers’ departure",
        },
        {
          href: "https://lfchistory.net/games/5514",
          label: "LFChistory",
          scope: "Merseyside derby, 4 October 2015",
        },
      ];
    if (slug === "what-he-left-behind") return profileReference("jurgen-klopp");
  }
  return seasonRecords(id);
}

export function anniversaryReferences(date: string): Reference[] {
  const refs = matchReferences(date);
  const season = seasonOf(date);
  if (leagueGames(season).some((g) => g[0] === date))
    refs.push({
      href: gamePath(season, date),
      label: "League results",
      scope: "Opponents, venue and score",
    });
  return [...refs, ...seasonRecords(season)];
}
