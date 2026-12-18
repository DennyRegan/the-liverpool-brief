import test from "node:test";
import assert from "node:assert/strict";
import { people, trophies, places, matches } from "../lib/content/explore.ts";
import { getLiveMatchRevisited } from "../lib/content/history.ts";
import { getResultArchive } from "../lib/content/league.ts";
import { fixtures, questions } from "../lib/explore.ts";
test("Top-flight titles are separate from Second Division and shared Shields remain marked", () => {
  const cups = trophies();
  assert.equal(cups.filter((t) => t.label === "Second Division").length, 1);
  assert.equal(cups[0].wins.length, 20);
  assert.equal(cups[1].wins.length, 4);
  assert.equal(
    cups
      .find((c) => c.label.includes("Shield"))
      .wins.filter((w) => /shared/i.test(w.detail)).length,
    5,
  );
});
test("All mapped games have a single live destination and league fixtures appear once", () => {
  const games = places().flatMap((p) => p.games);
  const dates = new Set(games.map((g) => g.date));
  assert.equal(dates.size, games.length);
  for (const m of getLiveMatchRevisited()) assert.ok(dates.has(m.eventDate));
  const { rows } = matches();
  assert.equal(new Set(rows.map((r) => r.date)).size, rows.length);
  assert.ok(rows.every((r) => r.venue && r.competition));
});
test("Daily quiz has five distinct games, four distinct choices and reproducible answers", () => {
  const league = fixtures(getResultArchive().seasons);
  const a = questions(league, "2026-12-12");
  assert.deepEqual(a, questions(league, "2026-12-12"));
  assert.notDeepEqual(a, questions(league, "2026-12-13"));
  assert.equal(new Set(a.map((q) => q.date)).size, 5);
  for (const q of a) {
    assert.equal(new Set(q.choices).size, 4);
    assert.ok(q.choices.includes(q.answer));
  }
});
test("Selection uses verified names, excludes manager-only records and keeps player managers", () => {
  const { list } = people();
  assert.ok(list.every((p) => p.name));
  assert.equal(list.find((p) => p.id === "kenny-dalglish").player, true);
  assert.equal(list.find((p) => p.id === "bill-shankly").player, false);
});
test("New reports keep cup venues, shoot-outs and league reports distinct", () => {
  const {rows, reports} = matches();
  for (const [date, venue] of [["1950-03-25","N"],["1978-03-29","A"],["2006-03-21","A"],["2018-04-04","H"],["2020-02-04","H"],["2022-01-20","A"],["2022-05-14","N"],["2024-02-25","N"]]) {
    assert.equal(rows.find(row => row.date === date)?.venue, venue);
  }
  for (const piece of getLiveMatchRevisited()) {
    const row = rows.find(r => r.date === piece.eventDate);
    assert.ok(row, piece.title);
    assert.ok((reports[row.date]?.href ?? row.href).endsWith("/"+piece.slug), piece.title);
  }
});

test("Neutral replays and finals map to their host city exactly once", () => {
  for (const [date, city] of [["1965-03-24", "Rotterdam"], ["1966-05-05", "Glasgow"]]) {
    assert.deepEqual(places().filter(p => p.games.some(g => g.date === date)).map(p => p.name), [city]);
  }
});
