import test from "node:test";
import assert from "node:assert/strict";
import { campaignScope, campaignTitle } from "../lib/season-display.ts";
import { leagueGames } from "../lib/content/league.ts";
import { earlySeasonReferences, seasonArchive } from "../lib/content/season-archive.ts";

test("full century years are unambiguous without changing canonical IDs", () => {
  assert.equal(campaignTitle("1899-00"), "1899–1900");
  assert.equal(campaignTitle("1999-00"), "1999–2000");
  assert.equal(campaignTitle("1900-01"), "1900–01");
});

test("regional placings never imply a league chart or a manager appointment", () => {
  const section = "lancashire-section-principal-tournament";
  assert.equal(campaignScope("1916-17", section).secretary, true);
  assert.equal(campaignScope("1918-19", section).secretary, false);
  assert.match(campaignScope("1939-40","west-regional-championship").context, /abandoned/);
  assert.equal(campaignScope("1945-46","football-league-north").scoring, "FA Cup only");
  for (const [id, competition] of [["1892-93","lancashire-league"],["1916-17",section],["1939-40","west-regional-championship"],["1945-46","football-league-north"]]) {
    assert.equal(campaignScope(id,competition).conventional,false);
    assert.deepEqual(leagueGames(id),[]);
  }
  assert.equal(campaignScope("1946-47","first-division").conventional,true);
});

test("archive extensions cannot change the statistical selector", () => {
  const {published, seasons, additional} = seasonArchive();
  assert.equal(seasons.length, published.length + additional.length);
  assert.ok(published.every(s => campaignScope(s.season, s.league.competitionId).conventional));
  assert.equal(new Set(seasons.map(s=>s.season)).size,seasons.length);
  assert.ok(published.every(s => seasons.some(row => row.season === s.season)));
});

test("an identical placing cannot hide disagreement about the division", async () => {
  const { conflictsWithLeague } = await import("../lib/content/season-archive.ts");
  assert.equal(conflictsWithLeague("1893-94", "Second Division", 1), false);
  assert.equal(conflictsWithLeague("1893-94", "First Division", 1), true);
  assert.equal(conflictsWithLeague("1893-94", "Second Division", 2), true);
});

test("management headings remove only an exact duplicate introduction", async () => {
  const { managementDetail } = await import("../lib/season-display.ts");
  const note = "George Kay managed Liverpool. Second in the regional competition only.";
  assert.equal(managementDetail(note, ["George Kay"]), "Second in the regional competition only.");
  assert.equal(managementDetail(note, ["Other"]), note);
  assert.equal(managementDetail("George Kay’s side", ["George Kay"]), "George Kay’s side");
  assert.equal(managementDetail(undefined, []), undefined);
});

test("qualified scoring records keep their scope", () => {
  assert.match(campaignScope("1939-40", "west-regional-championship").scoring, /Western Division only/);
  assert.equal(campaignScope("1909-10", "first-division").scoring, "LFChistory");
});

test("Each published campaign has a unique page, a verified placing and only published relations", () => {
  const { additional, seasons, conflicts, names } = seasonArchive();
  assert.equal(additional.length, 67);
  assert.equal(seasons.length, 134);
  assert.equal(conflicts.size, 0);
  const ids = new Set(seasons.map(s => s.season));
  for (const s of additional) {
    assert.deepEqual(s.researchNotes, []);
    for (const related of s.relatedSeasons) assert.ok(ids.has(related));
  }
  assert.equal(names["john-miller"], "John Miller (1892–93)");
  assert.equal(names["john-miller-1918"], "John Miller (1918–21)");
  assert.notEqual(names["david-henderson"], names["alastair-henderson"]);
});

test("Every campaign follows its calendar neighbour and withheld arrivals stay absent", () => {
  const { seasons } = seasonArchive();
  for (const [index, season] of seasons.entries()) {
    const year = 2025 - index;
    assert.equal(season.season, year + "-" + String(year + 1).slice(-2));
  }
  for (const [id, person] of [["1907-08", "charles-hewitt"], ["1936-37", "dirk-kemp"]]) {
    const season = seasons.find(s => s.season === id);
    assert.ok(!season.transfers.in.some(t => t.personId === person));
  }
  assert.ok(seasons.find(s => s.season === "1907-08").topScorers.some(s => s.personId === "joe-hewitt"));
});

test("Early biography returns use exact IDs, unique seasons and regional context", () => {
  assert.deepEqual(earlySeasonReferences("sam-hardy").map(r => r.season), ["1905-06", "1911-12", "1912-13"]);
  assert.deepEqual(earlySeasonReferences("hardy"), []);
  const rows = earlySeasonReferences("billy-liddell");
  assert.equal(rows.length, new Set(rows.map(r => r.season)).size);
  assert.ok(rows.every(r => r.season < "1959-60"));
  assert.equal(rows.find(r => r.season === "1940-41").label, "Regional football");
});
