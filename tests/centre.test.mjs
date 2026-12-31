import test from "node:test";
import assert from "node:assert/strict";
import {
  centres,
  centreFor,
  centrePath,
  centreWriting,
  currentCentre,
  homeFixtures,
  details,
  latestReport,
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

test("same-day reports resolve by fixture and today lasts until London midnight", () => {
  const published = getArticles(process.cwd(), now);
  assert.equal(latestReport(published).slug, "2026-12-16-afc-bournemouth-report");
  assert.equal(latestReport([]), undefined);
  assert.equal(currentCentre(centres, new Date("2026-12-19T23:59:59Z")), spurs);
  const hull = currentCentre(centres, new Date("2026-12-20T00:00Z"));
  assert.equal(hull.id, "2026-27-hull-city-away-premier-league");
  assert.match(details(hull), /MKM Stadium · 26 December 2026 · 17:30 GMT/);
  assert.deepEqual(centreWriting(hull, published), []);
  assert.equal(currentCentre(centres, new Date("2027-04-10T22:59Z")).opponent, "Newcastle United");
  assert.equal(currentCentre(centres, new Date("2027-04-10T23:00Z")).opponent, "Nottingham Forest");
});

test("cup windows stay separate from the league game and never imply a kick-off", () => {
  // Recreate the pre-confirmation schedule including Arsenal on the Saturday.
  const windows = centres.map(f => f.date === "2027-02-07"
    ? {...f, date: "2027-02-06", kickoff: "2027-02-06T15:00:00Z"}
    : f.competition === "League Cup" && f.opponent === "Crystal Palace"
    ? {...f, date: undefined, kickoff: undefined, weekCommencing: f.venue === "Home" ? "2027-01-11" : "2027-02-01"}
    : f);
  const at = iso => currentCentre(windows, new Date(iso));
  const first = at("2027-01-10"), second = at("2027-01-31");
  assert.equal(first.opponent, "Crystal Palace");
  assert.equal(second.opponent, first.opponent);
  assert.notEqual(first.id, second.id);
  assert.equal(first.date, undefined);
  assert.equal(second.kickoff, undefined);
  assert.match(details(first), /first leg.*Week commencing 11 January 2027.*TBC/);
  assert.match(details(second), /second leg.*Week commencing 1 February 2027.*TBC/);
  assert.equal(at("2027-01-16").competition, "Premier League");
  assert.equal(at("2027-01-17").opponent, "Inter Milan");
  assert.equal(at("2027-02-06").opponent, "Arsenal");
  assert.throws(() => parseFixtures([{ ...first, date: "2027-01-12" }]));
  assert.throws(() => parseFixtures([{ ...first, weekCommencing: "2027-01-12" }]));
  const [fixed] = parseFixtures([{ ...first, weekCommencing: undefined, date: "2027-01-12" }]);
  assert.equal(centrePath(fixed), centrePath(first));
  assert.match(details(fixed), /Kick-off TBC/);
});

test("both Hull fixtures show the 1999 cup account outside the 16 league meetings", () => {
  const hull = centres.filter(f => f.opponent === "Hull City");
  assert.equal(hull.length, 2);
  for (const f of hull) {
    const {record, reading} = centreHistory(f, now);
    assert.equal(record.all.played, 16);
    assert.equal(record.venue.played, 8);
    assert.equal(record.last, "2017-02-04");
    const [,items] = reading.find(([day]) => day === "1999-09-14");
    assert.deepEqual(items.map(a => a.href), ["/looking-back/match-revisited/erik-meijer-danny-murphy-hull-1999"]);
  }
});

test("current result, next game and confirmed winter dates keep their identities", () => {
  const at = iso => homeFixtures(centres, new Date(iso));
  const { upcoming, result } = at("2026-12-31");
  assert.equal(result.id, "2026-27-aston-villa-away-premier-league");
  assert.equal(result.finalScore, "2–5");
  assert.equal(at("2026-12-30T19:00Z").upcoming.finalScore, undefined);
  assert.equal(at("2026-12-30T19:00Z").result.opponent, "Hull City");
  assert.equal(pairing(upcoming), "Liverpool v Coventry City");
  assert.equal(upcoming.kickoff, "2027-01-02T15:00:00Z");
  assert.throws(() => parseFixtures([{...upcoming, finalScore:"2–5"}]));
  assert.equal(at("2027-01-03").result, undefined);
  assert.equal(at("2027-01-03").upcoming.opponent, "Sunderland");
  for (const [day,time] of [["01-13","20:00"],["02-03","20:00"],["02-07","16:30"],
    ["02-10","19:30"],["02-21","14:00"],["02-27","17:30"]]) {
    const date = "2027-" + day;
    assert.equal(at(date).upcoming.kickoff, date + "T" + time + ":00Z");
  }
});
