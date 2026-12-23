import { getConnectedPieces, seasonReading } from "../lib/content/related.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { managers } from "../lib/content/managers.ts";
import { getLiveMatchRevisited, getLiveBiographies } from "../lib/content/history.ts";
import { chapterSeasons } from "../lib/content/series-subject.ts";

test("Benítez documentaries follow campaign order and retain their distinct indexes", () => {
  const manager = managers().find(m => m.id === "rafael-benitez");
  assert.deepEqual(manager.guides.map(g => [g.href, g.chapters.length]), [
    ["/looking-back/series/benitezs-first-season-the-road-to-istanbul", 6],
    ["/looking-back/series/benitez-after-istanbul", 5],
  ]);
});

test("Career links use the individual named in each match", () => {
  const matches = getLiveMatchRevisited(), bios = getLiveBiographies();
  for (const [person, match] of [
    ["colin-irwin", "munich-april-1981"],
    ["dick-forshaw", "1926-09-11-sheffield-united"],
    ["willie-fagan", "jimmy-payne-and-the-blackpool-quarter-final"],
  ]) {
    assert.ok(bios.some(b => b.slug === person));
    assert.ok(matches.find(m => m.slug === match).players.includes(person));
  }
});

test("The five multi-season chapters span the transition from Kay to Shankly", () => {
  const seasons = ["the-same-eleven", "a-point-for-all-that", "ten-new-men",
    "the-price-of-third-place", "seven-days-in-october"]
    .flatMap(slug => chapterSeasons("from-kay-to-shankly", slug));
  assert.deepEqual(seasons, Array.from({length: 14}, (_, i) => (1946+i) + "-" + (47+i)));
});

test("Evans to Houllier keeps both shared chapters and the later documentary", () => {
  const slug = "evans-to-houllier";
  assert.deepEqual(chapterSeasons(slug, "the-place-for-neil-ruddock"), ["1993-94", "1994-95"]);
  assert.deepEqual(chapterSeasons(slug, "a-game-in-hand"), ["1996-97", "1997-98"]);
  const rows = managers();
  const guides = id => rows.find(m => m.id === id).guides.map(g => g.href.split("/").pop());
  assert.deepEqual(guides("roy-evans"), [slug]);
  assert.deepEqual(guides("gerard-houllier"), [slug, "gerard-houlliers-liverpool-three-cups-and-third-place", "houllier-after-the-treble"]);
  const shared = "dalglish-rodgers-and-the-nearly-men";
  assert.deepEqual(guides("kenny-dalglish"), ["kenny-dalglish-the-player-manager", shared]);
  assert.deepEqual(guides("brendan-rodgers"), [shared]);
});

test("McNab’s opening connects only its two early seasons without assigning one principal campaign", () => {
  const slug = "liverpools-first-back-to-back-championships";
  const part = getConnectedPieces().find(p => p.series === slug && p.href.endsWith("/one-game-for-jock-mcnab"));
  assert.equal(part.season, undefined);
  assert.deepEqual(part.chapterSeasons, ["1920-21", "1921-22"]);
  for (const id of part.chapterSeasons) assert.ok(seasonReading(part, id, new Set()));
  assert.equal(seasonReading(part, "1922-23", new Set()), false);
});
