import { loadPack } from "../lib/exhibition/pack.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  fixtures,
  collection,
  through,
  exhibitionEnabled,
} from "../lib/exhibition/season.ts";
import { approvedSchema } from "../lib/exhibition/pack.ts";
import { checkedTable } from "../lib/exhibition/race.ts";
const season = "1976-77",
  games = fixtures(season);
test("Chronology is a positive list and never exposes future records", () => {
  assert.equal(games.length, 62);
  const future = games.map((g) => ({ ...g, retrospective: true }));
  for (let i = 1; i <= 62; i++) {
    const rows = through(future, String(i));
    assert.deepEqual(
      rows.map((g) => g.iso),
      games.slice(0, i).map((g) => g.iso),
    );
    assert.ok(
      rows.every(
        (g) =>
          !g.key &&
          !g.retrospective &&
          !g.article &&
          !g.writeUp &&
          !g.fixtureSource &&
          !g.campaignSource,
      ),
    );
  }
  assert.equal(through(games, "999").length, 1);
  assert.equal(exhibitionEnabled("1983-84"), false);
});
test("Read only one work and preserve the reviewed article relationships", () => {
  const c = collection(season, games);
  assert.ok(c.pack.entries.every((e) => !e.body));
  for (const e of c.pack.entries.filter((e) => e.id.startsWith("lb-"))) {
    const selected = collection(season, games, e.id).pack.entries.filter(
      (x) => x.body,
    );
    assert.deepEqual(
      selected.map((x) => x.id),
      [e.id],
    );
    for (const g of games.filter((g) => g.article?.href === e.canonical))
      assert.ok(e.games.includes(g.number));
  }
  assert.equal(c.rounds.length, 4);
});
test("Season conflicts and untracked media block intake", () => {
  const item = {
    kind: "profile",
    people: ["kevin-keegan"],
    title: "Test",
    body: "Test",
    id: "test",
    sources: ["test"],
  };
  const parse = (fields) =>
    approvedSchema.parse({
      season,
      pack: {
        entries: [{ ...item, ...fields }],
        sources: [{ label: "Test", id: "test", url: "https://example.org" }],
      },
    });
  parse({ goals: 20 });
  for (const fields of [
    { appearances: 999 },
    { goals: 19 },
    { goals: 999 },
    { kind: "event", date: "2999-01-01" },
    { kind: "fixture", games: [62], date: "1977-05-21" },
    {
      images: [
        {
          src: "/exhibitions/1976-77/test.jpg",
          credit: "Test",
          view: "Test",
          rights: "Test",
          alt: "Test",
        },
      ],
    },
  ])
    assert.throws(() => parse(fields));
});
test("Table guard accepts a balanced synthetic two-club return", () => {
  const g = {
    ...games[0],
    cup: "League",
    opponent: "Test",
    position: 1,
    gf: 1,
    ga: 0,
  };
  const source = "https://example.org";
  const sheet = {
    date: g.iso,
    season,
    status: "approved",
    source,
    rulesSource: source,
    pointsForWin: 2,
    clubs: [
      {
        club: "Liverpool",
        played: 1,
        won: 1,
        drawn: 0,
        lost: 0,
        gf: 1,
        ga: 0,
        points: 2,
      },
      {
        club: "Test",
        played: 1,
        won: 0,
        drawn: 0,
        lost: 1,
        gf: 0,
        ga: 1,
        points: 0,
      },
    ],
  };
  assert.equal(checkedTable(sheet, season, [g], 2)?.clubs[0].remaining, 1);
});

test("The released 1976–77 museum has every fixture and only the two licensed photographs", () => {
  assert.equal(exhibitionEnabled(season), true);
  const media = loadPack(season).entries.flatMap(e => e.images);
  assert.deepEqual(media.map(m => m.src), ["james-street","sandhills"].map(name => "/exhibitions/1976-77/"+name+".jpg"));
  assert.ok(media.every(m => m.rights.includes("CC BY-SA 2.0") && m.credit.includes("Dr Neil Clifton")));
  const { entries } = collection(season, games).pack;
  const published = entries.filter(e => !e.id.startsWith("lb-"));
  assert.equal(published.length, 179);
  assert.equal(published.filter(e => e.kind === "chapter").length, 10);
  assert.deepEqual(published.filter(e => e.kind === "fixture").map(e => [e.games[0],e.date]), games.map(g => [g.number,g.iso]));
  assert.equal(published.filter(e => e.kind === "object").length, 19);
  assert.ok(published.every(e => e.byline === "The Liverpool Brief"));
});
