import test from "node:test";
import assert from "node:assert/strict";
import { readingPairs } from "../lib/content/reading-pairs.ts";
import { getConnectedPieces, connection } from "../lib/content/related.ts";

test("Reviewed reading pairs are distinct, live and exact", () => {
  const live = new Map(getConnectedPieces().map(p => [p.href,p]));
  const seen = new Set();
  for (const [from,to,reason] of readingPairs) {
    const a = live.get("/looking-back/"+from);
    const b = live.get("/looking-back/"+to);
    assert(a && b,from+" → "+to);
    assert(!seen.has(from+" "+to));
    seen.add(from+" "+to);
    assert(connection(a,b).reasons.includes(reason));
  }
});
