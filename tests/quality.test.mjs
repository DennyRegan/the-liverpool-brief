import test from "node:test";
import assert from "node:assert/strict";
import { auditPieces, checkSitemap, unreachable } from "../scripts/quality.mjs";

test("accepted century rollover, optional seasons and duplicate prose review", () => {
  const errors = [], notes = [];
  const piece = { title: "Fixture", body: "Test only" };
  auditPieces([
    ["/a", { ...piece, season: "1999-00" }],
    ["/b", { ...piece, body: " Test   only " }],
  ], errors, (...args) => notes.push(args));
  assert.deepEqual(errors, []);
  assert.deepEqual(notes, [["/b", "Same text as /a"]]);
});

test("reject malformed records without rewriting them", () => {
  const errors = [];
  const piece = Object.freeze({ title: " ", body: "Text", season: "1987-89", players: ["a", "a"] });
  auditPieces([["/a", piece], ["/a", { title: "Title", body: "" }]], errors, assert.fail);
  assert.deepEqual(errors.map(e => e[1]), [
    "empty title", "invalid season", "repeated players", "duplicate destination", "empty body",
  ]);
});

test("sitemap comparison preserves origin and detects repeated and missing URLs", () => {
  const errors = [];
  checkSitemap(["https://a/", "https://a/", "https://b/x"], ["https://a/", "https://a/x"], errors);
  assert.deepEqual(errors.map(e => e[0]), ["https://a/", "https://b/x", "https://a/x"]);
});

test("a disconnected cycle cannot prove its own reachability", () => {
  const edges = new Map([["/", ["/a"]], ["/a", ["/b"]], ["/c", ["/d"]], ["/d", ["/c"]]]);
  assert.deepEqual(unreachable(new Set([...edges.keys(), "/b"]), edges), ["/c", "/d"]);
});
