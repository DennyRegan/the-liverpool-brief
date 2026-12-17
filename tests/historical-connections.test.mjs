import assert from "node:assert/strict";
import test from "node:test";
import { directory } from "../lib/content/directory.ts";
import { biographyNames, getLiveMatchRevisited } from "../lib/content/history.ts";
import { leagueGames } from "../lib/content/league.ts";
import { opponentName } from "../lib/content/opponents.ts";
import { knownPlayers, playerName } from "../lib/content/player-names.ts";
import { connection, getConnectedPieces, getRelatedPieces, seasonOf } from "../lib/content/related.ts";
import { getSeasonNames, seasonLinks } from "../lib/content/seasons.ts";
import { getTimeline } from "../lib/content/timeline.ts";
import { trails } from "../lib/content/trails.ts";

const asOf = new Date("2026-12-13T12:00Z");

test("The 1947 report, biography and sourced timeline share a subject with the published season page", () => {
  const report = "/looking-back/match-revisited/what-stubbins-asked-of-priday";
  const biography = "/looking-back/biographies/albert-stubbins";
  for (const [from, to] of [[report, biography], [biography, report]]) {
    assert.ok(getRelatedPieces(from, asOf).some(p => p.href === to));
  }
  const player = directory().find(p => p.id === "albert-stubbins");
  assert.equal(player.name, "Albert Stubbins");
  assert.ok(player.bio && player.writing.some(w => w.href === report));
  assert.deepEqual(seasonLinks("1946-47"), [{href: "/looking-back/seasons/1946-47", label: "1946–47 season"}]);
  assert.deepEqual(seasonLinks("1891-92"), []);
  const moments = getTimeline(asOf).moments.filter(m => ["wolves", "stoke"].includes(m.id));
  assert.deepEqual(moments.map(m => m.date), ["31 May 1947", "14 June 1947"]);
  assert.ok(moments.every(m => m.sources.length && m.reading.some(r => r.href === biography)));
  assert.ok(moments[0].reading.some(r => r.href === report));
  assert.deepEqual(leagueGames("1946-47").at(-1).slice(0, 5), ["1947-05-31", "Wolverhampton Wanderers", "A", 2, 1]);
});

test("Every reviewed fixture has the recorded opponent and identity labels agree across collections", () => {
  for (const m of getLiveMatchRevisited(asOf)) {
    assert.ok(m.opponents?.some(id => opponentName(id) === m.opponent), m.slug);
  }
  const names = getSeasonNames();
  const bios = biographyNames(asOf);
  for (const id of knownPlayers()) {
    if (names[id]) assert.equal(playerName(id), names[id], id);
    if (bios.has(id)) assert.equal(playerName(id), bios.get(id), id);
  }
});

test("Single-season Klopp chapters lead to real season pages, with bookends left multi-season", () => {
  const pieces = getConnectedPieces(asOf);
  const chapters = pieces.filter(p => p.series === "klopps-liverpool");
  const manager = pieces.find(p => p.href === "/looking-back/biographies/jurgen-klopp");
  assert.equal(chapters.length, 13);
  for (const chapter of chapters) {
    assert.ok(connection(chapter, manager) && connection(manager, chapter));
    assert.ok(!connection(chapter, chapters[0]));
    if (chapter === chapters[0] || chapter === chapters.at(-1)) assert.equal(chapter.season, undefined);
    else assert.equal(seasonLinks(chapter.season).length, 1, chapter.title);
  }
});

test("Explicit seasons take precedence and the delayed league campaign runs to late July", () => {
  const last = leagueGames("2019-20").at(-1);
  assert.equal(last[0], "2020-07-26");
  for (const game of leagueGames("2019-20")) assert.equal(seasonOf(game[0]), "2019-20");
  assert.equal(seasonOf("2020-07-26", "2020-21"), "2020-21");
  assert.equal(seasonOf("2020-08-29"), "2020-21");
});

test("Istanbul stays in the 2004–05 campaign and the Keegan trail retains the European Cup final", () => {
  const paths = trails(asOf);
  const pieces = getConnectedPieces(asOf);
  const istanbul = paths.find(path => path[0].href.includes("istanbul-from-three-down"));
  assert.ok(istanbul.every(p => pieces.find(q => q.href === p.href).season === "2004-05"));
  const keegan = paths.find(path => path[0].href.endsWith("liverpool-sold-their-best-player"));
  assert.ok(keegan[1].href.endsWith("the-king-and-the-crown"));
  assert.ok(keegan[2].href.endsWith("dalglish-keeps-the-european-cup"));
});
