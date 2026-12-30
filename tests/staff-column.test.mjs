import test from "node:test";
import assert from "node:assert/strict";
import { ArticleSchema } from "../lib/content/types.ts";
import { visibleWriting } from "../lib/content/fixtures.ts";
import { articleMetadata } from "../lib/social-metadata.ts";

test("Football Observed requires an explicit staff credit and preserves the signed default", () => {
  const input = { title: "Credit test", body: "Fixture", date: "2026-12-27",
    slug: "credit-test", category: "Opinion", tags: ["regan-on-football"] };
  const staff = ArticleSchema.parse({ ...input, staffColumn: true });
  const signed = ArticleSchema.parse(input);
  for (const [item, name] of [[staff, "The Liverpool Brief"], [signed, "Denny Regan"]]) {
    const meta = articleMetadata(item, "Test");
    assert.deepEqual(meta.authors, [{ name }]);
    assert.deepEqual(meta.openGraph.authors, [name]);
  }
  assert.equal(visibleWriting(staff, "2026-12-26", new Date("2026-12-26")), false);
  assert.equal(visibleWriting({...staff, held:true}, input.date, new Date(input.date)), false);
  for (const change of [{tags:[]}, {category:"Analysis"}, {category:"Matchday"}, {aiAssisted:true}, {staffColumn:"true"}]) {
    assert.equal(ArticleSchema.safeParse({...staff, ...change}).success, false);
  }
});
