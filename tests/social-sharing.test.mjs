import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { socialMetadata, articleMetadata } from '../lib/social-metadata.ts';
import { ArticleSchema } from '../lib/content/types.ts';

test('article publication metadata preserves the canonical slug and separate editorial headline', () => {
  const article = ArticleSchema.parse({
    title: 'The editorial headline', seoTitle: 'The search headline', date: '2026-10-16',
    slug: 'bundesliga-tax-premier-league-analysis', category: 'Analysis',
    tags: ['Bundesliga', 'Florian Wirtz'], researchCutoff: '2026-10-16', body: 'Article text.',
  });
  const result = articleMetadata(article, 'The supplied excerpt.');
  assert.equal(result.title, 'The search headline');
  assert.equal(result.description, 'The supplied excerpt.');
  assert.equal(result.alternates.canonical, '/articles/bundesliga-tax-premier-league-analysis');
  assert.equal(result.openGraph.type, 'article');
  assert.equal(result.openGraph.publishedTime, '2026-10-16');
  assert.equal(result.openGraph.section, 'Analysis');
  assert.equal(result.openGraph.title, article.title);
  assert.equal(result.twitter.title, article.title);
  assert.equal(result.openGraph.description, 'The supplied excerpt.');
  assert.equal(result.twitter.description, 'The supplied excerpt.');
  assert.deepEqual(result.openGraph.tags, article.tags);
  assert.deepEqual(result.authors, [{ name: 'Denny Regan' }]);
  assert.equal(article.title, 'The editorial headline');
  assert.equal(ArticleSchema.safeParse({ ...article, researchCutoff: '16/10/2026' }).success, false);
  assert.equal(articleMetadata({ ...article, seoTitle: undefined }, '').title, article.title);
});

const card = 'https://theliverpoolbrief.com/social/anfield-676b1599.jpg';
test('the shared image is the approved unmodified Anfield card', async () => {
  const bytes = fs.readFileSync('public' + new URL(card).pathname);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), '676b1599adb630527e45e7946e7a22ffcefa3ccc18bec8e95d90b8b4683a96c5');
  const { width, height, space, format } = await sharp(bytes).metadata();
  assert.deepEqual([width, height, space, format], [1200, 628, 'srgb', 'jpeg']);
});

test('shared stories have consistent canonical, Open Graph and large X cards', () => {
  const result = socialMetadata('A Liverpool headline', 'A concise summary.', '/articles/example');
  assert.equal(result.alternates.canonical, '/articles/example');
  assert.equal(result.openGraph.url, '/articles/example');
  assert.equal(result.openGraph.title, 'A Liverpool headline');
  assert.equal(result.openGraph.siteName, 'The Liverpool Brief');
  assert.equal(result.twitter.card, 'summary_large_image');
  assert.equal(result.twitter.title, result.openGraph.title);
  assert.equal(result.openGraph.images[0].url, card);
  assert.deepEqual(result.twitter.images, result.openGraph.images);
  assert.equal(result.openGraph.images[0].width, 1200);
  assert.equal(result.openGraph.images[0].height, 628);
  assert.match(result.openGraph.images[0].alt, /The Liverpool Brief.*Anfield/);
});

test('Archive and collection pages share the Anfield card', () => {
  assert.equal(socialMetadata('History headline', 'Excerpt.', '/archive/example').twitter.images[0].url,
    card);
  for (const path of ['/articles', '/matchday', '/calls', '/regan-on-football', '/newsletter', '/players/mohamed-salah']) {
    const result = socialMetadata('Title', 'Excerpt.', path);
    assert.equal(result.openGraph.images[0].url, card, path);
    assert.deepEqual(result.twitter.images, result.openGraph.images, path);
  }
});

test('native sharing sends the headline and canonical URL, not generic site text', () => {
  const source = fs.readFileSync('app/components/ShareButton.tsx', 'utf8');
  assert.match(source, /text: title/);
  assert.match(source, /link\[rel="canonical"\]/);
  assert.doesNotMatch(source, /text: "The Liverpool Brief"/);
});

test('articles and Archive pieces retain their legacy downloads', () => {
  for (const route of ['articles/[slug]', 'archive/[slug]']) {
    assert.match(fs.readFileSync(`app/${route}/opengraph-image.tsx`, 'utf8'), /socialImage\(/);
  }
});

test('Looking Back stories and sections share the Anfield card', () => {
  for (const path of ['/looking-back', '/looking-back/on-this-day', '/looking-back/on-this-day/previous', '/looking-back/biographies', '/looking-back/series', '/looking-back/series/klopps-liverpool', '/looking-back/features', '/looking-back/match-revisited']) {
    const result = socialMetadata('Title', 'Excerpt.', path);
    assert.equal(result.openGraph.images[0].url, card, path);
    assert.equal(result.twitter.images[0].url, card, path);
  }
  for (const path of ['/looking-back/biographies/billy-liddell', '/looking-back/series/klopps-liverpool/the-inheritance', '/looking-back/match-revisited/four-days-from-wembley-to-rome', '/looking-back/liverpool-tsv-munich-8-0-1967']) {
    const result = socialMetadata('Title', 'Excerpt.', path);
    assert.equal(result.alternates.canonical, path);
    assert.equal(result.twitter.images[0].url, card, path);
    assert.equal(result.openGraph.images[0].url, card, path);
  }
});
