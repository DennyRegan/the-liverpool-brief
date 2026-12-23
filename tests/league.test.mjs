import test from "node:test";
import assert from "node:assert/strict";
import { getResultArchive, opponentIndex, leagueGames } from "../lib/content/league.ts";
import { nearestGame, summary, points } from "../lib/league.ts";
import { getLibrary } from "../lib/content/library.ts";
import { findRows } from "../lib/library-search.ts";
import data from "../content/league/games.json" with { type: "json" };
import map from "../content/looking-back/season-maps/1976-77/games.json" with { type: "json" };
const { seasons, reports } = getResultArchive();
const all = seasons.flatMap((s) => s.games.map((game) => ({ season: s.id, game })));
test("League archive matches published seasons and excludes suspended national competitions", () => {
  assert.equal(seasons.length, 122);
  assert.deepEqual(
    Object.keys(data),
    seasons.map((s) => s.id),
  );
  assert.equal(all.length, 4828);
  assert.equal(opponentIndex().length, 81);
  assert.ok(all.every(({ game: g }, i) => !i || g[0] > all[i - 1].game[0]));
  assert.deepEqual(leagueGames("1939-40"), []);
  for (const { games } of seasons) {
    assert.equal(new Set(games.map((g) => g[1])).size * 2, games.length);
    assert.equal(new Set(games.map((g) => g[1] + g[2])).size, games.length);
  }
});
test("Scoring switches in 1981 and the common scale leaves actual results intact", () => {
  const g = leagueGames("1893-94");
  assert.equal(summary(g).best, 28);
  assert.equal(points("1893-94", g).at(-1), 50);
  assert.equal(points("1893-94", g, true).at(-1), 72);
  assert.equal(points("1980-81", leagueGames("1980-81")).at(-1), 51);
  assert.equal(points("1981-82", leagueGames("1981-82")).at(-1), 87);
  assert.equal(points("2019-20", leagueGames("2019-20")).at(-1), 99);
});
test("All 42 league games agree with the 1976–77 map", () => {
  const listed = map.filter((g) => g.competition === "League");
  assert.equal(listed.length, 42);
  for (const g of listed)
    assert.deepEqual(
      leagueGames("1976-77")
        .find((m) => m[0] === g.date)
        ?.slice(2, 5),
      [g.venue, g.lfc, g.opp],
      g.date,
    );
});
test("A date locates the nearest game and earlier fixture in a tie", () => {
  assert.equal(nearestGame(all, "1988-04-13").game[1], "Nottingham Forest");
  assert.equal(nearestGame(all, "1893-09-03").game[0], "1893-09-02");
  assert.equal(nearestGame(all.slice(0, 3), "1893-09-06").game[0], "1893-09-09");
  assert.equal(nearestGame(all, "bad"), undefined);
  assert.ok(reports["1988-04-13"].href.includes("/match-revisited/"));
});
test("The historical aliases are discoverable in the Library", () => {
  assert.equal(leagueGames("1893-94")[2][5], "Ardwick");
  assert.ok(findRows(getLibrary(), "Newton Heath").some((r) => r.href.endsWith("/Manchester%20United")));
});

test("Lancashire League and wartime readings remain outside official League results", () => {
  const archive = getResultArchive(new Date("2026-12-23T12:00:00Z"));
  for (const day of ["1892-09-03", "1915-11-06", "1916-10-14", "1917-10-06", "1919-01-01", "1919-05-31", "1939-09-02", "1940-12-25", "1942-04-18", "1943-03-13", "1943-11-13", "1944-05-13", "1945-03-24", "1945-04-28"]) {
    assert.ok(!all.some(row => row.game[0] === day), day);
    assert.equal(archive.reports[day], undefined);
    assert.ok(archive.cupReading[day].href.startsWith("/looking-back/match-revisited/"), day);
  }
});
