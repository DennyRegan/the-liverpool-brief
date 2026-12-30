import assert from "node:assert/strict";
import test from "node:test";
import {
  getLiveMatchRevisited,
  getLiveBiographies,
  getLiveSeriesParts,
} from "../lib/content/history.ts";
import { getLiveLookingBack } from "../lib/content/looking-back.ts";
import {
  profileReference,
  matchReferences,
  chapterReferences,
  anniversaryReferences,
} from "../lib/content/references.ts";
import { getSeasonMap } from "../lib/content/season-map.ts";
import { RESERVED_LOOKING_BACK_SEGMENTS } from "../lib/history-paths.ts";
import { socialMetadata } from "../lib/social-metadata.ts";
const date = new Date("2026-12-13T12:00:00Z");
test("All reviewed historical pieces have scoped evidence or inline attribution links", () => {
  for (const item of getLiveMatchRevisited(date))
    assert.match(matchReferences(item.eventDate)[0].href, /^https:/, item.slug);
  for (const item of getLiveLookingBack(date))
    assert.ok(anniversaryReferences(item.eventDate).length, item.slug);
  for (const item of getLiveBiographies(date))
    assert.match(profileReference(item.slug)[0].href, /^https:/, item.slug);
  for (const p of getLiveSeriesParts(date))
    assert.ok(
      chapterReferences(p.seriesSlug, p.slug, p.season).length ||
        p.body.includes("https://"),
      p.slug,
    );
  assert.deepEqual(profileReference("no-such-id"), []);
  assert.deepEqual(matchReferences("1800-01-01"), []);
});
test("Wembley and Rome remain separate and each game can reach a record", () => {
  const { games } = getSeasonMap("1976-77");
  assert.ok(games.every((g) => g.fixtureSource || g.campaignSource));
  assert.match(games[60].fixtureSource, /games\/978$/);
  assert.match(games[61].fixtureSource, /games\/979$/);
});
test("Section sharing never routes to an anniversary image", () => {
  for (const slug of RESERVED_LOOKING_BACK_SEGMENTS)
    assert.match(
      socialMetadata("Title", "Description", "/looking-back/" + slug).openGraph
        .images[0].url,
      /\/social\/anfield-676b1599\.jpg$/,
    );
});
