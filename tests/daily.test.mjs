import test from "node:test";
import assert from "node:assert/strict";
import { dailyData, edition } from "../lib/content/daily.ts";
import { londonDay, streak, readProgress, result, identify, blank } from "../lib/daily.ts";
const date = new Date("2026-12-12T15:00Z");
const data = dailyData(date);
const current = edition(date, data);
test("Midnight uses London time in summer and winter", () => {
  assert.equal(londonDay(new Date("2026-07-01T23:00Z")), "2026-07-02");
  assert.equal(londonDay(new Date("2026-12-01T23:00Z")), "2026-12-01");
  assert.deepEqual(edition(new Date("2026-12-12T00:00Z"), data), current);
});
test("Each daily game is answerable, with no repeated targets or tied comparisons", () => {
  const teams = new Set();
  for (let i = 0; i < 38; i++) {
    const e = edition(new Date(+date + i * 86400000), data);
    teams.add(e.team.date);
    for (const [mode, rounds] of Object.entries(e.rounds)) {
      assert.equal(rounds.length, 5);
      assert.equal(new Set(rounds.map((r) => r.href)).size, 5);
      for (const r of rounds) {
        assert.equal(r.choices.length, mode === "higher" ? 2 : 4);
        assert.equal(new Set(r.choices).size, r.choices.length);
        assert.ok(r.choices.every(Boolean) && r.choices.includes(r.answer));
        if (mode === "higher") {
          const a = parseInt(r.label.split(" · ")[1]),
            b = parseInt(r.fact.split(" · ")[1]);
          assert.notEqual(a, b);
          assert.equal(r.answer, b > a ? "Higher ↑" : "Lower ↓");
        }
      }
      assert.equal(
        result(e, mode, { answers: rounds.map((q) => q.answer), done: true, hints: [] }).score,
        5,
      );
    }
  }
  assert.equal(teams.size, 19);
});
test("Lineups accept full names, accents and unambiguous surname guesses", () => {
  for (const t of data.teams) {
    assert.equal(t.players.length, 11);
    t.players.forEach(([, name], i) => assert.equal(identify(t, name), i));
  }
  const team = (y) => data.teams.find((t) => t.date.startsWith(y));
  assert.ok(identify(team("1986"), "Molby") >= 0);
  assert.equal(identify(team("1986"), "McMahon"), -1);
  assert.ok(identify(team("2019"), "van dijk") >= 0);
  assert.equal(identify(team("1981"), "Kennedy"), -1);
});
test("Streaks count local calendar days once and retain the best after a break", () => {
  const dates = ["2024-02-28", "2024-02-29", "2024-03-01", "2024-03-01"];
  assert.deepEqual(streak(dates, "2024-03-02"), { current: 3, best: 3 });
  assert.deepEqual(streak(dates, "2024-03-03"), { current: 0, best: 3 });
  assert.deepEqual(streak([...dates, "2024-03-03"], "2024-03-03"), { current: 1, best: 3 });
});
test("Bad local records are ignored and a partial game restores", () => {
  assert.deepEqual(readProgress("{", current, "score"), blank);
  assert.deepEqual(readProgress('{"answers":["bogus"],"done":false,"hints":[]}', current, "five"), blank);
  const progress = { answers: [current.rounds.five[0].answer], hints: [], done: false };
  assert.deepEqual(readProgress(JSON.stringify(progress), current, "five"), progress);
});
