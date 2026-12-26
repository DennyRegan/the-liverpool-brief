import { honourChapters } from "./honour-chapters.ts";
import { championshipIndex } from "./championships.ts";
import { seasonOf } from "./related.ts";
import { seasonArchive } from "./season-archive.ts";
import { getSeasons, getSeasonNames, SEASONS_PATH } from "./seasons.ts";
import {
  getLiveBiographies,
  getLiveMatchRevisited,
  MATCH_REVISITED_PATH,
} from "./history.ts";
import { getResultArchive } from "./league.ts";
import { fixtures, type Match } from "../explore.ts";
import { gamePath, seasonName } from "../league.ts";
import { getYears } from "./years.ts";
import { honoursFor } from "../years.ts";
export function people() {
  const names = getSeasonNames(),
    bios = new Set(getLiveBiographies().map((b) => b.slug));
  const seasons = getSeasons().map((s) => ({
    id: s.season,
    managers: s.managerIds,
    players: [
      ...new Set([...s.keyPlayerIds, ...s.topScorers.map((p) => p.personId)]),
    ],
    top: s.topScorers.map((p) => p.personId),
  }));
  return {
    seasons,
    list: [...new Set(seasons.flatMap((s) => [...s.players, ...s.managers]))]
      .map((id) => ({
        id,
        name: names[id],
        bio: bios.has(id),
        player: seasons.some((s) => s.players.includes(id)),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "en-GB")),
  };
}
export function trophies() {
  const { published: records, additional, conflicts } = seasonArchive();
  const years = getYears(),
    reports = getLiveMatchRevisited();
  const finals: Record<string, string[]> = {
    "League Cup": ["League Cup final"],
    "European Super Cup": ["UEFA Super Cup", "European Super Cup, second leg"],
    "Charity / Community Shield": ["Community Shield", "Charity Shield"],
    "FIFA Club World Cup": ["FIFA Club World Cup final"],
    "FA Cup": ["FA Cup final"],
    "UEFA Cup": ["UEFA Cup final"],
    "European Cup / Champions League": [
      "Champions League final",
      "European Cup final",
    ],
  };
  const cups = honoursFor(getYears())
    .filter((h) => !["titles", "second-division"].includes(h.key))
    .map((h) => ({
      label: h.label,
      wins: h.wins.map((y) => ({
        id: y.id,
        href: "/looking-back/seasons/" + y.id + "#record",
        detail:
          records
            .find((s) => s.season === y.id)
            ?.competitions.find((c) => c.competitionId === h.key)?.result ??
          y.title,
      })),
    }));
  const archive = getResultArchive();
  const { seasons } = archive;
  const titles = championshipIndex(archive);
  const chapter = honourChapters();
  return [
    ...["League titles", "Second Division"].map((label) => ({
      label,
      wins: seasons
        .filter(
          (s) =>
            s.position === 1 &&
            (label === "Second Division"
              ? s.division === label
              : ["First Division", "Premier League"].includes(s.division)),
        )
        .map((s) => ({
          id: s.id,
          detail: s.division,
          href: s.href || gamePath(s.id),
        })),
    })),
    ...cups,
  ].map(c => ({ ...c, key: c.label.toLowerCase().replace(/[^a-z0-9]+/g, "-") })).map((c) => ({
    ...c,
    wins: c.wins.reverse().map((w) => {
      const y = years.find((y) => y.id === w.id);
      const decision = c.label === "League titles" ? titles.get(w.id) : undefined;
      const early = decision && !conflicts.has(w.id) && additional.some(s => s.season === w.id);
      const history = early ? SEASONS_PATH + "/" + w.id : w.href;
      const final = reports.find(
        (m) =>
          seasonOf(m.eventDate) === w.id &&
          finals[c.label]?.includes(m.competition),
      );
      const leg = c.label === "UEFA Cup" && w.id === "1975-76"
        ? reports.find(m => m.eventDate === "1976-04-28" && m.opponent === "Club Brugge" && m.competition === "UEFA Cup final, first leg")
        : undefined;
      return {
        ...w,
        href: history,
        results: history !== w.href ? w.href : undefined,
        decision,
        chapter: chapter(c.key + "-" + w.id),
        leg: leg && { href: MATCH_REVISITED_PATH + "/" + leg.slug, title: leg.headline ?? leg.title },
        season: seasonName(w.id),
        managers: y?.managers ?? [],
        title: y?.title,
        final: final
          ? {
              href: MATCH_REVISITED_PATH + "/" + final.slug,
              title: final.headline ?? final.title,
              label: final.competition === "European Super Cup, second leg"
                ? "Second leg"
                : final.eventDate === "1984-03-25" && final.opponent === "Everton" ? "Wembley draw · 0–0 after extra time" : final.competition.endsWith(" final") ? "Read the final" : "Read the match",
            }
          : undefined,
      };
    }),
  }));
}
const cities = [
  [
    "Liverpool",
    53.41,
    -2.96,
    "1991-11-06 2010-09-25 1897-09-25 1900-09-01 1914-01-31 1922-04-15 1926-02-06 1935-03-20 1948-04-21 1951-01-20 1992-04-26 1994-01-04 2007-10-03 2008-08-27 1993-01-13 1995-10-31 1997-11-04 1999-01-16 2000-03-25 2002-05-08 2003-02-05 2009-02-04 1992-09-22 2009-10-20 1893-09-09 1894-04-14 1905-04-22 1905-04-29 1909-02-06 1911-11-18 1912-10-19 1914-10-31 1917-10-06 1922-09-06 1927-01-12 1934-05-02 1937-05-01 1938-09-10 1939-09-02 1945-03-24 1948-01-24 1948-03-06 1949-01-29 1953-04-25 1956-02-22 1957-05-01 1892-09-03 1899-10-21 1902-01-30 1902-12-06 1911-04-29 1919-01-01 1925-02-07 1926-09-11 1932-01-09 1935-04-20 1940-12-25 1942-04-18 1943-11-13 1954-08-21 1955-11-26 1957-11-23 1959-09-09 1959-11-21 1894-11-17 1896-02-18 1914-02-25 1928-12-26 1932-02-27 1935-09-07 1950-03-04 1954-04-17 1908-03-25 1909-12-04 1928-02-25 1923-04-21 1966-08-13 1977-12-06 1922-04-17 2025-04-27 1933-02-11 1989-09-12 1906-04-21 1956-10-20 1956-11-03 1961-10-14 1964-02-08 1971-04-14 1993-05-08 1997-04-06 1982-12-11 1992-09-16 1995-01-18 1996-12-17 1980-10-18 1983-01-03 1973-04-10 1973-09-22 1976-03-27 1978-04-08 1979-02-03 1985-11-26 1986-11-26 1965-05-04 1977-03-16 1988-04-13 1996-04-03 2004-12-08 2009-03-10 2016-04-14 2019-05-07 1973-04-28 2006-03-25 2018-04-04 2020-02-04 2008-10-18 2023-03-05 1962-04-21 1962-01-06 1969-04-28 1997-03-10 2002-03-19 2015-12-13 1962-08-18 1964-04-18 1964-09-19 1964-11-25 1965-09-25 1970-11-21 1976-04-03 1978-09-02 1995-05-14 2001-04-16 1962-01-13 1962-09-22 1964-02-29 1974-01-05 1976-04-28 1979-05-08 1981-01-31 1982-05-15 1987-10-17 1988-04-04 2008-04-08 2009-04-21 2016-05-05 2018-01-14 2018-12-02 2018-12-11 2023-12-03 1982-11-06 2019-10-30 1960-04-16 1967-11-07 1975-09-30 1963-09-28 1966-04-19 1971-03-10 1973-11-06",
  ],
  ["London", 51.51, -0.13, "2008-11-01 1921-10-22 1953-04-04 1994-08-20 1990-12-02 1913-02-01 1923-01-17 1951-12-01 1951-04-07 1958-04-19 1893-10-28 1914-04-25 1995-04-02 2012-02-26 2022-02-27 1950-04-29 2021-09-25 1992-05-09 2014-05-05 1966-12-24 1972-08-23 1974-04-27 1974-08-31 1982-02-13 1984-03-25 1965-05-01 1987-08-15 1983-10-15 1986-04-05 1974-05-04 1978-05-10 1986-05-10 2024-02-25 2022-05-14 2004-10-16 2022-01-20 1977-05-21 1987-04-05 1988-05-14 1972-05-08 1982-03-13"],
  ["Bristol", 51.45, -2.60, "1961-08-19"],
  ["Munich", 48.14, 11.58, "1981-04-22"],
  ["Amsterdam", 52.37, 4.89, "1966-12-07"],
  ["Leicester", 52.64, -1.13, "2022-07-30 2019-12-26"],
  ["Barcelona", 41.38, 2.18, "1976-03-30"],
  ["Newcastle upon Tyne", 54.97, -1.61, "1909-04-30 1910-04-16 1934-01-01 1987-09-20 1999-12-26 2023-08-27 2019-05-04"],
  ["Porto", 41.15, -8.61, "2018-02-14"],
  ["Brighton", 50.83, -0.15, "1991-01-30"],
  ["Peterborough", 52.57, -0.24, "1991-12-03"],
  ["Valencia", 39.48, -0.37, "1998-11-03 2002-09-17"],
  ["Villarreal", 39.94, -0.1, "2022-05-03"],
  ["Tbilisi", 41.72, 44.82, "1979-10-03"],
  ["Rotterdam", 51.92, 4.48, "1965-03-24"],
  ["Glasgow", 55.87, -4.26, "1966-05-05"],
  ["Madrid", 40.42, -3.7, "2014-11-04 2019-06-01"],
  ["Sunderland", 54.90, -1.38, "1901-02-23 1905-09-16 1907-01-19 1912-12-07 1930-12-06"],
  ["Middlesbrough", 54.58, -1.23, "1893-09-02 1998-02-18 1977-08-20"],
  ["Watford", 51.655, -0.396, "1970-02-21 2017-05-01 2020-02-29"],
  ["West Bromwich", 52.52, -2.0, "1901-04-29 2021-05-16"],
  ["Monaco", 43.73718, 7.42145, "2001-08-24 2005-08-26"],
  ["Cardiff", 51.48, -3.18, "2001-02-25 2003-03-02 2001-05-12 2006-05-13"],
  ["Athens", 37.98, 23.73, "2007-05-23"],
  ["Rome", 41.9, 12.5, "1977-05-25 1984-05-30"],
  ["Paris", 48.86, 2.35, "1981-05-27 1997-04-10"],
  ["Dortmund", 51.51, 7.47, "2001-05-16"],
  ["Doha", 25.29, 51.53, "2019-12-18 2019-12-21"],
  ["Istanbul", 41.01, 28.98, "2019-08-14 2005-05-25"],
  ["Wolverhampton", 52.59, -2.13, "1979-04-10 1947-05-31 1976-05-04"],
  ["Leeds", 53.80, -1.55, "2000-11-04"],
  ["Norwich", 52.63, 1.30, "1980-02-09 1937-01-16 1984-08-25 2016-01-23"],
  ["Southampton", 50.91, -1.40, "1986-03-15 1984-03-16 2014-03-01"],
  ["Trafford", 53.46, -2.29, "1919-05-31 1921-01-12 1922-05-10 1928-05-05 1929-09-21 1990-03-18 1978-12-26 1968-04-06"],
  ["Manchester", 53.48, -2.24, "1996-05-05 1950-03-25"],
  ["Birmingham", 52.48, -1.90, "1906-03-31 1899-04-29 1954-12-11 1990-04-08 1960-03-30 1978-04-01 1982-12-18 2006-03-21 1974-04-03 1976-12-15"],
  ["Blackburn", 53.729, -2.489, "1894-09-01 1904-04-23 1894-04-28 2003-10-29"],
  ["Milan", 45.478, 9.122, "2022-02-16"],
  ["Coventry", 52.412, -1.49, "1983-12-10 1973-04-17 1992-12-19"],
  ["Zürich", 47.3828, 8.504, "1977-04-06"],
  ["Nottingham", 52.97, -1.17, "2022-10-22 1984-05-12 1982-01-26 1984-10-28"],
  ["Vladikavkaz", 43.04, 44.67, "1995-09-12"],
  ["Burnley", 53.79, -2.24, "1970-08-15"],
  ["Dundalk", 54.00, -6.39, "1982-09-14"],
  ["Shrewsbury", 52.71, -2.75, "1996-02-18"],
  ["Ipswich", 52.05, 1.18, "1994-01-01"],
  ["Bolton", 53.58, -2.43, "1924-02-02 1944-05-13 1946-01-26 1899-03-23"],
  ["Oldham", 53.54, -2.12, "1912-04-27 1915-04-24 1922-04-08"],
  ["Sheffield", 53.411, -1.501, "1896-09-01 1897-03-20 1907-03-09"],
  ["Blackpool", 53.805, -3.048, "1915-11-06 1916-10-14"],
  ["Yeovil", 50.942, -2.637, "1935-01-12"],
  ["Bury", 53.581, -2.295, "1943-03-13"],
  ["Chesterfield", 53.239, -1.436, "1932-01-23 1945-04-28"],
  ["Nantwich", 53.07, -2.52, "1892-10-15"],
  ["Glossop", 53.446, -1.953, "1900-04-28"],
  ["Bradford", 53.79, -1.75, "1919-08-30"],
  ["Chester", 53.20, -2.91, "1946-01-05"],
  ["Swansea", 51.62, -3.95, "1959-04-25 1982-01-02"],
  ["Hull", 53.75, -0.33, "1999-09-14 2013-12-01"],
  ["Huddersfield", 53.65, -1.79, "1920-03-06 1923-11-10 1938-04-02 1949-12-10 1999-12-12"],
  ["Düsseldorf", 51.23, 6.77, "1978-03-29"],
] as const;
export function places() {
  const matches = getLiveMatchRevisited();
  return cities
    .map(([name, lat, lng, dates]) => ({
      name,
      lat,
      lng,
      games: matches
        .filter((m) => dates.split(" ").includes(m.eventDate))
        .map((m) => ({
          title: m.title,
          date: m.eventDate,
          href: MATCH_REVISITED_PATH + "/" + m.slug,
          detail:
            m.competition + " · Liverpool " + m.scoreline + " " + m.opponent,
        })),
    }))
    .filter((c) => c.games.length);
}
// Non-final cup fixtures away from Anfield, including the neutral Maine Road semi-final.
const cupVenues = new Map<string, "N" | "A">([
  ["1920-03-06", "A"],
  ["1982-01-02", "A"],
  ["1932-01-23", "A"],
  ["1997-04-10", "A"],
  ["1998-02-18", "A"],
  ["2002-09-17", "A"],
  ["1991-01-30", "A"],
  ["1991-12-03", "A"],
  ["2009-02-04", "A"],
  ["1998-11-03", "A"],
  ["2003-10-29", "A"],
  ["1902-01-30", "A"],
  ["1907-03-09", "A"],
  ["1913-02-01", "A"],
  ["1915-11-06", "A"],
  ["1916-10-14", "A"],
  ["1919-01-01", "A"],
  ["1923-01-17", "A"],
  ["1932-01-09", "A"],
  ["1935-01-12", "A"],
  ["1942-04-18", "A"],
  ["1943-03-13", "A"],
  ["1945-04-28", "A"],
  ["1892-10-15", "A"],
  ["1897-03-20", "N"],
  ["1919-05-31", "N"],
  ["1921-01-12", "A"],
  ["1922-05-10", "N"],
  ["1924-02-02", "A"],
  ["1944-05-13", "A"],
  ["1946-01-05", "A"],
  ["1946-01-26", "A"],
  ["1948-01-24", "N"],
  ["1894-04-28", "N"],
  ["1899-03-23", "N"],
  ["1906-03-31", "N"],
  ["1937-01-16", "A"],
  ["1914-04-25", "N"],
  ["2014-11-04", "A"],
  ["2022-02-16", "A"],
  ["1990-04-08", "N"],
  ["1965-03-24", "N"],
  ["1966-05-05", "N"],
  ["1966-08-13", "A"],
  ["1977-04-06", "A"],
  ["1982-02-13", "A"],
  ["1982-09-14", "A"],
  ["1995-09-12", "A"],
  ["1996-02-18", "A"],
  ["1999-09-14", "A"],
  ["1999-12-12", "A"],
  ["1979-10-03", "A"],
  ["1950-03-25", "N"],
  ["2019-12-18", "N"],
  ["2001-08-24", "N"],
  ["2005-08-26", "N"],
  ["2019-08-14", "N"],
  ["2022-07-30", "N"],
  ["1976-03-30", "A"],
  ["2022-05-03", "A"],
  ["1966-12-07", "A"],
  ["1970-02-21", "A"],
  ["1974-04-03", "N"],
  ["1986-04-05", "N"],
  ["1981-04-22", "A"],
  ["1978-03-29", "A"],
  ["2006-03-21", "A"],
  ["2018-02-14", "A"],
  ["2022-01-20", "A"],
] as const);
export function matches() {
  const { seasons, reports } = getResultArchive();
  const league = fixtures(seasons);
  const cups: Match[] = getLiveMatchRevisited().flatMap((m) => {
    const g = { date: m.eventDate, href: MATCH_REVISITED_PATH + "/" + m.slug };
    return league.some((l) => l.date === g.date)
      ? []
      : [
          {
            date: g.date,
            club: m.opponent,
            reportCompetition: m.competition,
            venue: cupVenues.get(m.eventDate) ?? (/ final$/.test(m.competition)
              ? "N"
              : cities[0][3].split(" ").includes(m.eventDate)
                ? "H"
                : ""),
            score: m.scoreline,
            alias: "",
            competition: m.competition.endsWith("(wartime)") ? m.competition : m.competition.split(
              / (?:final|semi-final|quarter-final|first round|second round|sixth round|third round|fourth[- ]round|fifth round|first group |second group |last |round of 16|group )/,
            )[0],
            href: g.href,
          },
        ];
  });
  return {
    rows: [...league, ...cups].sort((a, b) => b.date.localeCompare(a.date)),
    reports,
  };
}
