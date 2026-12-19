import test from "node:test";
import assert from "node:assert/strict";
import {
  centres,
  centreFor,
  centrePath,
  centreWriting,
  currentCentre,
  details,
  pairing,
  parseFixtures,
  visibleWriting,
  previewExclusions,
} from "../lib/content/fixtures.ts";
import { centreHistory, leagueRecord } from "../lib/content/centre-history.ts";
import { getArticles } from "../lib/content/articles.ts";
import { ArticleSchema } from "../lib/content/types.ts";
import { articleMetadata } from "../lib/social-metadata.ts";
import { getLiveMatchRevisited } from "../lib/content/history.ts";
const spurs = centres.find((f) => f.date === "2026-12-19");
const now = new Date("2026-12-19T12:00:00Z");
test("London day selection, postponements and undated neutral games retain identity", () => {
  const first = { ...spurs, date: "2027-05-02", kickoff: undefined };
  const next = { ...first, id: "next", date: "2027-05-03" };
  assert.equal(
    currentCentre([next, first], new Date("2027-05-02T22:59Z")),
    first,
  );
  assert.equal(
    currentCentre([first, next], new Date("2027-05-02T23:00Z")),
    next,
  );
  const neutral = {
    ...first,
    venue: "Neutral",
    ground: undefined,
    date: undefined,
    postponed: true,
  };
  assert.equal(centrePath(neutral), centrePath(spurs));
  assert.equal(currentCentre([neutral]), undefined);
  assert.match(details(neutral), /Neutral venue · Postponed/);
  assert.match(details(spurs), /Anfield · 19 December 2026 · 17:30 GMT/);
  assert.match(
    pairing({ ...first, venue: "Away" }),
    /^Tottenham Hotspur v Liverpool/,
  );
  assert.throws(() => parseFixtures([first, neutral]));
  assert.throws(() => parseFixtures([{ ...spurs, score: "0-0" }]));
  assert.throws(() => parseFixtures([{ ...spurs, date: "2026-12-18" }]));
});
test("no crossovers or report leaks, held and future articles hidden, preview retained", () => {
  const preview = ArticleSchema.parse({
    slug: "p",
    title: "Test",
    body: "Test",
    excerpt: "Test",
    fixtureId: spurs.id,
    date: spurs.date,
    matchType: "Preview",
    category: "Matchday",
    aiAssisted: true,
  });
  const report = { ...preview, slug: "r", matchType: "Report" };
  const cup = {
    ...report,
    slug: "cup",
    fixtureId: centres.find(
      (f) => f.opponent === spurs.opponent && f.id !== spurs.id,
    ).id,
  };
  assert.equal(visibleWriting(preview, spurs.date, now), true);
  for (const a of [
    report,
    { ...preview, held: true },
    { ...preview, date: "2026-12-20" },
  ])
    assert.equal(visibleWriting(a, spurs.date, now), false);
  assert.deepEqual(centreWriting(spurs, [preview, cup, report]), [
    report,
    preview,
  ]);
  assert.deepEqual(centreWriting(spurs, []), []);
  assert.deepEqual([...previewExclusions(preview, [report, preview, cup])], ["/articles/r"]);
  assert.equal(previewExclusions(report, [preview]).size, 0);
  assert.equal(
    articleMetadata(preview, "").authors[0].name,
    "The Liverpool Brief",
  );
  assert.throws(() =>
    visibleWriting({ ...preview, fixtureId: "missing" }, spurs.date, now),
  );
  assert.throws(() => ArticleSchema.parse({ ...preview, category: "Opinion" }));
  const existing = getArticles(process.cwd(), now).filter((a) => a.fixture);
  assert.equal(
    existing.filter((a) => centreFor(a)?.date === "2026-11-01").length,
    2,
  );
});
test("league excludes same day and later results, no neutral or unknown venue inference", () => {
  const games = ["2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"].map(
    (day, i) => [day, spurs.opponent, i ? "H" : "A", 0, 0, ""],
  );
  const record = leagueRecord(spurs, games, "2027-01-01");
  assert.equal(record.all.played, 2);
  assert.equal(record.venue.played, 1);
  assert.equal(
    leagueRecord({ ...spurs, venue: "Neutral" }, games, "2027-01-01").venue,
    undefined,
  );
  assert.equal(
    leagueRecord({ ...spurs, date: undefined }, games, "2027-01-01"),
    undefined,
  );
});
test("1978 paired once and every published Spurs retrospective included", () => {
  const { reading } = centreHistory(spurs, now);
  assert.equal(reading[0][0], "1978-09-02");
  assert.equal(reading[0][1][0].href, "/archive/liverpool-7-tottenham-0");
  assert.equal(reading[0][1].length, 2);
  const urls = reading.flatMap(([, items]) => items.map((a) => a.href));
  assert.equal(new Set(urls).size, urls.length);
  for (const m of getLiveMatchRevisited(now).filter(
    (m) => m.opponent === spurs.opponent,
  ))
    assert.ok(urls.some((url) => url.endsWith("/" + m.slug)));
});
