import { test } from "node:test";
import assert from "node:assert/strict";
import { research } from "../lib/content/research.ts";
import { siteSearch, destinations } from "../lib/content/site-search.ts";
import { searchDate, finderFilters, quoted } from "../lib/library-search.ts";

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
  assert.equal(query("Munich 1860").club, "Munich 1860");
});
