import test from "node:test";
import assert from "node:assert/strict";
import { chapterProgress, finishedKey } from "../lib/series-progress.ts";
import { positionPrefix } from "../lib/reading-progress.ts";
import { seriesGuide } from "../lib/content/series-guide.ts";
import { getVisibleSeries } from "../lib/content/history.ts";

const guides = getVisibleSeries(new Date("2026-12-13T19:00:00Z"), {
  VERCEL_ENV: "production",
}).map(seriesGuide);
test("Both series use published parts in order and omit scheduled material", () => {
  for (const guide of guides) {
    assert.equal(guide.chapters.length, guide.total);
    guide.chapters.forEach((c, i) => {
      assert.equal(c.number, i + 1);
      assert(c.minutes > 0);
    });
  }
  assert.equal(
    guides.find((g) => g.href.endsWith("/the-paisley-era")).chapters.length,
    12,
  );
  const preview = getVisibleSeries(new Date("2026-12-01T12:00:00Z"), {
    VERCEL_ENV: "preview",
  });
  assert.equal(
    seriesGuide(preview.find((g) => g.slug === "the-paisley-era")).chapters
      .length,
    0,
  );
});
test("The latest unfinished chapter wins, then the first gap, then completion", () => {
  const chapters = guides[0].chapters
    .slice(0, 3)
    .map((c) => ({ ...c, minutes: 10 }));
  const data = new Map();
  const progress = () => chapterProgress(chapters, (k) => data.get(k) ?? "");
  assert.equal(progress().minutes, 30);
  for (const [i, c] of chapters.entries())
    data.set(positionPrefix + c.href, JSON.stringify({ pct: 50, time: i + 1 }));
  assert.equal(progress().target.number, 3);
  assert.equal(progress().minutes, 15);
  data.set(finishedKey(chapters[2].href), "1");
  assert.equal(progress().target.number, 2);
  data.delete(positionPrefix + chapters[0].href);
  data.set(finishedKey(chapters[1].href), "1");
  assert.equal(progress().target.number, 1);
  assert.equal(progress().minutes, 10);
  data.set(finishedKey(chapters[0].href), "1");
  assert.equal(progress().target, undefined);
  assert.equal(progress().count, 3);
});
