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
  assert.equal(getLiveMatchRevisited(now).length,179);
  assert.equal(guides.length, 25);
  assert.equal(reports.length, 7);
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
  assert.equal(new Set(list.map((a) => a.href)).size, 32);
  for (const a of list) {
    assert.ok(paths.has(a.href), a.href);
    assert.equal(new URL(socialMetadata(a.title, a.title, a.href).openGraph.images[0].url).pathname,a.href+"/opengraph-image");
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
