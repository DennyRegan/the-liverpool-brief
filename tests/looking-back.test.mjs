import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const { LookingBackSchema } = await import('../lib/content/types.ts');
const { getLookingBack, LOOKING_BACK_BYLINE, isLive, liveFrom, isProduction, getVisibleLookingBack, getLiveLookingBack, groupByWeek, weekEndingSunday, formatDayDate } = await import('../lib/content/looking-back.ts');

const valid = {
  title: 'Rush scores four as Liverpool run riot at Goodison', slug: 'rush-scores-four-everton-1982',
  date: '2026-11-01', eventDate: '1982-11-06', dateline: 'Goodison Park · Saturday 6 November 1982 · First Division',
  scoreline: 'Everton 0 Liverpool 5', excerpt: "Ian Rush's four goals in a 5–0 win at Goodison Park.", body: 'Body.',
};

test('a complete keepsake parses; the scoreline is optional', () => {
  assert.equal(LookingBackSchema.parse(valid).slug, valid.slug);
  const noScore = { ...valid }; delete noScore.scoreline;
  assert.equal(LookingBackSchema.parse(noScore).scoreline, undefined);
});

test('companion Shorts accept only a YouTube video ID and retain existing article visibility', () => {
  assert.equal(LookingBackSchema.parse(valid).youtubeShortId, undefined);
  assert.equal(LookingBackSchema.parse({ ...valid, youtubeShortId: 'Qlnc8q_gWA4' }).youtubeShortId, 'Qlnc8q_gWA4');
  for (const invalid of ['https://example.com/video', 'abc', 'Qlnc8q/gWA4']) {
    assert.throws(() => LookingBackSchema.parse({ ...valid, youtubeShortId: invalid }));
  }
  assert.equal(getLookingBack().find(p => p.slug === '1962-12-22-blackburn').youtubeShortId, 'Qlnc8q_gWA4');
});

test('the schema rejects missing fields, bad dates, extra fields and multi-sentence excerpts', () => {
  for (const field of ['title', 'slug', 'date', 'eventDate', 'dateline', 'excerpt']) {
    const rest = { ...valid }; delete rest[field];
    assert.throws(() => LookingBackSchema.parse(rest), undefined, `missing ${field}`);
  }
  assert.throws(() => LookingBackSchema.parse({ ...valid, date: '1 November 2026' }));
  assert.throws(() => LookingBackSchema.parse({ ...valid, eventDate: '1982-11-31' }));
  assert.throws(() => LookingBackSchema.parse({ ...valid, eventDate: '2026-11-02' }), /eventDate/);
  assert.throws(() => LookingBackSchema.parse({ ...valid, sources: ['https://example.com'] }));
  assert.throws(() => LookingBackSchema.parse({ ...valid, excerpt: 'One sentence. And another.' }));
  assert.throws(() => LookingBackSchema.parse({ ...valid, excerpt: 'No closing punctuation' }));
  assert.throws(() => LookingBackSchema.parse({ ...valid, slug: 'Not A Slug' }));
});

test('the loader fails the build on a mismatched slug and lists newest first', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'looking-back-'));
  const dir = path.join(root, 'content/looking-back');
  const write = (file, data) => fs.writeFileSync(path.join(dir, file), `---\n${Object.entries(data).map(([k, v]) => `${k}: "${v}"`).join('\n')}\n---\nBody.\n`);
  try {
    fs.mkdirSync(dir, { recursive: true });
    const front = { ...valid }; delete front.body;
    write('older.md', { ...front, slug: 'older', date: '2026-10-25' });
    write('newer.md', { ...front, slug: 'newer', date: '2026-11-01' });
    assert.deepEqual(getLookingBack(root).map(p => p.slug), ['newer', 'older']);
    write('wrong.md', { ...front, slug: 'different' });
    assert.throws(() => getLookingBack(root), /wrong\.md.*must match filename/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('Arsenal 5-5 is dated 1 November and Rush is scheduled for its 6 November anniversary', () => {
  const pieces = getLookingBack();
  assert.equal(pieces.find(p => p.slug === 'liverpool-arsenal-5-5-2019').date, '2026-11-01');
  assert.equal(pieces.find(p => p.slug === 'rush-scores-four-everton-1982').date, '2026-11-06');
  assert.deepEqual(fs.readdirSync('docs/looking-back-drafts').filter(f => f !== 'README.md'), []);
});

const at = iso => new Date(iso);
const production = { VERCEL_ENV: 'production' };
const preview = { VERCEL_ENV: 'preview' };

test('a piece goes live on the Monday of its week, is hidden before that on production and shown with a banner on preview', () => {
  // Rush is dated Friday 6 November; its week starts Monday 2 November, so the whole week goes live then.
  assert.equal(liveFrom({ date: '2026-11-06' }), '2026-11-02');
  assert.equal(liveFrom({ date: '2026-11-08' }), '2026-11-02'); // Sunday belongs to the week before
  assert.equal(liveFrom({ date: '2026-11-09' }), '2026-11-09'); // Monday starts its own week
  const thursday = at('2026-11-05T12:00:00Z'), friday = at('2026-11-06T12:00:00Z'), priorSunday = at('2026-11-01T12:00:00Z');
  assert.equal(isProduction(production), true);
  for (const env of [preview, {}, { VERCEL_ENV: 'development' }]) assert.equal(isProduction(env), false);
  assert.ok(!getVisibleLookingBack(priorSunday, production).some(p => p.slug === 'rush-scores-four-everton-1982'));
  assert.ok(!getLiveLookingBack(priorSunday).some(p => p.slug === 'rush-scores-four-everton-1982'));
  for (const env of [preview, {}]) {
    const rush = getVisibleLookingBack(priorSunday, env).find(p => p.slug === 'rush-scores-four-everton-1982');
    assert.equal(rush.scheduled, true);
    assert.equal(rush.liveFrom, '2026-11-02');
  }
  // From Monday the whole week is live, including pieces dated later in it.
  const monday = at('2026-11-02T12:00:00Z');
  for (const slug of ['rush-scores-four-everton-1982', 'liverpool-tsv-munich-8-0-1967']) {
    assert.ok(getVisibleLookingBack(monday, production).some(p => p.slug === slug && !p.scheduled));
  }
  assert.ok(getVisibleLookingBack(friday, production).some(p => p.slug === 'rush-scores-four-everton-1982' && !p.scheduled));
  assert.equal(isLive({ date: '2026-11-07' }, monday), true);
  assert.equal(isLive({ date: '2026-11-15' }, thursday), false); // next week is still hidden
  // Arsenal (Sunday 1 November) belongs to the week starting Monday 26 October.
  assert.ok(!getVisibleLookingBack(at('2026-10-25T23:59:59Z'), production).some(p => p.slug === 'liverpool-arsenal-5-5-2019'));
  assert.ok(getVisibleLookingBack(at('2026-10-26T00:00:00Z'), production).some(p => p.slug === 'liverpool-arsenal-5-5-2019'));
});

test('once live, a piece stays live permanently', () => {
  for (const later of ['2026-11-07T00:00:00Z', '2027-06-01T12:00:00Z', '2035-01-01T00:00:00Z']) {
    assert.equal(isLive({ date: '2026-11-06' }, at(later)), true);
    assert.ok(getVisibleLookingBack(at(later), production).some(p => p.slug === 'rush-scores-four-everton-1982'));
  }
});

test('midnight is UK time: 23:00 UTC the evening before in British Summer Time, 00:00 UTC in GMT', () => {
  // BST (UTC+1): the week of Monday 19 October goes live at 23:00 UTC on Sunday 18 October.
  assert.equal(isLive({ date: '2026-10-22' }, at('2026-10-18T22:59:59Z')), false);
  assert.equal(isLive({ date: '2026-10-22' }, at('2026-10-18T23:00:00Z')), true);
  // The clocks go back at 02:00 on Sunday 25 October; Monday 26 October is GMT, so it goes live at 00:00 UTC.
  assert.equal(isLive({ date: '2026-10-29' }, at('2026-10-25T23:59:59Z')), false);
  assert.equal(isLive({ date: '2026-10-29' }, at('2026-10-26T00:00:00Z')), true);
  // The clocks go forward at 01:00 GMT on Sunday 28 March 2027; Monday 29 March is BST: 23:00 UTC on 28 March.
  assert.equal(isLive({ date: '2027-03-31' }, at('2027-03-28T22:59:59Z')), false);
  assert.equal(isLive({ date: '2027-03-31' }, at('2027-03-28T23:00:00Z')), true);
});

test('the week is worked out from the date: Monday to Sunday, labelled by its Sunday', () => {
  assert.equal(weekEndingSunday('2026-11-02'), '2026-11-08'); // Monday
  assert.equal(weekEndingSunday('2026-11-06'), '2026-11-08'); // Friday
  assert.equal(weekEndingSunday('2026-11-08'), '2026-11-08'); // Sunday
  assert.equal(weekEndingSunday('2026-11-09'), '2026-11-15'); // next Monday
  assert.equal(weekEndingSunday('2026-10-29'), '2026-11-01'); // Thursday in a week that crosses into November
  assert.equal(weekEndingSunday('2026-12-30'), '2027-01-03'); // and into a new year
  assert.equal(formatDayDate('2026-11-08'), 'Sunday 8 November 2026');
});

test('a Friday and a Sunday piece share a week; a Monday piece starts a new one', () => {
  const weeks = groupByWeek([
    { slug: 'sunday', date: '2026-11-08' }, { slug: 'monday', date: '2026-11-09' },
    { slug: 'friday', date: '2026-11-06' }, { slug: 'friday-b', date: '2026-11-06' }, { slug: 'friday-a', date: '2026-11-06' },
  ]);
  assert.deepEqual(weeks.map(w => w.heading), ['Week ending Sunday 15 November 2026', 'Week ending Sunday 8 November 2026']);
  assert.deepEqual(weeks[0].pieces.map(p => p.slug), ['monday']);
  // Earliest first within a week; several pieces can share a day.
  assert.deepEqual(weeks[1].pieces.map(p => p.slug), ['friday', 'friday-a', 'friday-b', 'sunday']);
});

test('a week crossing into a new month is labelled by its Sunday', () => {
  const weeks = groupByWeek([{ slug: 'oct-27', date: '2026-10-27' }, { slug: 'nov-01', date: '2026-11-01' }, { slug: 'oct-30', date: '2026-10-30' }]);
  assert.deepEqual(weeks.map(w => w.heading), ['Week ending Sunday 1 November 2026']);
  assert.deepEqual(weeks[0].pieces.map(p => p.slug), ['oct-27', 'oct-30', 'nov-01']);
});

test('the published pieces group as expected once the week is live', () => {
  const weeks = groupByWeek(getVisibleLookingBack(at('2026-11-02T12:00:00Z'), production));
  assert.deepEqual(weeks.map(w => [w.heading, w.pieces.map(p => p.slug)]), [
    ['Week ending Sunday 8 November 2026', ['liverpool-8-0-besiktas-2007', 'rush-scores-four-everton-1982', 'liverpool-tsv-munich-8-0-1967']],
    ['Week ending Sunday 1 November 2026', ['liverpool-arsenal-5-5-2019']],
  ]);
});

test('Munich (7 November) is live with Rush from the Monday of its week, and the next week stays hidden', () => {
  const munich = getLookingBack().find(p => p.slug === 'liverpool-tsv-munich-8-0-1967');
  assert.equal(munich.date, '2026-11-07');
  assert.equal(munich.scoreline, 'Liverpool 8 TSV 1860 Munich 0');
  assert.ok(!getVisibleLookingBack(at('2026-11-01T23:59:59Z'), production).some(p => p.slug === munich.slug));
  assert.ok(getVisibleLookingBack(at('2026-11-02T00:00:00Z'), production).some(p => p.slug === munich.slug));
  const nextWeek = ['billy-liddell-equals-elisha-scott-record-1957', 'liverpool-3-1-manchester-city-2019', 'match-of-the-day-bbc-one-colour-1969'];
  const before = getVisibleLookingBack(at('2026-11-08T23:59:59Z'), production);
  assert.ok(!before.some(p => nextWeek.includes(p.slug)));
  const after = getVisibleLookingBack(at('2026-11-09T00:00:00Z'), production);
  assert.deepEqual(nextWeek.filter(slug => after.some(p => p.slug === slug)).sort(), [...nextWeek].sort());
});

test('future-dated pages and images can appear later without a rebuild', () => {
  const page = fs.readFileSync('app/looking-back/[slug]/page.tsx', 'utf8');
  assert.match(page, /export const dynamic = "force-dynamic"/);
  assert.doesNotMatch(page, /generateStaticParams/);
  assert.match(page, /getVisibleLookingBack/);
  const image = fs.readFileSync('app/looking-back/[slug]/opengraph-image.tsx', 'utf8');
  assert.match(image, /export const dynamicParams = true/);
  assert.match(image, /export const revalidate = 3600/);
  assert.match(image, /getVisibleLookingBack/);
  assert.match(fs.readFileSync('app/looking-back/page.tsx', 'utf8'), /export const revalidate = 3600/);
  assert.match(fs.readFileSync('app/sitemap.ts', 'utf8'), /export const revalidate = 3600/);
});

test('keepsakes carry the publication byline and no AI disclosure; the disclosure is on About', () => {
  assert.equal(LOOKING_BACK_BYLINE, 'The Liverpool Brief');
  const disclosure = /Written with AI|drafted with AI/;
  for (const file of ['app/looking-back/[slug]/page.tsx', 'app/looking-back/[slug]/opengraph-image.tsx', 'lib/content/looking-back.ts']) {
    const source = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(source, disclosure, file);
    assert.doesNotMatch(source, /Denny Regan/, file);
  }
  assert.match(fs.readFileSync('app/looking-back/[slug]/page.tsx', 'utf8'), /By \$\{LOOKING_BACK_BYLINE\}/);
  // The share image carries "THE LIVERPOOL BRIEF" as its masthead, never a personal name.
  assert.match(fs.readFileSync('lib/looking-back-card.tsx', 'utf8'), /THE LIVERPOOL BRIEF/);
  assert.doesNotMatch(fs.readFileSync('lib/looking-back-card.tsx', 'utf8'), /Denny Regan|Written with AI|drafted with AI/);
  for (const file of fs.readdirSync('content/looking-back').filter(name => name.endsWith('.md'))) assert.doesNotMatch(fs.readFileSync(path.join('content/looking-back', file), 'utf8'), disclosure);
});

test('About explains assisted writing once across formats and keeps illustration credits separate', () => {
  const read = file => fs.readFileSync(file, 'utf8');
  const about = read('app/about/page.tsx');
  assert.ok(about.includes('Looking Back brings together series, On This Day pieces, Match Revisited write-ups, biographies and season-by-season records of Liverpool’s past.</p>'));
  assert.equal(about.split('<h2>How we use AI</h2>').length, 2);
  assert.equal(about.split('The Liverpool Brief uses AI tools to help research and draft historical articles, match previews, reports and analysis from published sources. These pieces are checked and edited before publication.').length, 2);
  assert.ok(read('app/components/SiteHeader.tsx').includes('href="/about"'));
  for (const file of ['app/components/HistoryArticle.tsx', 'app/articles/[slug]/page.tsx', 'app/components/ArticleMeta.tsx', 'app/looking-back/match-revisited/[slug]/page.tsx', 'app/looking-back/explore/trophies/[slug]/page.tsx']) {
    assert.doesNotMatch(read(file), /written with AI|drafted with AI|AI assistance|How we use AI|centre-disclosure|ha-assistance/i, file);
  }
  assert.match(read('app/looking-back/explore/Collection.tsx'), /AI-generated illustrations/);
  assert.match(read('app/components/HistoryArticle.tsx'), /ha-route-table/);
});

test('The History retains Looking Back as its canonical hub in the five sections', async () => {
  const { sections } = await import('../lib/navigation.ts');
  assert.deepEqual(sections.map(s=>s.href), ['/magazine','/looking-back','/matches','/people','/my-liverpool']);
  assert.equal(sections[1].label,'The History');
  for (const dir of ['app/this-week', 'content/history', 'content/this-week']) assert.equal(fs.existsSync(dir), false);
});
