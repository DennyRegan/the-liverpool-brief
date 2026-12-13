import test from "node:test";
import assert from "node:assert/strict";
import { getLibrary } from "../lib/content/library.ts";
import { findRows } from "../lib/library-search.ts";
import { getYears } from "../lib/content/years.ts";
import { honoursFor } from "../lib/years.ts";
import { getPublicSitemap } from "../lib/content/sitemap.ts";
import { getTimeline } from "../lib/content/timeline.ts";
import { getSeasons } from "../lib/content/seasons.ts";

const now = new Date("2026-12-12T12:00:00Z");
const rows = getLibrary(now),
  years = getYears(now);
test("Library entries are unique, eligible destinations", () => {
  const listed = new Set(getPublicSitemap().map((p) => new URL(p.url).pathname));
  const links = new Set(rows.map((r) => r.href));
  assert.equal(links.size, rows.length);
  for (const r of rows) assert.ok(listed.has(r.href.split("#")[0]), r.href);
  for (const path of listed)
    if (/^\/(articles|archive|looking-back\/(seasons|biographies|match-revisited))\/[^/]+$/.test(path))
      assert.ok(links.has(path), path);
});
test("Every timeline bookmark resolves to a catalogue entry", () => {
  for (const m of getTimeline(now).moments) {
    const href =
      m.topic === "Season"
        ? "/looking-back/seasons/" + m.id
        : m.match || m.id.startsWith("story-")
          ? m.reading[0].href
          : "/looking-back/timeline#" + m.id;
    assert.ok(
      rows.some((r) => r.href === href),
      m.id,
    );
  }
});
test("Library search connects names, dates, opponents and season records", () => {
  assert.ok(findRows(rows, "1976–77").some((r) => r.href.endsWith("/seasons/1976-77")));
  assert.ok(findRows(rows, "saint etienne").some((r) => r.group === "Matches"));
  assert.ok(findRows(rows, "Kenny Dalglish").some((r) => r.group === "People"));
  assert.ok(findRows(rows, "jurgen klopp").some((r) => r.group === "Seasons"));
  assert.equal(findRows(rows, "absolutely-nonexistent-word-xyz").length, 0);
});
test("First-season selection includes the chosen campaign through the last completed record", () => {
  assert.equal(years[0].id, "1959-60");
  assert.equal(years.at(-1).id, "2025-26");
  assert.equal(years.length, 67);
  assert.equal(years.flatMap((y) => y.matches).length, 37);
  assert.equal(getYears(new Date("2026-02-01T12:00Z")).at(-1).id, "2024-25");
  const later = years.filter((y) => y.id >= "1987-88");
  const tally = honoursFor(later);
  assert.equal(tally.find((h) => h.label === "League titles").wins.length, 4);
  assert.equal(tally.find((h) => h.label === "European Cup / Champions League").wins.length, 2);
  assert.equal(honoursFor(years).find((h) => h.label === "League titles").wins.length, 15);
  assert.equal(
    honoursFor(years).flatMap((h) => h.wins).length,
    getSeasons().flatMap((s) => s.trophyIds).length,
  );
});
