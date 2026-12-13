import test from "node:test";
import assert from "node:assert/strict";
import { hubBooks, hubDecades } from "../lib/content/hub.ts";
import { timeMachineIndex } from "../lib/content/time-machine.ts";
import { leagueGames } from "../lib/content/league.ts";
import { getSeasons } from "../lib/content/seasons.ts";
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
  const records = new Set(getSeasons().map((s) => s.season));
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
