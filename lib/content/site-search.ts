import { sections } from "../navigation.ts";
import { getNewsletterConfig } from "../newsletter-config.ts";
import {
  findRows,
  fold,
  isDestinationAlias,
  quoted,
  searchDate,
} from "../library-search.ts";
import { gamePath } from "../league.ts";
import { directory } from "./directory.ts";
import { getLibrary, museumRows } from "./library.ts";
import { getLondonToday } from "./homepage.ts";
import { getResultArchive } from "./league.ts";
import { results, type DocumentRow } from "./research.ts";

const aliases: Record<string, string> = {
  "/looking-back/explore/atlas": "European map grounds cities",
  "/looking-back/explore/finder": "match search scores fixtures",
  "/looking-back/explore/trophies": "honours silverware",
  "/looking-back/explore/xi": "dream team eleven",
  "/looking-back/explore/quiz": "quiz trivia",
  "/library": "catalogue bookmarks",
};

let players: { day: string; list: { name: string; id: string }[] } | undefined;
function playerLinks(phrase: string) {
  const day = getLondonToday(new Date());
  if (players?.day !== day) {
    players = { day, list: directory().map(({ id, name }) => ({ id, name })) };
  }
  return players.list
    .filter(
      ({ name }) => fold(name) === phrase || fold(name).endsWith(" " + phrase),
    )
    .map(({ id, name }) => ["/players#" + id, name + " · Player directory"]);
}

export function destinations(q: string, exact = quoted(q)) {
  const phrase = fold(q);
  if (!phrase) return [];
  const tools = [
    ...sections.flatMap((s) => [[s.href, s.label], ...s.links]),
    ["/library", "Library catalogue"],
    ["/about", "About Denny Regan"],
    ["/library/research", "Full-text search"],
  ].filter(([href, label]) => {
    if (href === "/newsletter" && !getNewsletterConfig()) return false;
    const text = fold([label, href, aliases[href]].join(" "));
    return exact
      ? text.includes(phrase)
      : phrase.split(" ").every((w) => text.includes(w));
  });
  if (phrase === "how liverpool played") {
    tools.unshift(["/looking-back/features", "How Liverpool Played"]);
  }
  for (const row of findRows(museumRows(), q, exact)) {
    const link = [row.href, row.title];
    if (isDestinationAlias(row, phrase)) tools.unshift(link);
    else tools.push(link);
  }
  return [...tools, ...playerLinks(phrase)];
}

let cached: { day: string; rows: ReturnType<typeof getLibrary> } | undefined;
function catalogue(now: Date) {
  const day = getLondonToday(now);
  if (cached?.day !== day) cached = { day, rows: getLibrary(now) };
  return cached.rows;
}

// One result per permanent address. Keep a matching passage even when the
// title or the catalogue also qualified the work.
export function siteSearch(
  docs: DocumentRow[],
  q: string,
  kind = "",
  exact = quoted(q),
  now = new Date(),
) {
  const hits = results(docs, q, kind, exact);
  if (kind || !fold(q)) return hits;
  const seen = new Set(hits.map((h) => h.href));
  const day = searchDate(q);
  if (day) {
    for (const season of getResultArchive(now).seasons) {
      for (const [date, club, , gf, ga, name] of season.games) {
        if (date !== day) continue;
        hits.push({
          title: "Liverpool " + gf + "–" + ga + " " + (name || club),
          href: gamePath(season.id, date),
          date,
          kind: "League fixture",
          line: "",
          score: 19,
        });
      }
    }
  }
  for (const row of findRows(catalogue(now), q, exact)) {
    // Catalogue destinations already appear above the passages.
    if (row.destinationAliases || seen.has(row.href)) continue;
    hits.push({
      title: row.title,
      kind: row.group + " · " + row.detail,
      href: row.href,
      date: "",
      line: "",
      score: fold(row.title) === fold(q) ? 8 : 0,
    });
  }
  return hits.sort((a, b) => b.score - a.score);
}
