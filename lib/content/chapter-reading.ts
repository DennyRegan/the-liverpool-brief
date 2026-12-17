import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import type { Root, RootContent } from "mdast";
import { BIOGRAPHIES_PATH, biographyNames } from "./history.ts";
import { chapterSeasons } from "./series-subject.ts";
import { seasonLinks } from "./seasons.ts";
import type { SeriesPart } from "./types.ts";

const parser = unified().use(remarkParse).use(remarkGfm);

// Keep the author's own reading links in place. Reserve them before adding
// navigation and recommendations, including when they appear in a source list.
export function chapterReading(part: SeriesPart, now = new Date()) {
  const linked = new Set<string>();
  function visit(node: Root | RootContent) {
    if (node.type === "link" && node.url.startsWith("/")) linked.add(node.url);
    if ("children" in node) node.children.forEach(visit);
  }
  visit(parser.parse(part.body));
  const names = biographyNames(now);
  const profiles = [...new Set(part.players)].flatMap(id => {
    const label = names.get(id);
    const href = BIOGRAPHIES_PATH + "/" + id;
    return label && !linked.has(href) ? [{ href, label }] : [];
  });
  const seasons = chapterSeasons(part.seriesSlug, part.slug, part.season)
    .flatMap(seasonLinks)
    .filter(link => !linked.has(link.href));
  return { profiles, seasons, exclude: [...linked, ...profiles.map(p => p.href)] };
}
