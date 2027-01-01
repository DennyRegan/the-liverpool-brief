import test from "node:test";
import assert from "node:assert/strict";
import { matches } from "../lib/content/explore.ts";
import { finderMatches } from "../lib/content/finder.ts";
import { fixtures } from "../lib/exhibition/season.ts";

const base = matches();
const { rows, reports, campaign } = finderMatches();
const schedule = fixtures("1976-77");
const inSeason = r => r.date >= campaign.from && r.date <= campaign.until;
const season = rows.filter(inSeason);
const on = day => season.find(r => r.date === day);

test("The released season has one direct match route per fixture and no copied article data", () => {
  assert.equal(season.length, 62);
  assert.equal(new Set(season.map(m => m.date)).size, 62);
  for (const g of schedule) {
    const m = on(g.iso);
    assert.equal(m.museum ?? m.href, "/looking-back/seasons/1976-77/exhibition?view=match&id=" + g.number);
    assert.equal(m.reportCompetition ?? m.museumStage ?? m.competition, g.competition);
    assert.equal(m.club, g.opponent);
    assert.equal(m.venue, g.venue);
    assert.equal(m.score.split(" ")[0], g.gf + "–" + g.ga);
    assert(!("attendance" in m || "flags" in m || "writeUp" in m));
  }
});

test("All original destinations, shared reading and every other season are preserved", () => {
  assert.deepEqual(rows.filter(r => !inSeason(r)), base.rows.filter(r => !inSeason(r)));
  assert.deepEqual(reports, base.reports);
  assert.equal(base.rows.filter(inSeason).length, 46);
  for (const row of base.rows.filter(inSeason)) {
    const { museum, ...original } = on(row.date);
    assert.ok(museum);
    assert.deepEqual(original, row);
  }
  assert.equal(rows.length, base.rows.length + 16);
  assert.equal(season.filter(r => r.museumStage).length, 16);
  assert.equal(season.filter(r => r.reportCompetition).length, 4);
  assert.equal(season.filter(r => r.competition === "First Division").length, 42);
});

test("Three Albion games in thirteen days and the January meeting remain distinct", () => {
  const meetings = season.filter(r => r.club === "West Bromwich Albion");
  assert.equal(meetings.length, 4);
  const first = meetings.filter(r => r.date >= "1976-08-25" && r.date <= "1976-09-06");
  assert.deepEqual(first.map(r => [r.date, r.competition, r.venue, r.score]), [
    ["1976-09-06", "League Cup", "A", "0–1"],
    ["1976-08-31", "League Cup", "H", "1–1"],
    ["1976-08-25", "First Division", "A", "1–0"],
  ]);
  assert.equal(first[0].museumStage, "League Cup second round replay");
  assert.equal(first[1].museumStage, "League Cup second round");
});

test("Leg, aggregate and article stay separate", () => {
  const europe = season.filter(r => r.competition === "European Cup");
  assert.equal(europe.length, 9);
  assert.match(on("1977-03-02").href, /view=match&id=40$/);
  assert.equal(on("1977-03-02").reportCompetition, undefined);
  assert.equal(on("1977-03-16").score, "3–1 (3–2 agg)");
  assert.match(on("1977-03-16").href, /supersubs-night-against-saint-etienne$/);
  assert.match(on("1977-03-16").museum, /view=match&id=44$/);
});
