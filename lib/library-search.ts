import { competitionFamily } from "./content/collection-discovery.ts";
import type { LibraryRow } from "./content/library.ts";
// Keep catalogue and search titles intact outside personal reading lists.
export function readingRow(row: LibraryRow): LibraryRow {
  return row.reading ? { ...row, ...row.reading } : row;
}

export function fold(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function quoted(query: string) {
  return /^(?:"[^"]+"|“[^”]+”)$/.test(query.trim());
}

// Parse only complete, unambiguous dates. Never let Date roll 31 February into March.
const months =
  "january february march april may june july august september october november december".split(
    " ",
  );
export function searchDate(query: string) {
  const text = fold(query);
  const dayFirst = text.match(
    /^(\d{1,2})(?:st|nd|rd|th)? ([a-z]+|\d{1,2}) (\d{4})$/,
  );
  let iso = text.replaceAll(" ", "-");
  if (dayFirst) {
    const [, day, label, year] = dayFirst;
    const month =
      Number(label) ||
      1 + months.findIndex((m) => label === m || label === m.slice(0, 3));
    iso =
      year + "-" + String(month).padStart(2, "0") + "-" + day.padStart(2, "0");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const parsed = new Date(iso + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().startsWith(iso)
    ? iso
    : "";
}

export function datePhrases(day: string) {
  const [year, month, date] = day.split("-");
  const label = months[Number(month) - 1];
  return [
    fold(day),
    Number(date) + " " + label + " " + year,
    Number(date) + " " + label.slice(0, 3) + " " + year,
  ];
}

export function isDestinationAlias(row: LibraryRow, phrase: string) {
  return row.destinationAliases?.some((alias) => fold(alias) === phrase);
}

// Competition labels include the round and sometimes a leg. Keep "fa"
// distinct from "uefa" and "final" distinct from the earlier rounds.
const ordinals: Record<string, string> = {
  "1st": "first", "2nd": "second", "3rd": "third",
  "4th": "fourth", "5th": "fifth", "6th": "sixth",
};
function roundName(value: string) {
  return value.replace(/\b(1st|2nd|3rd|4th|5th|6th)(?= (?:qualifying )?round\b)/g, n => ordinals[n]);
}

function fixtureRequest(phrase: string) {
  const round = /\b(fa cup|league cup|uefa cup|european cup|champions league|europa league|cup winners cup|inter cities fairs cup) (?:first|second|third|fourth|fifth|sixth) (?:qualifying )?round\b/.exec(roundName(phrase));
  if (round) return {
    label: round[0],
    remaining: roundName(phrase).replace(round[0], "").split(" ").filter(Boolean),
  };
  const match = /\b(fa cup|uefa cup|european cup|champions league|league cup|europa league) ((?:semi|quarter) ?)?finals?\b/.exec(phrase);
  if (!match) return;
  const stage = match[2] ? match[2].trim() + " final" : "final";
  return {
    label: match[1] + " " + stage,
    remaining: phrase.replace(match[0], "").split(" ").filter(Boolean),
  };
}

// Keep named competitions consistent with the collection's filter labels.
const cups = new Map(
  ["FA Cup", "League Cup", "European Cup", "Champions League", "UEFA Cup",
   "Europa League", "European Super Cup", "UEFA Super Cup", "Cup Winners’ Cup",
   "Inter-Cities Fairs Cup", "FIFA Club World Cup"].map(
    (name) => [fold(name), competitionFamily(name)] as const,
  ),
);

const opponentAliases = new Map([
  ["man utd", "Manchester United"],
  ["man united", "Manchester United"],
  ["spurs", "Tottenham Hotspur"],
]);

// Treat a full range as a season only if the years are consecutive.
function cataloguePhrase(query: string) {
  const text = fold(query);
  const range = /^(\d{4}) (\d{4})$/.exec(text);
  return range && Number(range[2]) === Number(range[1]) + 1
    ? text.slice(0, 5) + range[2].slice(-2)
    : text;
}

export function findRows(
  rows: LibraryRow[],
  query: string,
  exact = quoted(query),
) {
  const day = searchDate(query);
  const phrase = day || exact ? fold(day || query) : cataloguePhrase(query);
  if (!phrase) return rows;
  const words = phrase.split(" ");
  const request = exact ? undefined : fixtureRequest(phrase);
  const cup = !exact && !request ? cups.get(phrase) : undefined;
  const opponent = !exact && opponentAliases.get(phrase);
  const season = !exact && /^\d{4} \d{2}$/.test(phrase) ? phrase.replace(" ", "-") : "";
  const variants = day ? datePhrases(day) : [];
  function rank(row: LibraryRow) {
    const title = fold(row.title);
    const detail = fold(row.detail);
    const body = fold(row.keywords);
    const heading = title + " " + detail;
    const all = heading + " " + body;
    if (opponent && row.matchOpponent === opponent) return 7;
    if (!exact && row.matchOpponent && fold(row.matchOpponent) === phrase) return 7;
    if (season && row.chapterSeasons?.includes(season)) return 5;
    if (cup && row.matchCompetition) {
      return competitionFamily(row.matchCompetition) === cup ? 3 : 0;
    }
    if (request && row.matchCompetition) {
      const competition = roundName(fold(row.matchCompetition.split(",")[0]));
      // A replay belongs to its original round. Keep “replay” searchable in the full label.
      if (competition.replace(/ replay$/, "") !== request.label) return 0;
      if (request.remaining.includes("replay") && !competition.endsWith(" replay")) return 0;
    }
    if (day) {
      if (row.group === "Matches" && row.keywords.includes(day)) return 10;
      return variants.some((d) => (" " + all + " ").includes(" " + d + " "))
        ? 1
        : 0;
    }
    if (isDestinationAlias(row, phrase)) return 6;
    if (title.startsWith(phrase)) return 5;
    if (title.includes(phrase)) return 4;
    if (detail.includes(phrase)) return 3;
    if (exact) return body.includes(phrase) ? 1 : 0;
    if (request && row.matchCompetition) {
      return request.remaining.every((word) => all.includes(word)) ? 1 : 0;
    }
    if (words.every((w) => heading.includes(w))) return 2;
    return words.every((w) => all.includes(w)) ? 1 : 0;
  }
  return rows
    .map((row) => ({ rank: rank(row), row }))
    .filter((r) => r.rank)
    .sort((a, b) => b.rank - a.rank)
    .map((r) => r.row);
}

export const emptyFilters = {
  club: "",
  venue: "",
  score: "",
  competition: "",
  from: "",
  until: "",
};

export function finderFilters(params: URLSearchParams) {
  const query = params.get("q")?.trim().slice(0, 90) ?? "";
  const filters = { ...emptyFilters };
  const day = searchDate(query);
  if (params.has("filters")) {
    for (const key of Object.keys(filters) as (keyof typeof filters)[]) {
      filters[key] = params.get(key)?.slice(0, 90) ?? "";
    }
  } else if (day) {
    filters.from = filters.until = day;
  } else if (/^\d{4}$/.test(query)) {
    filters.from = query + "-01-01";
    filters.until = query + "-12-31";
  } else if (/^\d{1,2}[-–:]\d{1,2}$/.test(query)) {
    filters.score = query.replace(/[-:]/, "–");
  } else {
    // Parse a final score or calendar year, keeping quoted club names intact.
    const suffix = query.match(/^(.+?)\s+(\d{1,2}[-–:]\d{1,2}|(?:189\d|(?:19|20)\d{2}))$/);
    if (suffix) {
      const term = suffix[2];
      if (/^\d{4}$/.test(term)) {
        filters.from = term + "-01-01";
        filters.until = term + "-12-31";
      } else filters.score = term.replace(/[-:]/, "–");
    }
    filters.club = (suffix?.[1] ?? query)
      .replace(/^Liverpool (?:v[s.]? )?/i, "")
      .replace(/^["“]|["”]$/g, "");
  }
  return filters;
}
