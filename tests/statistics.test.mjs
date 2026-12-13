import test from "node:test";
import assert from "node:assert/strict";
import { getResultArchive } from "../lib/content/league.ts";
import { getSeasons } from "../lib/content/seasons.ts";
import { fixtures, records, starts, grouped, totals, runs } from "../lib/statistics.ts";
const roster = getSeasons();
const seasons = getResultArchive().seasons.map((s) => ({
  ...s,
  managers: roster.find((c) => c.season === s.id)?.managerIds ?? [],
}));
const all = fixtures(seasons, "");
test("All splits reconcile without duplicating shared seasons", () => {
  const t = totals(all.map((f) => f.game));
  assert.equal(t.played, 4828);
  assert.equal(t.wins, 2344);
  assert.equal(t.wins + t.draws + t.losses, t.played);
  for (const venue of ["", "A", "H"]) {
    const games = fixtures(seasons, venue);
    for (const by of ["club", "decade", "manager"]) {
      const split = grouped(seasons, venue, by);
      assert.deepEqual(
        split.flatMap((r) => r.games.map((g) => g[0])).sort(),
        games.map((r) => r.game[0]),
      );
    }
  }
  assert.equal(
    grouped(seasons, "", "manager").find((s) => s.name === "brendan-rodgers / jurgen-klopp").played,
    38,
  );
});
test("Record margins keep all ties and runs cross season breaks", () => {
  const r = records(all);
  assert.equal(r.wins.length, 3);
  assert.ok(r.wins.every((f) => f.game[3] - f.game[4] === 9));
  assert.equal(r.streaks[0].spans[0].length, 44);
  assert.equal(r.streaks[1].spans[0].length, 18);
  assert.deepEqual(
    r.streaks[2].spans.map((s) => s.length),
    [8, 8],
  );
  assert.equal(runs(all, () => false).length, 0);
  assert.equal(runs(all.slice(-4), () => true)[0].length, 4);
});
test("Season starts use equal numbers of games and comparable points", () => {
  const open = starts(seasons, "", 10);
  assert.equal(open.length, seasons.length);
  assert.ok(open.every((s) => s.played === 10 && s.modern === s.wins * 3 + s.draws));
  assert.equal(starts(seasons, "A", 38).length, 0);
  assert.ok(starts(seasons, "H", 10).every((s) => s.games.every((g) => g[2] === "H")));
  assert.equal(starts(seasons, "", 10, true)[0].modern, open.at(-1).modern);
});
