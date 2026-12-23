import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const { MatchRevisitedSchema } = await import('../lib/content/types.ts');
const history = await import('../lib/content/history.ts');
const { getPublicSitemap } = await import('../lib/content/sitemap.ts');

// Made-up test data written to a temporary folder; never real content.
const piece = { title: 'TEST PIECE', slug: 'test-past', date: '2026-11-02', eventDate: '1984-05-30', opponent: 'Test FC', scoreline: '1-0', competition: 'Test Cup', decade: '1980s', excerpt: 'One line.', body: 'Body.' };
const file = p => `---\n${Object.entries(p).filter(([k]) => k !== 'body').map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n')}\n---\n${p.body}\n`;
function makeRoot(pieces) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mr-'));
  fs.mkdirSync(path.join(root, 'content/match-revisited'), { recursive: true });
  for (const p of pieces) fs.writeFileSync(path.join(root, 'content/match-revisited', `${p.slug}.md`), file(p));
  return root;
}
const past = piece, future = { ...piece, title: 'TEST FUTURE', slug: 'test-future', date: '2026-12-14' };
const now = new Date('2026-11-09T12:00:00Z');

test('schema is strict and requires the match facts', () => {
  assert.equal(MatchRevisitedSchema.parse(piece).opponent, 'Test FC');
  for (const field of ['title', 'slug', 'date', 'eventDate', 'opponent', 'scoreline', 'competition', 'decade', 'excerpt', 'body']) {
    const rest = { ...piece }; delete rest[field];
    assert.throws(() => MatchRevisitedSchema.parse(rest), undefined, `missing ${field}`);
  }
  for (const extra of [{ season: '1983-84' }, { relatedMatches: [] }, { sources: [] }]) assert.throws(() => MatchRevisitedSchema.parse({ ...piece, ...extra }));
});

test('a past-dated piece shows and a future-dated one is hidden on production, in lists, latest and sitemap', () => {
  const root = makeRoot([past, future]);
  const prod = { VERCEL_ENV: 'production' };
  assert.deepEqual(history.getVisibleMatchRevisited(now, prod, root).map(p => p.slug), ['test-past']);
  assert.equal(history.getVisibleMatchRevisitedPiece('test-future', now, prod, root), undefined);
  assert.deepEqual(history.getLiveMatchRevisited(now, root).map(p => p.slug), ['test-past']);
  assert.equal(history.getLatestMatchRevisited(now, root).slug, 'test-past');
  const preview = history.getVisibleMatchRevisited(now, { VERCEL_ENV: 'preview' }, root);
  assert.deepEqual(preview.map(p => [p.slug, p.scheduled]), [['test-future', true], ['test-past', false]]);
});

test('a piece goes live at midnight London on its Monday; a missed week leaves the last piece up', () => {
  const root = makeRoot([past, future]);
  assert.equal(history.getLatestMatchRevisited(new Date('2026-12-13T23:30:00Z'), root).slug, 'test-past');
  assert.equal(history.getLatestMatchRevisited(new Date('2026-12-14T00:00:00Z'), root).slug, 'test-future');
  assert.equal(history.getLatestMatchRevisited(new Date('2027-03-01T00:00:00Z'), root).slug, 'test-future');
  assert.equal(history.getLatestMatchRevisited(now, makeRoot([])), undefined);
});

test('the real content folder parses', () => {
  assert.ok(Array.isArray(history.getMatchRevisited()));
});

test('the sitemap lists live pieces only', () => {
  const root = makeRoot([past, { ...future, date: '2099-01-05' }]);
  const urls = getPublicSitemap(root, {}).map(entry => entry.url);
  assert.ok(urls.some(url => url.endsWith('/looking-back/match-revisited/test-past')));
  assert.ok(!urls.some(url => url.endsWith('/looking-back/match-revisited/test-future')));
  assert.ok(urls.some(url => url.endsWith('/looking-back/match-revisited')));
});

test('The Matches selects live finals while the hub counts all live matches', () => {
  const home = fs.readFileSync('app/matches/page.tsx', 'utf8');
  assert.match(home, /getLiveMatchRevisited\(\)/);
  assert.match(home, /game.competition/);
  assert.doesNotMatch(home, /getLatestMatchRevisited/);
  assert.match(fs.readFileSync('app/looking-back/page.tsx', 'utf8'), /matchRevisited/);
  const root = makeRoot([past, future]);
  assert.equal(history.getLookingBackHub(now, root).matchRevisited.latest.slug, 'test-past');
  assert.equal(history.getLookingBackHub(now, root).matchRevisited.count, 1);
  assert.equal(history.getLookingBackHub(now, makeRoot([])).matchRevisited, undefined);
});

test('Match Revisited joins Continue reading through its player and opponent tags and its season', async () => {
  const { getConnectedPieces, connection } = await import('../lib/content/related.ts');
  const root = makeRoot([{ ...past, slug: 'test-a', players: ['kenny-dalglish'] }]);
  const mine = getConnectedPieces(now, root).find(p => p.href.endsWith('/match-revisited/test-a'));
  assert.equal(mine.kind, 'Match Revisited');
  assert.equal(mine.season, '1983-84');
  assert.deepEqual(mine.players, ['kenny-dalglish']);
  assert.ok(connection(mine, { ...mine, href: '/x', series: undefined }));
});

test('the staged collection has distinct fixtures, verified season links and unique sitemap paths', async () => {
  const { getSeasons, getSeasonRecords, seasonLinks } = await import('../lib/content/seasons.ts');
  const { seasonOf, getConnectedPieces } = await import('../lib/content/related.ts');
  const published = new Set(getSeasonRecords().map(s => s.season));
  const seasons = new Set(getSeasons().map(s => s.season));
  const pieces = history.getLiveMatchRevisited();
  const links = getConnectedPieces();
  const sitemap = getPublicSitemap().map(item => new URL(item.url).pathname);
  assert.equal(new Set(pieces.map(p => p.eventDate + p.opponent)).size, pieces.length);
  // The modern season collection starts in 1959–60. Earlier reports still
  // require a published record, a unique sitemap entry and a reading link.
  assert.deepEqual(pieces.filter(p => seasonOf(p.eventDate) < '1959-60')
    .map(p => [p.eventDate, seasonOf(p.eventDate)]).sort(), [
    ['1893-09-02', '1893-94'],
    ['1893-10-28', '1893-94'],
    ['1894-04-28', '1893-94'],
    ['1894-11-17', '1894-95'],
    ['1896-02-18', '1895-96'],
    ['1899-03-23', '1898-99'],
    ['1899-04-29', '1898-99'],
    ['1901-04-29', '1900-01'],
    ['1905-09-16', '1905-06'],
    ['1906-03-31', '1905-06'],
    ['1906-04-21', '1905-06'],
    ['1907-01-19', '1906-07'],
    ['1908-03-25', '1907-08'],
    ['1909-12-04', '1909-10'],
    ['1910-04-16', '1909-10'],
    ['1914-02-25', '1913-14'],
    ['1914-04-25', '1913-14'],
    ['1922-04-08', '1921-22'],
    ['1922-04-17', '1921-22'],
    ['1923-04-21', '1922-23'],
    ['1928-02-25', '1927-28'],
    ['1928-12-26', '1928-29'],
    ['1930-12-06', '1930-31'],
    ['1932-02-27', '1931-32'],
    ['1933-02-11', '1932-33'],
    ['1934-01-01', '1933-34'],
    ['1935-09-07', '1935-36'],
    ['1937-01-16', '1936-37'],
    ['1947-05-31', '1946-47'],
    ['1950-03-04', '1949-50'],
    ['1950-03-25', '1949-50'],
    ['1950-04-29', '1949-50'],
    ['1951-04-07', '1950-51'],
    ['1954-04-17', '1953-54'],
    ['1954-12-11', '1954-55'],
    ['1956-10-20', '1956-57'],
    ['1956-11-03', '1956-57'],
    ['1958-04-19', '1957-58'],
  ]);
  for (const p of pieces) {
    const url = history.MATCH_REVISITED_PATH + '/' + p.slug;
    const season = seasonOf(p.eventDate);
    assert.equal(seasons.has(season), season >= '1959-60', url);
    const seasonPages = sitemap.filter(path => path === '/looking-back/seasons/' + season);
    assert.ok(published.has(season), url);
    assert.equal(seasonPages.length, 1, url);
    if (p.eventDate === '1906-04-21') {
      assert.equal(season, '1905-06');
      assert.deepEqual(seasonLinks(season).map(link => link.href), ['/looking-back/seasons/1905-06']);
    }
    assert.equal(links.find(item => item.href === url)?.season, seasonOf(p.eventDate));
    assert.equal(sitemap.filter(path => path === url).length, 1);
    assert.equal(p.decade, p.eventDate.slice(0, 3) + '0s');
  }
});
