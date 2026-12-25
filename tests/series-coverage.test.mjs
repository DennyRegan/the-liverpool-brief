import test from "node:test";
import assert from "node:assert/strict";
import { getVisibleSeries } from "../lib/content/history.ts";
import { coverage, seriesGuide } from "../lib/content/series-guide.ts";

test("Coverage metadata orders the original guides without replacing chapter URLs", () => {
  const books = getVisibleSeries().filter(b => Object.hasOwn(coverage, b.slug));
  assert.equal(books.length,19);
  books.sort((a,b) => coverage[a.slug].start - coverage[b.slug].start);
  assert.equal(books[0].slug,"how-liverpool-came-to-anfield");
  assert.deepEqual(books.filter(b=>b.slug.startsWith("benitez")).map(b=>b.slug),
    ["benitezs-first-season-the-road-to-istanbul","benitez-after-istanbul"]);
  const paths = books.flatMap(b => seriesGuide(b).chapters.map(c=>c.href));
  assert.equal(paths.length,123);
  assert.equal(new Set(paths).size,123);
});
