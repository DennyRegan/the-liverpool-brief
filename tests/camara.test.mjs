import test from "node:test";
import assert from "node:assert/strict";
import { ArticleSchema } from "../lib/content/types.ts";
import { getArticle, getArticles } from "../lib/content/articles.ts";
import { articleMetadata } from "../lib/social-metadata.ts";
import { getLibrary } from "../lib/content/library.ts";

test("Assisted Analysis has publication credit without Matchday metadata", () => {
  const article = getArticle("lamine-camara-alexis-mac-allister");
  assert.ok(!getArticles(process.cwd(), new Date("2026-12-20T23:59:59Z")).some(a => a.slug === article.slug));
  const meta = articleMetadata(article, article.excerpt);
  assert.equal(article.category, "Analysis");
  assert.deepEqual(meta.authors, [{ name: "The Liverpool Brief" }]);
  assert.deepEqual(meta.openGraph.authors, ["The Liverpool Brief"]);
  assert.equal(article.body.split(article.excerpt).length, 2);
  assert.equal(article.body.match(/^!\[.+?\]\(\/images\/analysis\/.+?\.png\)$/gm).length, 3);
  for (const invalid of [{ category: "Opinion" }, { matchType: "Report" }, { aiAssisted: true }, { excerpt: "" }])
    assert.equal(ArticleSchema.safeParse({ ...article, ...invalid }).success, false);
  assert.equal(getLibrary().filter(p => p.href === "/articles/" + article.slug).length, 1);
});
