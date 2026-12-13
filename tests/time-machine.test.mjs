import assert from "node:assert/strict";
import test from "node:test";
import { timeMachine, timeMachineIndex } from "../lib/content/time-machine.ts";
import { getResultArchive } from "../lib/content/league.ts";
import { getLiveMatchRevisited } from "../lib/content/history.ts";
const now = new Date("2026-12-12T12:00Z");
const index = timeMachineIndex(now);
const get = (y) => timeMachine(y, now, index);
const pages = index.years.map(get);
test("Each league fixture belongs to its actual calendar year and its original campaign exactly once", () => {
  const games = pages.flatMap((p) => p.games);
  assert.deepEqual(
    games,
    getResultArchive(now).seasons.flatMap((s) => s.games.map((game) => ({ season: s.id, game }))),
  );
  for (const p of pages) {
    assert.ok(p.games.every((f) => f.game[0].startsWith(String(p.year))));
    assert.equal(p.record.wins + p.record.draws + p.record.losses, p.games.length);
    assert.ok(p.lead || p.games.length);
  }
  assert.equal(get(2020).games.find((f) => f.game[0] === "2020-07-26").season, "2019-20");
});
test("Calendar years retain whole-season standings and honours separately", () => {
  const y = get(1988);
  assert.deepEqual(
    y.campaigns.map((c) => c.season),
    ["1987-88", "1988-89"],
  );
  assert.equal(y.campaigns[0].position, 1);
  assert.equal(y.campaigns[1].position, 2);
  assert.equal(y.campaigns[0].scorer, "John Aldridge (29)");
  assert.ok(y.campaigns[0].managers[0].href.endsWith("kenny-dalglish"));
  assert.equal(y.lead.match, "Liverpool 5–0 Nottingham Forest");
});
test("History gaps are explicit, partial records never pass as full years", () => {
  assert.equal(get(1892).games.length, 0);
  assert.equal(get(1916), undefined);
  assert.equal(get(1942), undefined);
  assert.equal(get(2027), undefined);
  assert.deepEqual(
    pages.filter((y) => y.partial).map((y) => y.year),
    [1892, 1893, 1915, 1919, 1939, 1946, 2026],
  );
  assert.equal(get(1900).campaigns[0].season, "1899-00");
  assert.equal(get(1989).lead.topic, "Remembrance");
  assert.equal(get(1985).lead.topic, "Remembrance");
});
test("All live Match Revisited destinations are present by event year without leaking private season notes", () => {
  for (const m of getLiveMatchRevisited(now)) {
    const page = pages.find((y) => String(y.year) === m.eventDate.slice(0, 4));
    assert.ok(page.chapters.some((ch) => ch.reading.some((r) => r.href.endsWith("/" + m.slug))));
  }
  assert.ok(!JSON.stringify(pages).includes("researchNotes"));
});
