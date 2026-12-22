import test from "node:test";
import assert from "node:assert/strict";
import { openingSeason } from "../lib/years.ts";
import { getLibrary } from "../lib/content/library.ts";
import { findRows, readingRow } from "../lib/library-search.ts";
import {
  getLiveMatchRevisited,
  MATCH_REVISITED_PATH,
} from "../lib/content/history.ts";
import {
  getSeason,
  getSeasonNames,
  getSeasons,
} from "../lib/content/seasons.ts";
import { momentReports } from "../lib/content/season-moments.ts";
import { dateName } from "../lib/league.ts";

const now = new Date("2026-12-15T12:00:00Z");
const names = getSeasonNames();
const reports = getLiveMatchRevisited(now);

test("Only a valid explicit season takes precedence over the saved choice", () => {
  const rows = ["1976-77", "1987-88", "1999-00"].map((id) => ({ id }));
  assert.equal(openingSeason(rows, "1999-00", "1976-77"), 2);
  for (const fragment of ["", "1976", "bad", "2028-29"]) {
    assert.equal(openingSeason(rows, fragment, "1976-77"), 0);
    assert.equal(openingSeason(rows, fragment, "missing"), 1);
  }
  assert.equal(openingSeason(rows), 1);
  assert.equal(openingSeason(rows.slice(2)), 0);
});

test("Personal shelves use article headings without replacing searchable catalogue titles", () => {
  const rows = getLibrary(now);
  for (const report of reports) {
    const href = MATCH_REVISITED_PATH + "/" + report.slug;
    const row = rows.find((r) => r.href === href);
    const personal = readingRow(row);
    assert.equal(personal.href, href);
    assert.equal(personal.title, report.headline ?? report.title);
    assert.ok(personal.detail.includes(dateName(report.eventDate)));
    assert.ok(personal.detail.includes(report.opponent));
    assert.ok(personal.detail.includes(report.scoreline));
    assert.equal(row.title, report.title);
    for (const q of [row.title, personal.title])
      assert.ok(
        findRows(rows, q, true).some((r) => r.href === href),
        q,
      );
  }
  for (const row of rows.filter((r) => r.group !== "Matches"))
    assert.equal(readingRow(row), row);
});

test("Only the seven reviewed Moments lead to the published fixture reports", () => {
  const links = getSeasons().flatMap((season) => [
    ...momentReports(season, names, reports),
  ]);
  assert.deepEqual(
    Object.fromEntries(links.map(([id, r]) => [id, r.href.split("/").at(-1)])),
    {
      "first-fa-cup":
        "liverpools-first-fa-cup-and-gerry-byrnes-broken-collarbone",
      "inter-anfield": "the-night-shankly-sent-the-cup-out-first",
      "title-clinched-1973": "the-point-shankly-still-needed",
      "fa-cup-final-1974": "shanklys-last-final",
      "saint-etienne-1977": "supersubs-night-against-saint-etienne",
      "rome-1977": "four-days-from-wembley-to-rome",
      "wembley-1978": "dalglish-keeps-the-european-cup",
    },
  );
});

test("Missing, ambiguous, mismatched or unreviewed fixtures stay unlinked", () => {
  const season = getSeason("1976-77");
  const rome = reports.find((m) => m.eventDate === "1977-05-25");
  const event = season.events.find((e) => e.id === "rome-1977");
  for (const candidates of [
    [],
    [rome, rome],
    [{ ...rome, opponents: [] }],
    [{ ...rome, opponents: ["saint-etienne"] }],
    [{ ...rome, competition: "FA Cup final" }],
  ])
    assert.equal(momentReports(season, names, candidates).size, 0);
  for (const change of [
    { id: "other" },
    { competitionIds: [] },
    { date: "1977-03-16" },
  ])
    assert.equal(
      momentReports(
        { ...season, events: [{ ...event, ...change }] },
        names,
        reports,
      ).size,
      0,
    );
});

test("The 1906 Sheffield United Moment requires its cited league fixture", () => {
  const season = getSeason("1905-06");
  const event = season.events.find(e => e.id === "featured-match");
  const report = reports.find(r => r.eventDate === "1906-04-21");
  const link = (items, change = {}) =>
    momentReports({ ...season, events: [{ ...event, ...change }] }, names, items).get(event.id);
  assert.equal(link([report]).href, MATCH_REVISITED_PATH + "/parkinson-sheffield-united-anfield-1906");
  assert.equal(link([]), undefined);
  assert.equal(link([report, report]), undefined);
  for (const change of [{ opponent: "Sheffield Wednesday" }, { scoreline: "1–3" }, { competition: "FA Cup" }])
    assert.equal(link([{ ...report, ...change }]), undefined);
  for (const change of [{ sourceIds: ["games"] }, { competitionIds: [] }, { date: "1906-04-28" }])
    assert.equal(link([report], change), undefined);
});

test("The 1901 title Moment needs the cited West Bromwich fixture and one eligible report", () => {
  const season = getSeason("1900-01");
  const report = reports.find(r => r.eventDate === "1901-04-29");
  const link = (items, record = season) => momentReports(record, names, items).get("featured-match");
  assert.equal(link([report]).href, MATCH_REVISITED_PATH + "/johnny-walker-west-bromwich-1901");
  for (const items of [[], [report, report], [{ ...report, opponent: "Wolves" }], [{ ...report, scoreline: "0–1" }]])
    assert.equal(link(items), undefined);
  assert.equal(link([report], { ...season, sources: [] }), undefined);
});

test("Three additional early Moments lead to their dated reports only once eligible", () => {
  const current = getLiveMatchRevisited(new Date("2026-12-22T12:00:00Z"));
  for (const [season, date] of [["1909-10", "1909-12-04"], ["1927-28", "1928-02-25"], ["1954-55", "1954-12-11"]]) {
    const record = getSeason(season);
    const match = current.find(r => r.eventDate === date);
    const event = record.events.find(e => e.date === date);
    assert.equal(momentReports(record, names, current).get(event.id)?.href, MATCH_REVISITED_PATH + "/" + match.slug);
    assert.equal(momentReports(record, names, reports).has(event.id), false);
    assert.equal(momentReports(record, names, [match, match]).has(event.id), false);
  }
});

test("Villa and Cardiff use the correct Moment, with the Cardiff relegation report tied to the cited home defeat", () => {
  const current = getLiveMatchRevisited(new Date("2026-12-22T12:00:00Z"));
  for (const [season, date, slug] of [
    ["1898-99", "1899-04-29", "the-championship-on-a-pedestal-at-villa-park"],
    ["1953-54", "1954-04-17", "the-two-saves-alf-sherwood-made-from-billy-liddell"],
  ]) {
    const record = getSeason(season);
    const event = record.events.find(e => e.date === date);
    assert.equal(momentReports(record, names, current).get(event.id)?.href, MATCH_REVISITED_PATH + "/" + slug);
    assert.equal(momentReports(record, names, reports).has(event.id), false);
  }
  const record = getSeason("1953-54");
  const event = record.events.find(e => e.date === "1954-04-17");
  assert.equal(momentReports({ ...record, events: [{ ...event, sourceIds: [] }] }, names, current).size, 0);
});
