import test from "node:test";
import assert from "node:assert/strict";
import { getConnectedPieces, coversSeason, getRelatedPieces } from "../lib/content/related.ts";
import { chapterReading } from "../lib/content/chapter-reading.ts";
import { getLiveSeriesParts, getLiveMatchRevisited, biographyNames } from "../lib/content/history.ts";
import { isKnownPlayer } from "../lib/content/player-names.ts";
import { directory } from "../lib/content/directory.ts";

const now = new Date("2026-12-17T12:00:00Z");
const parts = getLiveSeriesParts(now);
const pieces = getConnectedPieces(now);

test("The Double links Mølby to Wembley and keeps managerial identities distinct", () => {
  const match = getLiveMatchRevisited(now).find(m => m.eventDate === "1986-05-10");
  assert.ok(match.players.includes("jan-molby"));
  const jan = directory().find(p => p.id === "jan-molby");
  assert.ok(jan.bio && jan.writing.some(p => p.href.endsWith("/" + match.slug)));
  for (const id of ["tom-watson", "bill-shankly", "bob-paisley", "gerard-houllier", "jurgen-klopp"])
    assert.equal(isKnownPlayer(id), false);
  const paris = getLiveMatchRevisited(now).find(m => m.eventDate === "1981-05-27");
  assert.ok(["ray-kennedy", "alan-kennedy"].every(id => paris.players.includes(id)));
});

test("Two-season chapters connect in both directions without assigning a single campaign", () => {
  const part = parts.find(p => p.slug === "a-club-in-colour");
  const piece = pieces.find(p => p.href.endsWith("/" + part.slug));
  assert.equal(piece.season, undefined);
  const { seasons } = chapterReading(part, now);
  assert.deepEqual(seasons.map(s => s.label), ["1963–64 season", "1964–65 season"]);
  for (const id of ["1963-64", "1964-65"]) assert.ok(coversSeason(piece, id));
  assert.ok(!coversSeason(piece, "1965-66"));
});

test("Chapters respect editorial links, biography visibility and the recommendation limit", () => {
  const names = biographyNames(now);
  for (const part of parts) {
    const { profiles, exclude } = chapterReading(part, now);
    for (const p of profiles) {
      assert.equal(names.get(p.href.split("/").at(-1)), p.label);
      assert.ok(!part.body.includes("](" + p.href + ")"));
    }
    const path = "/looking-back/series/" + part.seriesSlug + "/";
    const recommendations = getRelatedPieces(path + part.slug, { now, exclude });
    assert.ok(recommendations.length <= 3);
    assert.equal(new Set(recommendations.map(p => p.href)).size, recommendations.length);
    for (const p of recommendations) {
      assert.ok(!exclude.includes(p.href) && !p.href.startsWith(path));
      assert.ok(pieces.some(other => other.href === p.href));
    }
  }
  const rome = parts.find(p => p.slug === "the-road-to-rome");
  const { profiles, exclude } = chapterReading(rome, now);
  assert.ok(exclude.includes("/looking-back/biographies/ian-callaghan"));
  assert.ok(profiles.some(p => p.label === "Phil Neal"));
  assert.deepEqual(chapterReading(rome, new Date("1900-01-01")).profiles, []);
});
