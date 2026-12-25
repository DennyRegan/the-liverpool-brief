import test from "node:test";
import assert from "node:assert/strict";
import { getArchiveFeatures, featureAuthor } from "../lib/content/archive.ts";
import { ArchiveFeatureSchema } from "../lib/content/types.ts";
import { connection } from "../lib/content/related.ts";

test("Football studies alone use staff credit and verified routes in both directions", () => {
  const retained = getArchiveFeatures().filter(a => !a.strand);
  assert.equal(retained.length,4);
  assert(retained.every(a=>featureAuthor(a)==="Denny Regan"));
  const example = {title:"Test question?", slug:"test-study", date:"2026-12-25", historicalPeriod:"Test period",
    editorialMode:"factual", excerpt:"Test deck.", body:"Fixture only.", strand:"How Liverpool Played",
    reading:["/looking-back/biographies/john-barnes","/looking-back/match-revisited/john-barnes-portman-road-1994"]};
  for (const season of [undefined,"1981-82"]) {
    const study = ArchiveFeatureSchema.parse({...example,season});
    assert.equal(featureAuthor(study),"The Liverpool Brief");
    assert.equal(study.season,season);
    const a = {href:"/archive/test-study", studyReading:study.reading};
    for (const href of study.reading) {
      assert.ok(connection(a,{href}));
      assert.ok(connection({href},a));
    }
  }
  for (const overrides of [{editorialMode:"opinion"},{strand:"other"},{reading:[]},{reading:["/private"]}])
    assert(!ArchiveFeatureSchema.safeParse({...example,...overrides}).success);
});

test("Every staff reading reference resolves to a live story", async () => {
  const {getConnectedPieces} = await import("../lib/content/related.ts");
  const pieces = getConnectedPieces();
  for (const story of pieces) for (const href of story.studyReading ?? [])
    assert.ok(pieces.some(p=>p.href===href),href);
});
