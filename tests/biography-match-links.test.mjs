import test from "node:test";
import assert from "node:assert/strict";
import { connection, getConnectedPieces } from "../lib/content/related.ts";
import { directoryNames } from "../lib/content/directory.ts";

test("Match subjects connect to the registered biography without tagging opponents", () => {
  const pieces = getConnectedPieces(new Date("2026-12-18T12:00:00Z"));
  const find = path => pieces.find(p => p.href === "/looking-back/" + path);
  const { names } = directoryNames();
  for (const [slug, ids] of [
    ["series/gerard-houlliers-liverpool-three-cups-and-third-place/bradford-again", ["nick-barmby"]],
    ["series/gerard-houlliers-liverpool-three-cups-and-third-place/the-visitors", ["nick-barmby"]],
    ["parkinson-sheffield-united-anfield-1906", ["jack-parkinson"]],
    ["when-heskey-could-stay-in-the-middle", ["emile-heskey", "jari-litmanen", "danny-murphy"]],
    ["the-five-minutes-that-belonged-to-michael-owen", ["sander-westerveld"]],
    ["istanbul-from-three-down-to-champions-of-europe", ["vladimir-smicer"]],
    ["two-clearances-at-anfield", ["jamie-redknapp"]],
    ["the-two-shots-jamie-redknapp-got-past-ian-bennett", ["jamie-redknapp"]],
    ["how-wide-did-khapov-have-to-take-mcmanaman", ["jamie-redknapp"]],
    ["the-goal-chris-cattlin-thought-hed-scored", ["phil-boersma"]],
    ["munich-april-1981", ["david-johnson"]],
    ["seven-against-spurs-seen-from-the-kop", ["david-johnson"]],
    ["series/benitezs-first-season-the-road-to-istanbul/the-last-kick", ["vladimir-smicer"]],
  ]) {
    const match = find(slug.startsWith("series/") ? slug : "match-revisited/" + slug);
    for (const id of ids) {
      const bio = find("biographies/" + id);
      assert.ok(names.has(id));
      assert.ok(connection(bio, match)?.reasons.includes(names.get(id)), id);
    }
  }
  for (const slug of ["the-work-alan-smith-did", "nicol-at-highbury-1987"]) {
    assert.ok(!find("match-revisited/" + slug).players.includes("alan-smith"));
  }
});
