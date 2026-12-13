import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { articleReadingLinks, getEditionNeighbours, getFootballObservedOpinions, getReganOnFootballEditions, isReganOnFootball } from '../lib/content/regan-on-football.ts';
import { getWriting } from '../lib/content/writing.ts';
import { selectHomeLead, selectHomePage } from '../lib/content/homepage.ts';
import { articleMetadata } from '../lib/social-metadata.ts';

test('only Opinion articles with the exact column tag qualify', () => {
  assert.equal(isReganOnFootball({ category: 'Opinion', tags: ['football', 'regan-on-football'] }), true);
  for (const article of [
    { category: 'Opinion' }, { category: 'Opinion', tags: [] },
    { category: 'Opinion', tags: ['Regan on Football'] },
    { category: 'Opinion', tags: ['regan-on-football-extra'] },
    { category: 'Analysis', tags: ['regan-on-football'] },
    { category: 'History', tags: ['regan-on-football'] },
  ]) assert.equal(isReganOnFootball(article), false);
});

test('editions use the existing loader, sort deterministically and remain ordinary canonical writing', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'regan-column-'));
  try {
    fs.cpSync('content', path.join(root, 'content'), { recursive: true });
    const directory = path.join(root, 'content/articles/liverpool');
    fs.rmSync(directory, { recursive: true });
    fs.mkdirSync(directory, { recursive: true });
    assert.deepEqual(getReganOnFootballEditions(root), []);
    // Local editorial manuscripts are not editions, even with the right tag/date.
    fs.mkdirSync(path.join(root, 'drafts'), { recursive: true });
    fs.writeFileSync(path.join(root, 'drafts', 'forthcoming.md'),
      '---\ntitle: Unapproved edition\ndate: "2026-10-30"\ncategory: Opinion\ntags: [regan-on-football]\n---\nPrivate draft.');
    assert.deepEqual(getReganOnFootballEditions(root), []);
    const write = (slug, date, category, tags) => fs.writeFileSync(path.join(directory, `${slug}.md`),
      `---\ntitle: ${slug}\ndate: "${date}"\ncategory: ${category}\ntags: ${JSON.stringify(tags)}\n---\nTest fixture body.\n`);
    write('column-old', '2026-10-01', 'Opinion', ['regan-on-football']);
    assert.deepEqual(getReganOnFootballEditions(root).map(a => a.slug), ['column-old']);
    write('column-z', '2026-10-20', 'Opinion', ['regan-on-football']);
    write('column-a', '2026-10-20', 'Opinion', ['regan-on-football']);
    write('ordinary', '2026-10-21', 'Opinion', []);
    write('analysis', '2026-10-22', 'Analysis', ['regan-on-football']);
    const editions = getReganOnFootballEditions(root);
    assert.deepEqual(editions.map(a => a.slug), ['column-a', 'column-z', 'column-old']);
    const writing = getWriting(root);
    for (const article of editions) {
      assert.equal(writing.filter(a => a.href === `/articles/${article.slug}`).length, 1);
      assert.equal(articleMetadata(article, '').alternates.canonical, `/articles/${article.slug}`);
      assert.equal(article.category, 'Opinion');
    }
    // Column editions receive no perpetual lead or priority over newer writing.
    const now = new Date('2026-10-23T12:00:00Z');
    assert.equal(selectHomeLead(writing, now).slug, 'analysis');
    assert.equal(selectHomeLead(writing.filter(a => a.category === 'Opinion'), now).slug, 'ordinary');
    assert.equal(selectHomeLead(writing.filter(a => isReganOnFootball(a)), now).slug, 'column-a');
    assert.deepEqual(getEditionNeighbours(editions, 'column-z'), { newer: editions[0], older: editions[2] });
    assert.equal(getEditionNeighbours(editions, 'column-a').newer, undefined);
    assert.equal(getEditionNeighbours(editions, 'column-old').older, undefined);
    assert.deepEqual(getEditionNeighbours(editions, 'forthcoming'), {});
    fs.unlinkSync(path.join(directory, 'column-z.md'));
    assert.equal(getEditionNeighbours(getReganOnFootballEditions(root), 'column-a').older.slug, 'column-old');
    assert.equal(getEditionNeighbours([editions[0]], 'column-a').older, undefined);
    assert.deepEqual(getEditionNeighbours([], 'column-a'), {});
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('opinion pieces join Football Observed without displacing the weekly column', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'regan-opinion-'));
  try {
    fs.cpSync('content', path.join(root, 'content'), { recursive: true });
    const directory = path.join(root, 'content/articles/liverpool');
    fs.rmSync(directory, { recursive: true });
    fs.mkdirSync(directory, { recursive: true });
    const write = (slug, date, tags) => fs.writeFileSync(path.join(directory, `${slug}.md`),
      `---\ntitle: ${slug}\ndate: "${date}"\ncategory: Opinion\ntags: ${JSON.stringify(tags)}\n---\nTest fixture body.\n`);
    write('column-new', '2026-10-30', ['regan-on-football']);
    write('column-old', '2026-10-23', ['regan-on-football']);
    write('opinion', '2026-11-04', ['regan-on-football', 'football-observed-opinion']);
    write('liverpool', '2026-11-01', []);
    assert.deepEqual(getReganOnFootballEditions(root).map(a => a.slug), ['column-new', 'column-old']);
    assert.deepEqual(getFootballObservedOpinions(root).map(a => a.slug), ['opinion']);
    assert.deepEqual(getEditionNeighbours(getReganOnFootballEditions(root), 'opinion'), {});
    const home = selectHomePage(getWriting(root), new Date('2026-11-04T12:00:00Z'));
    assert.equal(home.lead.slug, 'liverpool');
    assert.notEqual(home.lead.slug, 'opinion');
    // The homepage has one Football Observed slot, and the newest piece takes it.
    assert.equal(home.column.slug, 'opinion');
    write('column-next', '2026-11-06', ['regan-on-football']);
    assert.equal(selectHomePage(getWriting(root), new Date('2026-11-06T12:00:00Z')).column.slug, 'column-next');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Keep reading skips weekly neighbours before limiting and preserves article order', () => {
  const weekly = slug => ({ slug, category: 'Opinion', tags: ['regan-on-football'] });
  const newest = weekly('newest'), middle = weekly('middle'), oldest = weekly('oldest');
  const opinion = { ...weekly('occasional'), tags: ['regan-on-football', 'football-observed-opinion'] };
  const ordinary = { slug: 'ordinary', category: 'Opinion' };
  const articles = [newest, middle, opinion, oldest, ordinary];
  const links = item => articleReadingLinks(articles, item.slug);
  assert.deepEqual(links(newest).suggestions, [opinion, oldest]);
  assert.deepEqual(links(oldest).suggestions, [newest, opinion]);
  assert.deepEqual(links(middle), { neighbours: { newer: newest, older: oldest }, suggestions: [opinion, ordinary] });
  for (const item of [opinion, ordinary]) {
    assert.deepEqual(links(item), { neighbours: {}, suggestions: [newest, middle] });
  }
  assert.deepEqual(articleReadingLinks([newest, middle, oldest], middle.slug).suggestions, []);
  assert.deepEqual(articleReadingLinks([newest, middle, opinion], newest.slug).suggestions, [opinion]);
});
