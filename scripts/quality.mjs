import { SeasonIdSchema } from "../lib/content/seasons.ts";

// Duplicate text can be a deliberate republication. A repeated destination cannot.
export function auditPieces(entries, errors, note) {
  const paths = new Set(), bodies = new Map();
  for (const [path, piece] of entries) {
    if (paths.has(path)) errors.push([path, "duplicate destination"]);
    paths.add(path);
    for (const field of ["title", "body", "historicalPeriod", "excerpt"]) {
      if (piece[field] !== undefined && !piece[field].trim())
        errors.push([path, "empty " + field]);
    }
    if (piece.season !== undefined && !SeasonIdSchema.safeParse(piece.season).success)
      errors.push([path, "invalid season", piece.season]);
    for (const field of ["players", "opponents"]) {
      const ids = piece[field] ?? [];
      if (new Set(ids).size !== ids.length) errors.push([path, "repeated " + field]);
    }
    const text = piece.body.replace(/\s+/g, " ").trim();
    if (bodies.has(text)) note(path, "Same text as " + bodies.get(text));
    bodies.set(text, path);
    if (piece.category === "Matchday" && (!piece.fixture || !piece.matchType))
      note(path, "Check Matchday grouping");
    if (piece.category && !piece.excerpt) note(path, "Check optional excerpt");
  }
}

export function checkSitemap(locations, expected, errors) {
  const missing = new Set(expected);
  for (const url of locations)
    if (!missing.delete(url)) errors.push([url, "unexpected or repeated sitemap URL"]);
  for (const url of missing) errors.push([url, "missing from sitemap"]);
}

// Only server-rendered links count here. Interactive tools need a separate review.
export function unreachable(pages, edges) {
  const reached = new Set(["/"]);
  for (const path of reached)
    for (const target of edges.get(path) ?? [])
      if (pages.has(target)) reached.add(target);
  return [...pages].filter(path => !reached.has(path)).sort();
}
