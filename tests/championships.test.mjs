import test from "node:test";
import assert from "node:assert/strict";
import { trophies } from "../lib/content/explore.ts";
import { getResultArchive } from "../lib/content/league.ts";
import { championshipIndex } from "../lib/content/championships.ts";

test("Only the 20 top-flight winners have decisions, with separate final games", () => {
  const all = trophies().flatMap(c => c.wins);
  const wins = all.filter(w => w.decision);
  assert.equal(all.length, 73);
  assert.equal(wins.length, 20);
  for (const win of wins) {
    assert.equal(win.href, "/looking-back/seasons/" + win.id);
    if (win.id <= "1946-47") assert.equal(win.results, "/looking-back/results#season/" + win.id);
  }
  const dates = [
    "1901-04-29", "1906-04-16", "1922-04-17", "1923-04-21", "1947-06-14",
    "1964-04-18", "1966-04-30", "1973-04-28", "1976-05-04", "1977-05-14",
    "1979-05-08", "1980-05-03", "1982-05-15", "1983-04-30", "1984-05-12",
    "1986-05-03", "1988-04-23", "1990-04-28", "2020-06-25", "2025-04-27",
  ];
  const sorted = wins.reverse().map(w => w.decision);
  assert.deepEqual(sorted.map(d => d.date), dates);
  assert.deepEqual(sorted.map(d => d.remaining), [0,1,3,2,0,3,1,0,0,1,2,1,1,3,1,0,4,2,7,4]);
  assert.deepEqual(sorted.filter(d => !d.last).map(d => d.date), [dates[0], dates[7], dates[8], dates[15]]);
  assert.deepEqual(sorted.filter(d => !d.result).map(d => d.date), [dates[4], dates[18]]);
  assert.equal(sorted[4].last.date, "1947-05-31");
  assert.equal(sorted[4].elsewhere[0], "Sheffield United 2–1 Stoke City");
  assert.equal(sorted[18].elsewhere[0], "Chelsea 2–1 Manchester City");
  assert.equal(sorted[1].result, "Bolton Wanderers 3–2 Liverpool");
  assert.equal(sorted[13].result, "Tottenham Hotspur 2–0 Liverpool");
  assert.equal(sorted[14].elsewhere.length, 2);
});

test("Championship links use eligible fixture accounts and published context", () => {
  const titles = championshipIndex(getResultArchive());
  assert.equal([...titles.values()].filter(d => d.report).length, 10);
  assert.match(titles.get("1922-23").report.href, /the-fourth-draw-won-liverpool-the-league$/);
  assert.equal([...titles.values()].filter(d => d.reading).length, 11);
  assert.equal([...titles.values()].filter(d => d.lastReport).length, 2);
  assert.equal(titles.get("1946-47").report, undefined);
  assert.equal(titles.get("1905-06").report, undefined);
  assert.match(titles.get("1905-06").lastReport.href, /parkinson-sheffield-united-anfield-1906$/);
  assert.match(titles.get("1946-47").lastReport.href, /what-stubbins-asked-of-priday$/);
  assert.equal(titles.get("2019-20").report, undefined);
  assert.match(titles.get("1921-22").report.href, /the-two-results-liverpool-needed-on-easter-monday$/);
  assert.match(titles.get("2024-25").report.href, /liverpool-tottenham-2025-twentieth-title$/);
  const before = new Date("2026-12-20T23:59:59Z");
  const previous = championshipIndex(getResultArchive(before), before);
  for (const id of ["1921-22", "2024-25"]) assert.equal(previous.get(id).report, undefined);
});
