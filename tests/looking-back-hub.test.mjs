import test from "node:test";
import assert from "node:assert/strict";
import { hubBooks, hubDecades } from "../lib/content/hub.ts";
import { timeMachineIndex } from "../lib/content/time-machine.ts";
import { leagueGames } from "../lib/content/league.ts";
import { getSeasonRecords } from "../lib/content/seasons.ts";
import { getLiveSeriesParts } from "../lib/content/history.ts";
const now = new Date("2026-12-13T12:00Z");
test("The hub only features published chapters, using the original opening and order", () => {
  const books = hubBooks(now);
  const parts = getLiveSeriesParts(now);
  for (const book of books) {
    const chapters = parts.filter((p) =>
      book.guide.href.endsWith("/" + p.seriesSlug),
    );
    assert.equal(book.opening, chapters[0].excerpt);
    assert.deepEqual(
      book.guide.chapters.map((c) => c.number),
      chapters.map((p) => p.partNumber),
    );
  }
  assert(books.some((b) => b.guide.title === "The Paisley Era"));
  assert(
    !hubBooks(new Date("2026-12-01T12:00Z")).some(
      (b) => b.guide.title === "The Paisley Era",
    ),
  );
});
test("Every decade preserves gaps, league divisions, finishes and real destinations", () => {
  const { years, league, moments } = timeMachineIndex(now);
  const records = new Set(getSeasonRecords().map((s) => s.season));
  const decades = hubDecades(now);
  assert.deepEqual(
    decades.flatMap((d) => d.years),
    years,
  );
  assert.deepEqual(
    decades.flatMap((d) => d.seasons.map((s) => s.id)),
    league.map((s) => s.season),
  );
  for (const d of decades) {
    if (d.story)
      assert(
        moments.some(
          (m) =>
            d.story.href.endsWith("#" + m.id) &&
            m.year >= d.start &&
            m.year < d.start + 10,
        ),
      );
    for (const s of d.seasons) {
      const c = league.find((c) => c.season === s.id);
      assert.equal(s.division, c.division);
      assert.equal(s.position, c.position);
      assert.equal(s.year - (s.year % 10), d.start);
      if (s.href.startsWith("/looking-back/seasons/"))
        assert(records.has(s.id));
      else if (s.href.startsWith("/looking-back/results#season/"))
        assert(leagueGames(s.id).length);
      else assert.equal(s.href, "/looking-back/time-machine/1892");
    }
  }
});


test("Every archived campaign is reachable without giving regional seasons a League placing", () => {
  const decades = hubDecades(now);
  const ids = decades.flatMap(d => d.histories);
  const bars = decades.flatMap(d => d.seasons);
  assert.deepEqual(ids.sort(), getSeasonRecords().map(s => s.season).sort());
  assert.equal(ids.length, 134);
  assert.equal(bars.length, 123);
  for (const bar of bars) assert.equal(bar.href, "/looking-back/seasons/" + bar.id);
  const gaps = ids.filter(id => !bars.some(bar => bar.id === id));
  assert.equal(gaps.length, 11);
  assert.ok(gaps.every(id => (id >= "1915-16" && id <= "1918-19") ||
    (id >= "1939-40" && id <= "1945-46")));
});
