// Read-only audit. Never infer a tag or edit a publication date.
import {
  getConnectedPieces,
  connection,
  seasonOf,
} from "../lib/content/related.ts";
import { auditPieces } from "./quality.mjs";
import { getArticles } from "../lib/content/articles.ts";
import { getArchiveFeatures } from "../lib/content/archive.ts";
import { getLookingBack } from "../lib/content/looking-back.ts";
import { readFileSync } from "node:fs";
import { rivals } from "../lib/content/rivals.ts";
import { getSeasons, SeasonIdSchema } from "../lib/content/seasons.ts";
import { getPublicSitemap } from "../lib/content/sitemap.ts";
import {
  getBiographies, getMatchRevisited, getSeriesParts,
  getLiveMatchRevisited,
  getLiveBiographies,
  getLiveSeriesParts,
} from "../lib/content/history.ts";
import { getLiveLookingBack } from "../lib/content/looking-back.ts";
import {
  profileReference,
  matchReferences,
  chapterReferences,
  anniversaryReferences,
} from "../lib/content/references.ts";
import { getResultArchive } from "../lib/content/league.ts";
import {
  getSeasonMapSeasons,
  getSeasonMap,
} from "../lib/content/season-map.ts";
import cups from "../lib/content/cup-games.json" with { type: "json" };
import ties from "../lib/content/europe-ties.json" with { type: "json" };
import early from "../content/timeline/early-league.json" with { type: "json" };

const pieces = getConnectedPieces(),
  seasons = getSeasons(),
  matches = getLiveMatchRevisited();
const paths = new Set(getPublicSitemap().map((x) => new URL(x.url).pathname));
const errors = [],
  review = [],
  records = new Map(),
  seen = new Set(),
  links = new Set();
function note(key, message) {
  review.push({ key, message });
}
function entries(prefix, pieces) {
  return pieces.map(p => [prefix + (p.seriesSlug ? p.seriesSlug + "/" : "") + p.slug, p]);
}
auditPieces([
  ...entries("/articles/", getArticles()),
  ...entries("/archive/", getArchiveFeatures()),
  ...entries("/looking-back/", getLookingBack()),
  ...entries("/looking-back/biographies/", getBiographies()),
  ...entries("/looking-back/match-revisited/", getMatchRevisited()),
  ...entries("/looking-back/series/", getSeriesParts()),
], errors, note);

const fixtures = new Set();
function record(date, score, source, opponent) {
  const key = JSON.stringify([source, date, opponent]);
  if (fixtures.has(key)) errors.push([date, source, opponent, "duplicate fixture"]);
  fixtures.add(key);
  const existing = records.get(date);
  if (existing?.score !== undefined && existing.score !== score)
    errors.push([date, existing.score, score, source]);
  records.set(date, { score, source });
}
for (const s of getResultArchive().seasons)
  for (const [date, opponent, , gf, ga] of s.games) {
    if (records.has(date)) note(date, "Check multiple league opponents on same date");
    if (seasonOf(date) !== s.id) note(date, "Check recorded season " + s.id);
    record(date, gf + "-" + ga, "league", opponent);
  }
for (const g of cups) {
  if (!rivals.has(g.rivalSlug)) errors.push([g.date, "unknown rival", g.rivalSlug]);
  record(
    g.date,
    g.first === "Liverpool" ? g.score : g.score.split("-").reverse().join("-"),
    "cup", g.rivalSlug,
  );
}
for (const tie of ties) {
  if (!SeasonIdSchema.safeParse(tie.season).success ||
      !seasons.some(s => s.season === tie.season &&
        s.competitions.some(c => c.kind === "europe" && c.competitionId === tie.competitionId)))
    errors.push([tie.season, tie.competitionId, "unlinked European campaign"]);
  for (const leg of tie.legs) record(leg.date, leg.liverpoolFirst, "Europe", tie.opponent);
}
for (const id of getSeasonMapSeasons()) {
  getSeasonMap(id);
  const { default: games } = await import(
    "../content/looking-back/season-maps/" + id + "/games.json",
    { with: { type: "json" } }
  );
  for (const g of games) {
    record(g.date, g.lfc + "-" + g.opp, "season map", g.opponent);
    if (g.ht_lfc > g.lfc || g.ht_opp > g.opp)
      note(g.date, "Check half-time figures against final score and any awarded result");
  }
}
for (const s of seasons) {
  const prior = early.find((x) => x.season === s.season);
  if (prior && prior.position !== s.league.position)
    errors.push([s.season, "early league position"]);
  for (const e of s.events)
    if (e.date && seasonOf(e.date) !== s.season)
      note(s.season + "/" + e.id, "Confirm event boundary " + e.date);
  for (const source of s.sources) links.add(source.url);
}
for (const m of matches) {
  if (seen.has(m.eventDate)) errors.push([m.slug, "duplicate match report"]);
  seen.add(m.eventDate);
  const fixture = records.get(m.eventDate);
  const score = m.scoreline.match(/^\d+[–-]\d+/)?.[0].replace("–", "-");
  if (!score || (fixture && score !== fixture.score))
    errors.push([m.slug, score, fixture?.score]);
  if (!fixture) note(m.slug, "Compare score with external record");
  if (!m.opponents?.length) note(m.slug, "Opponent not indexed");
}
function references(piece, refs) {
  if (!refs.length && !piece.body.includes("https://"))
    note(piece.slug, "No linked evidence");
  for (const r of refs) {
    if (r.href.startsWith("/")) {
      if (!paths.has(r.href.split("#")[0])) errors.push([piece.slug, r.href]);
    } else if (!r.href.startsWith("https://"))
      errors.push([piece.slug, r.href]);
    else links.add(r.href);
  }
}
for (const m of matches) references(m, matchReferences(m.eventDate));
for (const b of getLiveBiographies()) references(b, profileReference(b.slug));
for (const p of getLiveSeriesParts())
  references(p, chapterReferences(p.seriesSlug, p.slug, p.season));
for (const p of getLiveLookingBack())
  references(p, anniversaryReferences(p.eventDate));
const withoutSuggestion = pieces
  .filter((p) => !pieces.some((o) => connection(p, o)))
  .map((p) => p.href);
for (const p of pieces)
  if (!paths.has(p.href)) errors.push([p.href, "absent from sitemap"]);
// Optional and separate from release validation. A blocked HEAD is inconclusive.
const external = [];
if (process.argv.includes("--external")) {
  if (process.env.QA_EXTERNAL_FILE) {
    for (const href of JSON.parse(readFileSync(process.env.QA_EXTERNAL_FILE, "utf8")))
      links.add(href);
  }
  const limit = process.argv.indexOf("--limit");
  const queue = [...links]
    .sort()
    .slice(0, limit < 0 ? links.size : Number(process.argv[limit + 1]));
  for (const href of queue) {
    try {
      const response = await fetch(href, {
        method: "HEAD",
        redirect: "manual",
        signal: AbortSignal.timeout(6500),
      });
      const status = response.status;
      external.push({
        href,
        status,
        result: response.ok
          ? "responded"
          : status === 404 || status === 410
            ? "check missing"
            : status >= 300 && status < 400
              ? "redirect"
              : "inconclusive",
      });
    } catch {
      external.push({ href, result: "inconclusive" });
    }
    if (process.env.CI && external.at(-1).result !== "responded")
      console.error("Review citation", JSON.stringify(external.at(-1)));
    await new Promise((resolve) => setTimeout(resolve, 350));
  }
}
const report = {
  external,
  publicPages: paths.size,
  seasons: seasons.length,
  matches: matches.length,
  fixtures: records.size,
  uniqueReferences: links.size,
  eligible: pieces.length,
  withoutSuggestion,
  review,
  errors,
};
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exitCode = 1;
