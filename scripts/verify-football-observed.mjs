import { currentWriting } from "../lib/content/current-writing.ts";
import assert from 'node:assert/strict';
import { getReganOnFootballEditions, isReganOnFootball, REGAN_ON_FOOTBALL_PATH } from '../lib/content/regan-on-football.ts';
import { getEditionContents } from '../lib/edition-contents.ts';
import { getArticles } from '../lib/content/articles.ts';
import { SITE_URL } from '../lib/site.ts';
const base = process.env.BASE_URL || 'http://127.0.0.1:3159';
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
async function page(route) {
  const response = await fetch(new URL(route, base), { redirect: 'manual' });
  assert.equal(response.status, 200, route);
  return (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
}
const editions = getReganOnFootballEditions();
const home = await page('/');
const landing = await page(REGAN_ON_FOOTBALL_PATH);
const all = await page('/articles');
const magazine = await page("/magazine");
const mainNavigation = home.match(/<nav[^>]*aria-label="Main navigation"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
assert.ok(mainNavigation.includes('href="/magazine"'));
assert.ok(magazine.includes('href="/regan-on-football"'));
assert.ok(!mainNavigation.includes('href="/about"'));
assert.ok(/<footer\b[\s\S]*href="\/about"/.test(home));
await page('/about');
assert.match(all, /href="\/regan-on-football"/);
assert.ok(/<a\b(?=[^>]*href="\/regan-on-football")(?=[^>]*aria-current="page")[^>]*>/.test(landing), 'Column category is selected');
assert.doesNotMatch(home, /Latest writing|home-recent|home-observed|href="\/history/);
for (const [section, path] of [['/magazine','/articles'], ['/looking-back','/looking-back/seasons'], ['/matches','/looking-back/match-revisited']]) {
  assert.ok(mainNavigation.includes('href="' + section + '"'), section);
  assert.ok((await page(section)).includes('href="' + path + '"'), path);
}
if (editions.length) {
  const columns = editions.map(a => ({ ...a, href: "/articles/" + a.slug }));
  const eligible = new Set(currentWriting(columns).map(a => a.href));
  for (const { href } of columns) {
    assert.equal(home.split('href="' + href + '"').length - 1, eligible.has(href) ? 1 : 0, href);
  }
  assert.ok(landing.includes(escape(editions[0].title)));
  assert.equal(landing.includes('id="previous-editions-heading"'), editions.length > 1);
} else {
  assert.ok(!home.includes('class="home-observed"'));
  assert.match(landing, /The first edition will appear here when published/);
}
let checked = 7;
for (const edition of editions) {
  const route = `/articles/${edition.slug}`;
  const html = await page(route);
  checked++;
  assert.ok(html.includes(`rel="canonical" href="${SITE_URL}${route}"`));
  assert.ok(html.includes('aria-label="Football Observed editions"'));
  for (const section of getEditionContents(edition.body, edition.title)) {
    assert.ok(html.includes(`href="#${section.id}"`), `Missing contents link ${section.id}`);
    assert.ok(html.includes(`id="${section.id}"`), `Missing target ${section.id}`);
    assert.ok(landing.includes(`href="${route}#${section.id}"`) || edition !== editions[0]);
  }
}
const ordinary = getArticles().find(a => !isReganOnFootball(a));
if (ordinary) {
  const html = await page(`/articles/${ordinary.slug}`);
  assert.ok(!html.includes('aria-label="In this edition"'));
  assert.ok(!html.includes('aria-label="Football Observed editions"'));
  checked++;
}
console.log(`PASS: ${checked} routes; evergreen homepage and column links, Articles membership, published editions, contents targets, canonical URLs, ordinary article isolation.`);
