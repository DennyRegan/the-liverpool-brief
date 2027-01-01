import {liveGuides} from "./trophy-guides.ts";
import { getWriting } from "./writing.ts";
import { getLiveLookingBack } from "./looking-back.ts";
import {
  getLiveBiographies,
  getLiveMatchRevisited,
  getLiveSeriesParts,
} from "./history.ts";
import { seasonArchive } from "./season-archive.ts";
import { managerIds } from "./managers.ts";
import { getLondonToday } from "./homepage.ts";
import { fold, searchDate, datePhrases, quoted } from "../library-search.ts";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import type { Nodes } from "mdast";
function plain(n: Nodes): string {
  if (n.type === "break") return " ";
  return "value" in n
    ? n.value
    : "children" in n
      ? n.children.map(plain).join("")
      : "";
}
const parser = unified().use(remarkParse).use(remarkGfm);
export function research(now = new Date()) {
  const today = getLondonToday(now);
  const text = [
    ...getWriting()
      .filter((a) => a.date <= today)
      .map((a) => ({ ...a, kind: "Articles" })),
    ...getLiveBiographies(now).map((a) => ({
      ...a,
      href: "/looking-back/biographies/" + a.slug,
      kind: "Biographies",
    })),
    ...getLiveLookingBack(now).map((a) => ({
      ...a,
      href: "/looking-back/" + a.slug,
      kind: "On This Day",
    })),
    ...getLiveSeriesParts(now).map((a) => ({
      ...a,
      href: "/looking-back/series/" + a.seriesSlug + "/" + a.slug,
      kind: "Series",
    })),
    ...liveGuides(now).map(g=>({...g,kind:"Trophy Room",matchTerms:g.label})),
    ...getLiveMatchRevisited(now).map((a) => ({
      ...a,
      href: "/looking-back/match-revisited/" + a.slug,
      kind: "Matches",
      date: a.eventDate,
      matchTerms: [
        a.opponent,
        a.competition,
        a.eventDate,
        a.scoreline,
        a.headline,
      ].join(" "),
    })),
  ].map((item) => ({
    title: item.title,
    href: item.href,
    kind: item.kind,
    date: item.date,
    ...("strand" in item && typeof item.strand === "string" ? { strand: item.strand } : {}),
    matchTerms: "matchTerms" in item ? item.matchTerms : "",
    lines: parser.parse(item.body).children.map(plain).filter(Boolean),
  }));
  const { names, seasons } = seasonArchive();
  return [
    ...text,
    ...seasons.map((s) => ({
      title: "Liverpool " + s.season.replace("-", "–"),
      kind: "Seasons",
      date: "",
      href: "/looking-back/seasons/" + s.season,
      lines: [
        ...s.overview,
        ...s.events.flatMap((e) => [e.title, e.detail]),
        ...s.competitions.map((c) => c.result),
      ],
    })),
    ...managerIds().map((id) => ({
      title: names[id],
      kind: "Managers",
      date: "",
      href: "/looking-back/managers/" + id,
      lines: [] as string[],
    })),
  ];
}
export type DocumentRow = ReturnType<typeof research>[number];
let stored: { day: string; docs: DocumentRow[] } | undefined;
export function index() {
  const day = getLondonToday(new Date());
  if (stored?.day !== day) stored = { day, docs: research() };
  return stored.docs;
}
export function similar(word: string, name: string) {
  let a = fold(word),
    b = fold(name);
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) [a, b] = [b, a];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.length === b.length
    ? a.slice(i + 1) === b.slice(i + 1) ||
        (a[i] === b[i + 1] &&
          a[i + 1] === b[i] &&
          a.slice(i + 2) === b.slice(i + 2))
    : a.slice(i) === b.slice(i + 1);
}
export function results(
  docs: DocumentRow[],
  q: string,
  kind = "",
  exact = quoted(q),
) {
  const day = searchDate(q);
  const variants = day ? datePhrases(day) : [];
  const phrase = fold(q),
    words = phrase.split(" ");
  if (!phrase) return [];
  const match = (s: string) =>
    day
      ? variants.some((d) => (" " + s + " ").includes(" " + d + " "))
      : exact
        ? s.includes(phrase)
        : words.every((w) => s.includes(w));
  return docs
    .flatMap((doc) => {
      if (kind && doc.kind !== kind) return [];
      const title = fold(doc.title);
      let line = "",
        score = 0;
      for (const l of doc.lines) {
        const s = fold(l);
        if (match(s)) {
          line = l;
          score = 1;
          if (day || s.includes(phrase)) {
            score = 2;
            break;
          }
        }
      }
      const fixture =
        "matchTerms" in doc &&
        typeof doc.matchTerms === "string" &&
        match(fold(doc.matchTerms));
      const strand = "strand" in doc && typeof doc.strand === "string" && fold(doc.strand) === phrase;
      if (!strand && !score && !match(title) && !fixture) return [];
      return [
        {
          title: doc.title,
          href: doc.href,
          kind: doc.kind,
          date: doc.date,
          line,
          score:
            score + (strand ? 20 : 0) +
            (day && doc.kind === "Matches" && doc.date === day ? 20 : 0) +
            (fixture ? 2 : 0) +
            (match(title) ? 4 : 0) +
            (title.startsWith(phrase) ? 4 : 0),
        },
      ];
    })
    .sort((a, b) => b.score - a.score || b.date.localeCompare(a.date));
}
