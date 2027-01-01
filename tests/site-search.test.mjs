import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { featuredMuseum } from "../lib/exhibition/published.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { research } from "../lib/content/research.ts";
import { siteSearch, destinations } from "../lib/content/site-search.ts";
import { getLibrary, museumRows } from "../lib/content/library.ts";
import {
  findRows,
  searchDate,
  finderFilters,
  quoted,
} from "../lib/library-search.ts";

const now = new Date("2026-12-13T12:00:00Z");
const docs = research(now);
const search = (q, kind = "") => siteSearch(docs, q, kind, quoted(q), now);

test("One search reaches passages, catalogue-only records and tools", () => {
  assert.ok(search("Melwood").some((h) => h.line.includes("Melwood")));
  assert.equal(search("Spion Kop")[0].href, "/looking-back/timeline#kop");
  assert.equal(
    destinations("Liverpool atlas")[0][0],
    "/looking-back/explore/atlas",
  );
  assert.equal(
    destinations("European map")[0][0],
    "/looking-back/explore/atlas",
  );
  assert.equal(search("Spion Kop", "Matches").length, 0);
  assert.ok(
    destinations("Steven Gerrard").some(
      ([href]) => href === "/players#steven-gerrard",
    ),
  );
  const hits = search("Kenny Dalglish");
  assert.equal(new Set(hits.map((h) => h.href)).size, hits.length);
});

test("Event dates outrank mentions, exclude incidental numbers and keep passage jumps", () => {
  const hits = search("25 May 2005");
  assert.deepEqual(hits, search("2005-05-25"));
  assert.equal(hits[0].date, "2005-05-25");
  assert.match(hits[0].href, /match-revisited\/istanbul/);
  assert.ok(hits.some((h) => h.line.includes("25 May 2005")));
  assert.ok(!hits.some((h) => h.href.includes("crouch")));
  assert.match(search("15 May 2005")[0].href, /#season\/2004-05\/2005-05-15$/);
  assert.equal(searchDate("31 Feb 2005"), "");
  assert.equal(searchDate("1976–77"), "");
  assert.equal(searchDate("25th May 2005"), "2005-05-25");
});

test("Phrase matching and collection filters retain their scope", () => {
  const doc = {
    ...docs[0],
    title: "North and south",
    lines: ["North of the south"],
  };
  assert.equal(siteSearch([doc], "north south", doc.kind).length, 1);
  assert.equal(siteSearch([doc], "“north south”", doc.kind).length, 0);
  assert.equal(siteSearch([doc], '"north south"', doc.kind).length, 0);
  assert.ok(
    search("Melwood", "Biographies").every((h) => h.kind === "Biographies"),
  );
});

test("Finder can receive a date, year, score, opponent or previously refined filters", () => {
  const from = (q) => finderFilters(new URLSearchParams({ q }));
  assert.equal(from("25 May 2005").from, "2005-05-25");
  assert.equal(from("2005-05-25").until, "2005-05-25");
  assert.equal(from("1984").until, "1984-12-31");
  assert.equal(from("3-2").score, "3–2");
  assert.equal(from("Liverpool v Everton").club, "Everton");
  assert.equal(from('"AC Milan"').club, "AC Milan");
  assert.equal(
    finderFilters(
      new URLSearchParams("q=1984&filters=1&venue=A&from=1984-01-23"),
    ).from,
    "1984-01-23",
  );
});

test("Finder splits combined supporter queries without losing the club", () => {
  const query = (q) => finderFilters(new URLSearchParams({ q }));
  assert.equal(query("Everton 3-0").score, "3–0");
  assert.equal(query("Everton 3-0").club, "Everton");
  assert.equal(
    query("Liverpool v Manchester United 1986").club,
    "Manchester United",
  );
  assert.equal(query("Everton 1986").until, "1986-12-31");
  assert.equal(query("Newton Heath 1894").club, "Newton Heath");
  assert.equal(query("Newton Heath 1894").from, "1894-01-01");
  assert.equal(query("Munich 1860").club, "Munich 1860");
});

test("The released museum leads Library and destination searches once", () => {
  const rows = getLibrary(now);
  const href = "/looking-back/seasons/1976-77/exhibition";

  for (const q of [
    "Museum",
    "Liverpool Museum",
    "The Liverpool Brief Museum",
    "1976–77 Museum",
    "1976-77",
    "1977 European Cup",
    "“Liverpool Museum”",
  ]) {
    assert.equal(findRows(rows, q)[0].href, href, q);
    assert.equal(destinations(q)[0][0], href, q);
    const links = [
      ...destinations(q).map(([url]) => url),
      ...search(q).map((h) => h.href),
    ];
    assert.equal(links.filter((url) => url === href).length, 1, q);
  }
  assert.ok(
    destinations("Museum").some(([url]) => url === "/looking-back/transfers"),
  );
  assert.equal(
    destinations("Transfer museum")[0][0],
    "/looking-back/transfers",
  );
  assert.deepEqual(destinations(""), []);
  assert.deepEqual(destinations("museum-xyz-no-match"), []);
});

test("A partial or withdrawn release has no entrance or search record", (t) => {
  const root = mkdtempSync(join(tmpdir(), "museum-visibility-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const folder = "content/exhibitions/1976-77/";
  const games = "content/looking-back/season-maps/1976-77/games.json";
  const copy = (file) => cpSync(file, join(root, file));
  const hidden = () => {
    assert.equal(featuredMuseum(root), undefined);
    assert.deepEqual(museumRows(root), []);
  };
  hidden();
  copy(folder + "release.json");
  hidden();
  copy(folder + "approved.json");
  hidden();
  copy(games);
  assert.equal(museumRows(root).length, 1);
  rmSync(join(root, folder, "release.json"));
  hidden();
});

test("The exact study strand leads to its published features without changing other collections", () => {
  const date = new Date("2026-12-27T00:00:00Z");
  const rows = research(date);
  const expected = ["/archive/terry-mcdermotts-second-chances", "/archive/two-teams-at-anfield", "/archive/who-ran-past-john-barnes"];
  for (const q of ["how LIVERPOOL played", '"How Liverpool Played"']) {
    const hits = siteSearch(rows, q, "", quoted(q), date);
    assert.deepEqual(hits.slice(0, 3).map(h => h.href).sort(), expected);
    assert.equal(destinations(q)[0][0], "/looking-back/features");
    assert.ok(siteSearch(rows, q, "Matches", quoted(q), date).every(h => h.kind === "Matches"));
  }
  const report = siteSearch(rows, "Anfield", "", false, date)
    .find(h => h.href === "/articles/2026-12-16-afc-bournemouth-report");
  assert.match(report.line, /Bournemouth 16 December/);
});
