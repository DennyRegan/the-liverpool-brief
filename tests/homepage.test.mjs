import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { selectHomeLead, selectHomePage, LeadOverrideSchema, activePinnedHref } from '../lib/content/homepage.ts';
const at = iso => new Date(iso);
const now = at('2026-10-10T12:00:00Z');
const a = { date: '2026-10-10', href: '/articles/a', category: 'Analysis' };
const b = { date: '2026-10-09', href: '/archive/b', category: 'Opinion' };
const pin = { href: b.href, startsAt: '2026-10-09T12:00:00Z', expiresAt: '2026-10-11T12:00:00Z' };

test('lead selects newest Opinion/Analysis deterministically without mutating or admitting History/future writing', () => {
  const input = [b, { ...a, href: '/articles/z' }, a, { ...a, date: '2026-10-11' }, { ...a, date: '2026-10-10', editorialMode: 'factual', href: '/archive/history' }];
  const before = structuredClone(input);
  assert.equal(selectHomeLead(input, now), a); assert.deepEqual(input, before);
  assert.equal(selectHomeLead([], now), undefined);
  assert.equal(selectHomeLead([b], at('2027-01-01T12:00:00Z')), b);
});
test('lead override starts inclusively, expires exclusively, and falls back for unavailable targets', () => {
  assert.equal(selectHomeLead([a,b], at(pin.startsAt), pin), b);
  assert.equal(selectHomeLead([a,b], at(pin.expiresAt), pin), a);
  assert.equal(selectHomeLead([a,b], now, { ...pin, startsAt: '2026-10-10T12:00:00.001Z' }), a);
  assert.equal(selectHomeLead([a], now, pin), a);
  assert.equal(selectHomeLead([a,b], now, { ...pin, href: '/archive/missing' }), a);
  assert.equal(selectHomeLead([a,b], now, { ...pin, href: '/archive/history' }), a);
});
test('override validation rejects malformed, unbounded and reversed selections', () => {
  assert.ok(LeadOverrideSchema.safeParse(null).success);
  assert.ok(LeadOverrideSchema.safeParse(pin).success);
  for (const value of [{ ...pin, expiresAt: '2026-10-20T12:00:00Z' }, { ...pin, expiresAt: pin.startsAt }, { ...pin, href: '/history' }, { href: '/articles/a' }, { ...pin, unknown: true }]) assert.equal(LeadOverrideSchema.safeParse(value).success, false);
});
test('London midnight determines publication eligibility', () => {
  assert.equal(selectHomeLead([a], at('2026-10-09T23:00:00Z')), a);
  assert.equal(selectHomeLead([a], at('2026-10-09T22:59:59Z')), undefined);
});

const column = { date: '2026-10-10', href: '/articles/column', category: 'Opinion', tags: ['regan-on-football'] };
const ordinary = [a, b, { ...a, href: '/articles/more', date: '2026-10-09' }, { ...b, href: '/articles/extra' }];
const histories = Array.from({length: 5}, (_, i) => ({ date: '2026-10-10', href: `/archive/history-${i}`, category: 'History', editorialMode: 'factual' }));
const cards = selection => [selection.lead, selection.column].filter(Boolean);

test('homepage shows the lead and the column only, with no History story and no list of more articles', () => {
  const input = [...histories, column, ...ordinary, { ...column, href: '/articles/previous-column', date: '2026-10-08' }];
  const before = structuredClone(input);
  const selected = selectHomePage(input, now);
  assert.equal(selected.lead, a);
  assert.equal(selected.column, column);
  assert.equal('more' in selected, false);
  assert.equal('history' in selected, false);
  assert.ok(cards(selected).every(a => a.category !== 'History'));
  assert.equal(cards(selected).length, 2);
  assert.equal(new Set(cards(selected).map(a => a.href)).size, 2);
  assert.deepEqual(input, before);
});

test('the column never takes a Liverpool slot, even when an active override names it', () => {
  const override = { ...pin, href: column.href };
  const selected = selectHomePage([...histories, column, ...ordinary], now, override);
  assert.equal(selected.lead, a);
  assert.equal(selected.column, column);
  assert.ok(!selected.lead.tags?.includes('regan-on-football'));
  assert.equal(cards(selected).filter(a => a.href === column.href).length, 1);
  assert.equal(selectHomePage([column, ...ordinary], at(pin.expiresAt), override).lead, a);
  assert.equal(selectHomePage([column, ...ordinary], now, pin).lead, b);
});

test('homepage shows a single piece without a column and never fills shortages with History or older editions', () => {
  assert.equal(cards(selectHomePage([...histories, ...ordinary], now)).length, 1);
  // With no Liverpool writing, the lead stays empty rather than using the column.
  const sparse = selectHomePage([...histories, column], now);
  assert.equal(sparse.lead, undefined);
  assert.equal(sparse.column, column);
  assert.equal(cards(sparse).length, 1);
  assert.deepEqual(cards(selectHomePage([], now)), []);
  assert.equal(cards(selectHomePage(histories, now)).length, 0);
});

test('homepage excludes future dates and deduplicates canonical URLs', () => {
  const news = ordinary[2];
  const future = { ...column, date: '2026-10-11' };
  const selected = selectHomePage([news, news, future, ...histories], now);
  assert.equal(selected.lead, news);
  assert.equal(selected.column, undefined);
  assert.equal(cards(selected).length, 1);
  assert.equal(selectHomePage([future], at('2026-10-10T23:00:00Z')).column, future);
  assert.equal(selectHomePage([future], at('2026-10-10T23:00:00Z')).lead, undefined);
});

test('home leads with the magazine and four other sections without a feature directory', () => {
  const page = fs.readFileSync('app/page.tsx', 'utf8');
  assert.doesNotMatch(page, /selectNewestLead|Latest writing|HistoryLatest|home-recent-heading/);
  assert.match(page, /href="\/magazine"/);
  assert.match(page, /sections.slice\(1\)/);
  assert.doesNotMatch(page, /explorePath|className="directory"/);
  assert.match(page, /getNewsletterConfig\(\) && <NewsletterInvitation/);
});

test('Analysis pieces can take Latest writing like any other Liverpool piece', () => {
  const analysis = (href, date) => ({ date, href, category: 'Analysis' });
  const selected = selectHomePage([analysis('/articles/analysis-new', '2026-10-10'), analysis('/articles/analysis-old', '2026-10-08'), b, column], now);
  assert.equal(selected.lead.href, '/articles/analysis-new');
  assert.equal(selected.column, column);
});


test('the homepage lead is the single newest piece of any kind, writing wins a tie, and an active pin beats date order', async () => {
  const { selectNewestLead } = await import('../lib/content/home-lead.ts');
  const article = { date: '2026-11-02', href: '/articles/a', item: 'liverpool-opinion' };
  const column = { date: '2026-11-06', href: '/articles/c', item: 'football-observed' };
  const biography = { date: '2026-11-10', href: '/looking-back/biographies/b', item: 'biography' };
  const partOne = { date: '2026-11-05', href: '/looking-back/series/s/part-1', item: 'part-one' };
  assert.equal(selectNewestLead([article, column, biography]), 'biography');
  assert.equal(selectNewestLead([article, column]), 'football-observed');
  assert.equal(selectNewestLead([article, { ...biography, date: '2026-11-02' }]), 'liverpool-opinion');
  assert.equal(selectNewestLead([]), undefined);
  assert.equal(selectNewestLead([article, column, biography, partOne], partOne.href), 'part-one');
  assert.equal(selectNewestLead([article, column, biography], partOne.href), 'biography');
});

test('a pin may name a series part, and is active only between its start and expiry', () => {
  const part = { ...pin, href: '/looking-back/series/klopps-liverpool/the-inheritance' };
  assert.ok(LeadOverrideSchema.safeParse(part).success);
  assert.equal(LeadOverrideSchema.safeParse({ ...part, href: '/looking-back/series/klopps-liverpool' }).success, false);
  assert.equal(activePinnedHref(part, at(part.startsAt)), part.href);
  assert.equal(activePinnedHref(part, at(part.expiresAt)), undefined);
  assert.equal(activePinnedHref(null, now), undefined);
});

test('the selected essay resolves to a retained canonical URL', async () => {
  const { getWriting } = await import('../lib/content/writing.ts');
  const page = fs.readFileSync('app/page.tsx', 'utf8');
  const href = '/archive/ray-kennedy-on-the-left-of-midfield';
  assert.ok(page.includes(`a.href === "${href}"`));
  const writing = getWriting();
  assert.equal(writing.filter(a => a.href === href).length, 1);
  assert.equal(writing.find(a => a.href === href)?.staffFeature, true);
  assert.equal(writing.filter(a => a.href === "/archive/liverpool-sold-their-best-player").length, 1);
});
