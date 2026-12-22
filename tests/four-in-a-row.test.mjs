import test from "node:test";
import assert from "node:assert/strict";
import { leagueCupFeature, leagueCupSeries } from "../lib/content/league-cup-series.ts";
import { getVisibleSeriesBySlug, getVisibleSeriesPart } from "../lib/content/history.ts";
import { chapterReading } from "../lib/content/chapter-reading.ts";
import { liveGuides } from "../lib/content/trophy-guides.ts";
import { getLibrary } from "../lib/content/library.ts";
import { research } from "../lib/content/research.ts";

test("Four in a Row opens with the publication week, in campaign order alongside existing guides", () => {
  const now = new Date("2026-12-21T00:00:00Z");
  assert.equal(leagueCupFeature(new Date(now - 1)), undefined);
  const feature = leagueCupFeature(now);
  assert.equal(feature.total, 4);
  const { parts } = getVisibleSeriesBySlug(leagueCupSeries, now);
  const guides = liveGuides(now).filter(g => g.shelf === "league-cup");
  assert.ok(guides.some(g => g.slug === "eight-hours-at-wembley"));
  const rows = getLibrary(now), docs = research(now);
  assert.deepEqual(parts.map(p => p.season), ["1980-81","1981-82","1982-83","1983-84"]);
  for (const [i, part] of parts.entries()) {
    const { previous, next } = getVisibleSeriesPart(leagueCupSeries, part.slug, now);
    assert.equal(previous?.slug, parts[i-1]?.slug);
    assert.equal(next?.slug, parts[i+1]?.slug);
    assert.equal(part.partNumber, i+1);
    assert.ok(guides.some(g => g.season === part.season));
    assert.ok(chapterReading(part, now).seasons.some(l => l.href === "/looking-back/seasons/"+part.season));
    for (const list of [rows, docs])
      assert.equal(list.filter(r => r.href === feature.href+"/"+part.slug).length, 1);
  }
});
