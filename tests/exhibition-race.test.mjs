import { test } from "node:test";
import assert from "node:assert/strict";
import { progression, checkedTable } from "../lib/exhibition/race.ts";
import { leagueGames } from "../lib/content/league.ts";
import { points } from "../lib/league.ts";
import games from "../content/looking-back/season-maps/1976-77/games.json" with { type: "json" };

const season = "1976-77";
const all = games.map((g) => ({
  cup: g.competition,
  opponent: g.opponent,
  iso: g.date,
  venue: g.venue,
  gf: g.lfc,
  ga: g.opp,
  position: g.lfc_league_pos,
}));
const league = leagueGames(season);

test("Every plotted point agrees with the separate league record including the missing August position", () => {
  const rows = progression(all, season);
  assert.deepEqual(
    rows.map((r) => r.game.iso),
    league.map((g) => g[0]),
  );
  assert.deepEqual(
    rows.map((r) => r.points),
    points(season, league),
  );
  assert.equal(rows.at(-1).points, 57);
  assert.equal(rows.filter((r) => r.game.position != null).length, 41);
  assert.equal(rows[2].game.position, null);
});

test("A chronological cutoff cannot pull in future results, points or positions", () => {
  const full = progression(all, season);
  for (let i = 0; i < all.length; i++) {
    const rows = progression(all.slice(0, i + 1), season);
    assert.deepEqual(
      rows,
      full.filter((r) => r.game.iso <= all[i].iso),
    );
  }
});
test("Never infer championship rivals or scenarios from a partial or unapproved table", () => {
  const date = progression(all, season).at(-1).game.iso;
  const sheet = {
    source: "https://www.rsssf.org/engpaul/FLA/1976-77.html",
    date,
    season,
    clubs: [],
    status: "approved",
  };
  assert.equal(checkedTable(undefined, season, all, league.length), undefined);
  assert.equal(
    checkedTable({ ...sheet, status: "draft" }, season, all, league.length),
    undefined,
  );
  assert.equal(
    checkedTable(
      { ...sheet, rulesSource: sheet.source },
      season,
      all,
      league.length,
    ),
    undefined,
  );
  assert.equal(
    checkedTable(sheet, season, all.slice(0, 10), league.length),
    undefined,
  );
});
