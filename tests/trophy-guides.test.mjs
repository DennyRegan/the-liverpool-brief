import {socialMetadata} from "../lib/social-metadata.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { liveGuides } from "../lib/content/trophy-guides.ts";
import { getLiveMatchRevisited } from "../lib/content/history.ts";
import { getLibrary } from "../lib/content/library.ts";
import { findRows } from "../lib/library-search.ts";
import { research } from "../lib/content/research.ts";
import { getPublicSitemap } from "../lib/content/sitemap.ts";
import { getResultArchive } from "../lib/content/league.ts";
import { matchReferences } from "../lib/content/references.ts";
import { matches, places, trophies } from "../lib/content/explore.ts";
import { cupReport } from "../lib/content/rivals.ts";
import cups from "../lib/content/cup-games.json" with { type: "json" };

const now = new Date("2026-12-21T00:00:00Z"),
  before = new Date(now - 1);
test("Trophy readings and match accounts share one address each across discovery", () => {
  const guides = liveGuides(now),
    reports = getLiveMatchRevisited(now).filter((m) => m.aiAssisted);
  assert.equal(liveGuides(before).length, 0);
  assert.equal(getLiveMatchRevisited(before).length, 160);
  assert.equal(getLiveMatchRevisited(now).filter(m=>!m.aiAssisted).length,172);
  // The early reports share the same Monday visibility window as the original release.
  const original = getLiveMatchRevisited(now).filter(m => m.date <= "2026-12-22");
  assert.equal(original.length, 199);
  assert.equal(original.filter(m => m.aiAssisted).length, 27);
  assert.equal(getLiveMatchRevisited(now).length, 332);
  assert.equal(guides.length, 38);
  assert.equal(reports.length, 160);
  const rows = getLibrary(now),
    docs = research(now),
    paths = new Set(getPublicSitemap().map((x) => new URL(x.url).pathname));
  const list = [
    ...guides,
    ...reports.map((m) => ({
      ...m,
      href: "/looking-back/match-revisited/" + m.slug,
    })),
  ];
  assert.equal(new Set(list.map((a) => a.href)).size, guides.length + reports.length);
  for (const a of list) {
    assert.ok(paths.has(a.href), a.href);
    assert.equal(new URL(socialMetadata(a.title, a.title, a.href).openGraph.images[0].url).pathname,"/social/anfield-676b1599.jpg");
    assert.equal(docs.filter((d) => d.href === a.href).length, 1, a.href);
    assert.equal(
      findRows(rows, a.title).filter((r) => r.href === a.href).length,
      1,
      a.href,
    );
  }
  const room = trophies();
  for (const g of guides.filter((g) => g.shelf !== "heritage")) {
    const c = room.find((c) => c.key === g.shelf);
    assert.ok(
      c && (!g.season || c.wins.some((w) => w.id === g.season)),
      g.slug,
    );
  }
});
test("New results keep fixture identity, venue, shootouts, map and evidence", () => {
  const games = matches().rows,
    locations = places(),
    reports = getLiveMatchRevisited(now);
  const { cupReading } = getResultArchive(now);
  for (const [date, city, venue] of [
    ["1982-01-02", "Swansea", "A"],
    ["1966-08-13", "Liverpool", "A"],
    ["1977-12-06", "Liverpool", "H"],
    ["1922-04-17", "Liverpool", "H"],
    ["2025-04-27", "Liverpool", "H"],
    ["2019-08-14", "Istanbul", "N"],
    ["2022-02-27", "London", "N"],
    ["2022-07-30", "Leicester", "N"],
    ["2019-12-18", "Doha", "N"],
    ["2019-12-21", "Doha", "N"],
  ]) {
    assert.deepEqual(
      locations
        .filter((p) => p.games.some((g) => g.date === date))
        .map((p) => p.name),
      [city],
    );
    assert.deepEqual(
      games.filter((g) => g.date === date).map((g) => g.venue),
      [venue],
    );
    assert.ok(matchReferences(date).length);
    if (venue === "N") assert.ok(cupReading[date]);
    const row = cups.find((r) => r.date === date);
    if (row) {
      assert.ok(cupReport(row, reports));
      assert.equal(cupReport({ ...row, score: "9-9" }, reports), undefined);
      assert.equal(
        cupReport({ ...row, competition: "FA Cup" }, reports),
        undefined,
      );
    }
  }
});

test("Ten League Cup journeys, companions and six neutral finals retain their destinations", () => {
  const guides = liveGuides(now).filter(g => g.shelf === "league-cup");
  const wins = trophies().find(c => c.key === "league-cup").wins;
  assert.equal(wins.length, 10);
  for (const w of wins)
    assert.equal(guides.filter(g => g.slug === w.id+"-league-cup" && g.season === w.id).length, 1);
  assert.equal(guides.filter(g => g.season === "2021-22").length, 2);
  assert.deepEqual(guides.filter(g => !g.season).map(g => g.slug), ["eight-hours-at-wembley","four-league-cups"]);
  const rows = matches().rows, cities = places(), reports = getLiveMatchRevisited(now);
  const { cupReading } = getResultArchive(now);
  for (const [date, city] of [
    ["1995-04-02","London"], ["2001-02-25","Cardiff"], ["2003-03-02","Cardiff"],
    ["2012-02-26","London"], ["2001-08-24","Monaco"], ["2005-08-26","Monaco"],
  ]) {
    assert.deepEqual(rows.filter(r => r.date === date).map(r => r.venue), ["N"]);
    assert.deepEqual(cities.filter(c => c.games.some(g => g.date === date)).map(c => c.name), [city]);
    const games = reports.filter(r => r.eventDate === date);
    assert.equal(games.length, 1);
    assert.ok(cupReading[date].href.endsWith("/"+games[0].slug));
    assert.ok(matchReferences(date).length);
    const row = cups.find(c => c.date === date);
    if (row) assert.ok(cupReport(row, reports));
  }
  assert.deepEqual(reports.find(r => r.eventDate === "2005-08-26").players,
    ["dietmar-hamann","jamie-carragher","djibril-cisse","luis-garcia"]);
});

test("the Shield and Hamburg link to the specific honour and the UEFA essay spans seasons", () => {
  const room = trophies();
  for (const [shelf, season, slug, label, date] of [
    ["charity-community-shield", "1966-67", "a-city-divided-a-shield-between-them", "Read the match", "1966-08-13"],
    ["european-super-cup", "1977-78", "the-night-keegan-came-home", "Second leg", "1977-12-06"],
  ]) {
    const href = "/looking-back/match-revisited/" + slug;
    const win = room.find(c => c.key === shelf).wins.find(w => w.id === season);
    assert.equal(win.final.href, href);
    assert.equal(win.final.label, label);
    assert.equal(room.flatMap(c => c.wins).filter(w => w.final?.href === href).length, 1);
    assert.equal(getResultArchive(now).cupReading[date].href, href);
  }
  const essay = liveGuides(now).filter(g => g.slug === "the-other-european-treble");
  assert.equal(essay.length, 1);
  assert.equal(essay[0].shelf, "uefa-cup");
  assert.equal(essay[0].season, undefined);
});
