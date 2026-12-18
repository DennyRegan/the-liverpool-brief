import test from "node:test";
import assert from "node:assert/strict";
import { getLibrary } from "../lib/content/library.ts";
import { findRows } from "../lib/library-search.ts";
import { getYears } from "../lib/content/years.ts";
import { honoursFor } from "../lib/years.ts";
import { getPublicSitemap } from "../lib/content/sitemap.ts";
import { getTimeline } from "../lib/content/timeline.ts";
import { getSeasons } from "../lib/content/seasons.ts";

const now = new Date("2026-12-12T12:00:00Z");
const rows = getLibrary(now),
  years = getYears(now);
function verifyInventory(rows) {
  const listed = new Set(getPublicSitemap().map((p) => new URL(p.url).pathname));
  const links = new Set(rows.map((r) => r.href));
  assert.equal(links.size, rows.length);
  for (const r of rows) assert.ok(listed.has(r.href.split("#")[0]), r.href);
  for (const path of listed)
    if (/^\/(articles|archive|looking-back\/(seasons|biographies|match-revisited))\/[^/]+$/.test(path))
      assert.ok(links.has(path), path);
}

test("Library entries are unique, eligible destinations", (t) => {
  // The sitemap reads the system clock. Freeze it at the original Library snapshot.
  t.mock.timers.enable({ apis: ["Date"], now: now.getTime() });
  verifyInventory(rows);
  const paths = () => getPublicSitemap().map(p => new URL(p.url).pathname)
    .filter(p => p.startsWith("/looking-back/match-revisited/"));
  assert.equal(paths().length, 39);
  t.mock.timers.setTime(Date.parse("2026-12-17T12:00:00Z"));
  verifyInventory(getLibrary(new Date("2026-12-17T12:00:00Z")));
  // Both batches share a Monday visibility boundary. Keep their inventories distinct.
  const friday = getLibrary(new Date("2026-12-18T12:00:00Z"));
  t.mock.timers.setTime(Date.parse("2026-12-18T12:00:00Z"));
  verifyInventory(friday);
  const added = new Set([
    "/looking-back/match-revisited/the-man-marking-tommy-smith",
    "/looking-back/match-revisited/when-steve-heighway-kept-the-ball",
    "/looking-back/match-revisited/evertons-throw-in-faircloughs-derby",
    "/looking-back/match-revisited/seven-against-spurs-seen-from-the-kop",
    "/looking-back/match-revisited/madrid-june-2019",
    "/looking-back/match-revisited/the-hawthorns-may-2021",
    "/looking-back/match-revisited/furnell-arsenal-1964",
    "/looking-back/match-revisited/swart-amsterdam-1966",
    "/looking-back/match-revisited/leicester-boxing-day-2019",
    "/looking-back/match-revisited/the-opening-on-the-watford-right",
    "/looking-back/match-revisited/one-more-than-everton",
    "/looking-back/match-revisited/the-man-behind-ray-clemence",
    "/looking-back/match-revisited/kevin-lewis-keeps-his-august-appointment",
    "/looking-back/match-revisited/a-left-winger-for-the-derby",
    "/looking-back/match-revisited/the-touch-peter-shilton-was-waiting-for",
    "/looking-back/match-revisited/a-chance-apiece-from-terry-mcdermott",
    "/looking-back/match-revisited/two-clearances-at-anfield",
    "/looking-back/match-revisited/goodison-the-long-way-round",
    "/looking-back/match-revisited/five-more-minutes-at-carrow-road",
    "/looking-back/match-revisited/the-last-draw-liverpool-could-afford"
]);
  assert.equal(paths().filter(p => !added.has(p)).length, 50);
  assert.deepEqual(new Set(paths().filter(p => added.has(p))), added);
  assert.equal(paths().length, 70);
});

test("The current Library and production sitemap agree in both directions", () => {
  verifyInventory(getLibrary());
});

test("Every timeline bookmark resolves to a catalogue entry", () => {
  for (const m of getTimeline(now).moments) {
    const href =
      m.topic === "Season"
        ? "/looking-back/seasons/" + m.id
        : m.match || m.id.startsWith("story-")
          ? m.reading[0].href
          : "/looking-back/timeline#" + m.id;
    assert.ok(
      rows.some((r) => r.href === href),
      m.id,
    );
  }
});
test("Library search connects names, dates, opponents and season records", () => {
  assert.ok(findRows(rows, "1976–77").some((r) => r.href.endsWith("/seasons/1976-77")));
  assert.ok(findRows(rows, "saint etienne").some((r) => r.group === "Matches"));
  assert.ok(findRows(rows, "Kenny Dalglish").some((r) => r.group === "People"));
  assert.ok(findRows(rows, "jurgen klopp").some((r) => r.group === "Seasons"));
  assert.equal(findRows(rows, "absolutely-nonexistent-word-xyz").length, 0);
});
test("First-season selection includes the chosen campaign through the last completed record", () => {
  assert.equal(years[0].id, "1959-60");
  assert.equal(years.at(-1).id, "2025-26");
  assert.equal(years.length, 67);
  assert.equal(years.flatMap((y) => y.matches).length, 37);
  assert.equal(getYears(new Date("2026-02-01T12:00Z")).at(-1).id, "2024-25");
  const later = years.filter((y) => y.id >= "1987-88");
  const tally = honoursFor(later);
  assert.equal(tally.find((h) => h.label === "League titles").wins.length, 4);
  assert.equal(tally.find((h) => h.label === "European Cup / Champions League").wins.length, 2);
  assert.equal(honoursFor(years).find((h) => h.label === "League titles").wins.length, 15);
  assert.equal(
    honoursFor(years).flatMap((h) => h.wins).length,
    getSeasons().flatMap((s) => s.trophyIds).length,
  );
});

test("Match Revisited distinguishes the competition and round before ranking", () => {
  const matches = rows.filter((row) => row.group === "Matches");
  for (const [query, count] of Object.entries({
    "FA Cup final": 6,
    "FA Cup semi-final": 1,
    "FA Cup quarter-final": 1,
    "UEFA Cup final": 1,
    "European Cup final": 4,
    "Champions League final": 1,
    "League Cup final": 1,
  })) {
    const hits = findRows(matches, query);
    assert.equal(hits.length, count, query);
    assert.ok(hits.every((r) => r.matchCompetition === query));
  }
  assert.deepEqual(findRows(matches, '"FA Cup final"'), findRows(matches, "FA Cup final"));
  assert.deepEqual(findRows(matches, "FA Cup semifinal"), findRows(matches, "FA Cup semi-final"));
  assert.equal(findRows(matches, "European Cup semi-finals").length, 2);
  assert.equal(findRows(matches, "FA Cup final Everton 1950").length, 0);
});

test("Opponent, year, accents and biography searches still work", () => {
  const matches = rows.filter((row) => row.group === "Matches");
  const derby = findRows(matches, "Everton 1986");
  assert.equal(derby.length, 1);
  assert.ok(derby[0].href.endsWith("/the-first-all-merseyside-fa-cup-final"));
  assert.deepEqual(findRows(matches, "Everton FA Cup final 1986"), derby);
  assert.ok(findRows(matches, "1986").includes(derby[0]));
  const german = findRows(matches, "Monchengladbach");
  assert.equal(german.length, 2);
  assert.deepEqual(german, findRows(matches, "Mönchengladbach"));
  const people = findRows(rows.filter((r) => r.group === "People"), "Dalglish");
  assert.equal(people.length, 1);
  assert.ok(people[0].href.endsWith("/kenny-dalglish"));
});

test("The Leicester replay is a semi-final, never an FA Cup final", () => {
  const published = getLibrary(new Date("2026-12-18T12:00:00Z")).filter(r => r.group === "Matches");
  const replay = "/looking-back/match-revisited/the-touch-peter-shilton-was-waiting-for";
  assert.deepEqual(findRows(published, "FA Cup semi-final replay").map(r => r.href), [replay]);
  assert.ok(findRows(published, "FA Cup semi-final").some(r => r.href === replay));
  const finals = findRows(published, "FA Cup final");
  assert.equal(finals.length, 6);
  assert.ok(finals.every(r => r.matchCompetition === "FA Cup final"));
  assert.equal(findRows(published, "Champions League final").length, 2);
});
