import test from "node:test";
import assert from "node:assert/strict";
import { getTimeline } from "../lib/content/timeline.ts";
import { getLiveMatchRevisited } from "../lib/content/history.ts";
import { getPublicSitemap } from "../lib/content/sitemap.ts";
import { chapters, chapterIndex, onRoute, nearest, searchTimeline, routes } from "../lib/timeline-view.ts";

const now = new Date("2026-12-12T10:00:00Z");
const { moments, league } = getTimeline(now);
const lane = (route) => moments.filter((m) => onRoute(m, route, league));
test("Foundation, chapter boundaries and year control", () => {
  assert.deepEqual(
    moments.slice(0, 2).map((m) => m.date),
    ["15 March 1892", "3 June 1892"],
  );
  assert.equal(moments[0].season, undefined);
  assert.equal(new Set(moments.map(chapterIndex)).size, chapters.length);
  assert.ok(
    moments.every(
      (m, i) => !i || (m.year >= moments[i - 1].year && chapterIndex(m) >= chapterIndex(moments[i - 1])),
    ),
  );
  for (const route of routes) {
    const items = lane(route);
    assert.ok(items.length);
    assert.equal(nearest(items, items.at(-1).year), items.at(-1));
  }
});
test("League record covers completed seasons and both wartime gaps", () => {
  assert.equal(league.length, 123);
  for (let y = 1892; y <= 2025; y++) {
    assert.equal(
      league.some((r) => r.season.startsWith(String(y))),
      !((y >= 1915 && y < 1919) || (y >= 1939 && y < 1946)),
    );
  }
  assert.equal(lane("League titles").length, 20);
  assert.equal(lane("League titles").at(-1).id, "2024-25");
  assert.equal(new Set(lane("League titles").map((m) => m.season)).size, 20);
});
test("Every moment has a source and only published internal destinations", () => {
  const urls = new Set(getPublicSitemap().map((s) => new URL(s.url).pathname));
  for (const m of moments) {
    assert.ok(m.text && m.sources.length, m.id);
    for (const { href } of [...m.sources, ...m.reading]) {
      if (href.startsWith("/")) assert.ok(urls.has(href.split("#")[0]), href);
      else assert.equal(new URL(href).protocol, "https:");
    }
  }
  for (const s of league.filter((s) => s.href))
    assert.ok(moments.some((m) => m.id === s.season) && urls.has(s.href));
});
test("Reports appear once in the match trail and retain the original links", () => {
  const reports = lane("Match Revisited");
  assert.equal(reports.length, getLiveMatchRevisited(now).length);
  for (const m of getLiveMatchRevisited(now)) {
    const linked = reports.filter((r) =>
      r.reading.some((l) => l.href === "/looking-back/match-revisited/" + m.slug),
    );
    assert.equal(linked.length, 1, m.slug);
    assert.ok(linked[0].match.includes(m.scoreline));
  }
});
test("Search supports diacritics, seasons and separate themes", () => {
  assert.ok(searchTimeline(moments, league, "jurgen klopp").length);
  assert.ok(searchTimeline(moments, league, "1976–77").some((m) => m.id === "1976-77"));
  assert.ok(lane("Women").some((m) => m.id === "newton"));
  assert.ok(lane("Remembrance").every((m) => !m.match && !m.season));
});
test("Dated additions respect the London day", () => {
  assert.ok(!getTimeline(new Date("2026-12-08T23:59Z")).moments.some((m) => m.id === "porto"));
  assert.ok(moments.some((m) => m.id === "porto"));
});
test("The 2024 League Cup final belongs with Klopp’s farewell and existing milestones keep their reports", () => {
  const report = slug => moments.filter(m => m.reading.some(r => r.href.endsWith("/"+slug)) && m.match);
  assert.equal(chapterIndex(report("the-other-left-back-and-the-second-header")[0]), chapterIndex(moments.find(m => m.id === "farewell")));
  assert.deepEqual(report("what-stubbins-asked-of-priday").map(m=>m.id),["wolves"]);
  assert.deepEqual(report("the-point-shankly-still-needed").map(m=>m.id),["1972-73-title-clinched-1973"]);
});
