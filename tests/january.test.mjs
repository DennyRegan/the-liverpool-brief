import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyReading} from '../lib/content/anniversary.ts';
import {getVisibleLookingBackPiece, getLookingBack} from '../lib/content/looking-back.ts';
import {liveFrom} from '../lib/content/go-live.ts';
import cards from '../content/looking-back/anniversary-cards.json' with {type:'json'};

test('anniversary cards use a live biography on its historical day', () => {
  assert.equal(new Set(cards.map(c => c.eventDate.slice(5))).size, cards.length);
  for (const card of cards) {
    const [lead] = dailyReading(new Date('2027-' + card.eventDate.slice(5) + 'T00:00:00Z'));
    assert.equal(lead.href, '/looking-back/biographies/' + card.slug);
    assert.equal(lead.event, card.eventDate);
    assert.equal(lead.title, card.title);
    assert.equal(lead.excerpt, card.excerpt);
  }
});

test('January pieces open only on the Monday of publication, then recur by event date', () => {
  const prod = { VERCEL_ENV: 'production' };
  for (const article of getLookingBack().filter(p => p.date.startsWith('2027-01-'))) {
    assert.equal(article.date.slice(5), article.eventDate.slice(5));
    const monday = Date.parse(liveFrom(article) + 'T00:00:00Z');
    assert.equal(getVisibleLookingBackPiece(article.slug, new Date(monday - 1), prod), undefined);
    assert.equal(getVisibleLookingBackPiece(article.slug, new Date(monday), prod)?.slug, article.slug);
    const href = '/looking-back/' + article.slug;
    assert.ok(dailyReading(new Date(article.date)).some(item => item.href === href));
    assert.ok(dailyReading(new Date('2028-' + article.eventDate.slice(5))).some(item => item.href === href));
  }
});
