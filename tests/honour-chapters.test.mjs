import test from "node:test";
import assert from "node:assert/strict";
import { trophies } from "../lib/content/explore.ts";
import { honourChapters } from "../lib/content/honour-chapters.ts";
import { getLiveSeriesParts, SERIES_PATH } from "../lib/content/history.ts";

test("honours only add published chapters at exact competition and season anchors", () => {
  const rows = trophies().flatMap(c => c.wins.map(w => [c.key + "-" + w.id, w]));
  const chapters = new Map(rows.filter(([, w]) => w.chapter));
  assert.equal(rows.length, 73);
  assert.equal(chapters.size, 30);
  const live = new Map(getLiveSeriesParts().map(p => [SERIES_PATH + "/" + p.seriesSlug + "/" + p.slug, p.title]));
  for (const [id, { chapter, decision }] of chapters) {
    assert.equal(live.get(chapter.href), chapter.title, id);
    assert.notEqual(decision?.reading?.href, chapter.href, id);
  }
  assert.equal(chapters.get("european-super-cup-1977-78").chapter.href,
    SERIES_PATH + "/the-paisley-era/the-king-and-the-crown");
  assert.equal(chapters.get("charity-community-shield-1974-75").chapter.href,
    SERIES_PATH + "/the-shankly-revolution/the-man-to-replace");
  assert.ok(!chapters.has("charity-community-shield-1964-65"));
  assert.ok(!chapters.has("european-cup-champions-league-1976-77"));
});

test("no early links to Four in a Row before the London publication week", () => {
  const id = "league-cup-1983-84";
  assert.equal(honourChapters(new Date("2026-12-20T23:59:59Z"))(id), undefined);
  assert.equal(honourChapters(new Date("2026-12-21T00:00:00Z"))(id).href,
    SERIES_PATH + "/four-in-a-row/across-the-park");
});
