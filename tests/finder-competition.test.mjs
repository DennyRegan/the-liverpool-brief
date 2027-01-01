import test from "node:test";
import assert from "node:assert/strict";
import { matches } from "../lib/content/explore.ts";
import { finderFilters } from "../lib/library-search.ts";
import { competitionOptions, matchesCompetition } from "../lib/finder-competition.ts";

const { rows } = matches();
const options = competitionOptions(rows.map(row => row.competition));

test("Every existing Finder option remains addressable, without duplicate choices", () => {
  assert.equal(new Set(options).size, options.length);
  for (const r of rows) {
    assert.ok(options.includes(r.competition));
    assert.ok(matchesCompetition(r.competition, r.competition));
    assert.ok(matchesCompetition("", r.competition));
  }
});

test("A saved FA Cup query includes Everton on 9 January 1932 and retains its third-round label", () => {
  const q = finderFilters(new URLSearchParams("filters=1&club=Everton&competition=FA+Cup&from=1932-01-09&until=1932-01-09"));
  const found = rows.filter(r => r.date >= q.from && r.date <= q.until &&
    r.club === q.club && matchesCompetition(q.competition, r.competition));
  assert.equal(found.length, 1);
  assert.equal(found[0].reportCompetition, "FA Cup 3rd round");
  assert.equal(found[0].href, "/looking-back/match-revisited/1932-01-09-everton");
});

test("Existing replay, qualifying and second-leg selections stay exact", () => {
  for (const [stage, parent] of [
    ["FA Cup first qualifying round", "FA Cup"],
    ["FA Cup 1st round replay", "FA Cup"],
    ["FA Cup 2nd round", "FA Cup"],
    ["FA Cup 3rd round", "FA Cup"],
    ["FA Cup 4th round", "FA Cup"],
    ["Champions League third qualifying round, second leg", "Champions League"],
    ["European Super Cup, second leg", "European Super Cup"],
  ]) {
    assert.ok(options.includes(stage) && options.includes(parent));
    assert.ok(matchesCompetition(parent, stage));
    assert.deepEqual(rows.filter(m => matchesCompetition(stage, m.competition)),
      rows.filter(m => m.competition === stage));
    assert.equal(matchesCompetition(stage, parent), false);
  }
});

test("Do not widen a search by prefix or rename historical competitions", () => {
  for (const [query, other] of [
    ["European Cup", "European Cup Winners’ Cup"],
    ["European Cup", "Champions League third qualifying round, second leg"],
    ["UEFA Super Cup", "European Super Cup, second leg"],
    ["European Super Cup", "UEFA Super Cup"],
    ["FA Cup", "FA Cup (wartime)"],
    ["FA Cup", "League Cup"],
    ["UEFA Cup", "Europa League"],
    ["Charity Shield", "Community Shield"],
    ["First Division", "First Division (expunged)"],
  ]) assert.equal(matchesCompetition(query, other), false);
});
