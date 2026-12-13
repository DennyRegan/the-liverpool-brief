import test from "node:test";
import assert from "node:assert/strict";
import {
  parsePlace,
  readingShelf,
  positionPrefix,
} from "../lib/reading-progress.ts";

test("Reading progress preserves earlier positions and tolerates corrupt data", () => {
  assert.deepEqual(parsePlace("45"), { pct: 45, time: 0 });
  for (const s of [
    "",
    "null",
    "4",
    "95",
    "false",
    "[]",
    "2e80",
    "{",
    "45.5",
    '{"pct":"65"}',
  ])
    assert.equal(parsePlace(s), undefined);
  const place = { pct: 63, time: 100, block: 24, fraction: 0.7 };
  assert.deepEqual(parsePlace(JSON.stringify(place)), place);
  assert.deepEqual(parsePlace(JSON.stringify({ ...place, block: -1 })), {
    pct: 63,
    time: 100,
  });
});
test("Only current catalogue rows appear, most recently read first", () => {
  const saved = {
    "/retired": "81",
    "/old": "14",
    "/latest": '{"pct":27,"time":500}',
    "/missing": "null",
    "/second": '{"pct":75,"time":123}',
  };
  const rows = ["/old", "/missing", "/second", "/latest"].map((href) => ({
    href,
  }));
  const list = readingShelf(rows, (k) => saved[k.slice(positionPrefix.length)]);
  assert.deepEqual(
    list.map((i) => i.row.href),
    ["/latest", "/second", "/old"],
  );
});
