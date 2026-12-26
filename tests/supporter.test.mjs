import { test } from "node:test";
import assert from "node:assert/strict";
import { research, results, similar } from "../lib/content/research.ts";
test("Full text preserves publication boundaries, word order and accents", () => {
  const all = research();
  console.log(all.length, "records");
  assert(results(all, "kenny dalglish").some((h) => h.kind === "Managers"));
  assert(
    results(all, "shareholders", "Series").some((h) =>
      h.href.endsWith("/the-reluctant-successor"),
    ),
  );
  assert(
    !results(research(new Date("2026-11-01")), "shareholders", "Series").some(
      (h) => h.href.includes("paisley"),
    ),
  );
  assert(results(all, "jurgen klopp", "Biographies", true).length);
  assert(similar("Dalglsih", "Dalglish"));
  assert(!results(all, "!!!").length);
});
import { ground } from "../lib/content/ground.ts";
import { timeMachineIndex } from "../lib/content/time-machine.ts";
test("Anfield chapters lead to a recorded year and distinct reports", () => {
  const { events, games: current } = ground();
  const home = ["1908-03-25", "1954-04-17", "1909-12-04", "1928-02-25", "1923-04-21", "1977-12-06", "1922-04-17", "2025-04-27", "1933-02-11", "1906-04-21", "1956-10-20", "1956-11-03", "1961-10-14", "1971-04-14", "1982-12-11", "1993-05-08", "1997-04-06", "1992-09-16", "1995-01-18", "1996-12-17", "1983-01-03", "1973-04-10", "1973-09-22", "1976-03-27", "1978-04-08", "1979-02-03", "1985-11-26", "1986-11-26", "1966-04-19", "1971-03-10", "1973-11-06", "1989-09-12"];
  const early = ["1894-11-17", "1896-02-18", "1914-02-25", "1928-12-26", "1932-02-27", "1935-09-07", "1950-03-04"];
  early.push("1892-09-03", "1893-09-09", "1894-04-14", "1899-10-21", "1902-12-06", "1905-04-22", "1905-04-29", "1909-02-06", "1911-04-29", "1911-11-18", "1912-10-19", "1914-10-31", "1917-10-06", "1922-09-06", "1925-02-07", "1926-09-11", "1927-01-12", "1934-05-02", "1935-04-20", "1937-05-01", "1938-09-10", "1939-09-02", "1940-12-25", "1943-11-13", "1945-03-24", "1948-03-06", "1949-01-29", "1953-04-25", "1954-08-21", "1955-11-26", "1956-02-22", "1957-05-01", "1957-11-23", "1959-09-09", "1959-11-21");
  assert.ok(!current.some(g => g.date === "1948-01-24"));
  home.push(...early, "1991-11-06", "2010-09-25", "1900-09-01", "1914-01-31", "1922-04-15", "1897-09-25", "1935-03-20", "1948-04-21", "1951-01-20", "1992-04-26", "1994-01-04", "1993-01-13", "1995-10-31", "1997-11-04", "1999-01-16", "2000-03-25", "2002-05-08", "2003-02-05", "2007-10-03", "2008-08-27", "1992-09-22", "2009-10-20");
  assert.ok(!current.some(g => g.date === "1998-11-03" || g.date === "2003-10-29"));
  assert.equal(current.length, 104 + early.length);
  assert.equal(new Set(current.map(g => g.href)).size, 104 + early.length);
  for (const date of home) assert.equal(current.filter(g => g.date === date).length, 1, date);
  assert.ok(!current.some(g => g.date === "1966-08-13" || g.date === "1980-10-18" || g.date === "1964-02-08"), "Goodison Park is not Anfield");
  const allGames = current.filter(g => !home.includes(g.date));
  const trial = ["2018-01-14", "2018-12-02", "1964-02-29", "1976-04-28", "1981-01-31", "1988-04-04", "2016-05-05", "1979-05-08", "1987-10-17", "2018-12-11", "1974-01-05", "2023-12-03", "1962-01-13", "1982-05-15", "2008-04-08", "2009-04-21"];
  const additional = ["2019-10-30", "1960-04-16", "1967-11-07", "1975-09-30", "1963-09-28"];
  for (const date of additional) assert.equal(allGames.filter(g => g.date === date).length, 1);
  const previous = allGames.filter(g => !additional.includes(g.date));
  const games = previous.filter(g => !trial.includes(g.date));
  assert.equal(previous.length, 45);
  assert.equal(new Set(allGames.map(g => g.href)).size, 50);
  assert.equal(allGames.length, 50);
  for (const day of trial) assert.equal(allGames.filter(g => g.date === day).length, 1);
  assert.ok(!allGames.some(g => g.date === "1962-09-22"));
  const { years } = timeMachineIndex();
  assert(events.every((e) => years.includes(e.year)));
  assert.equal(events.length, 7);
  const added = ["1962-08-18", "1964-04-18", "1964-09-19", "1964-11-25", "1965-09-25", "1970-11-21", "1976-04-03", "1978-09-02", "1995-05-14"];
  assert.equal(new Set(games.filter(g => !added.includes(g.date)).map(g => g.href)).size, 20);
  assert.equal(new Set(games.map(g => g.href)).size, 29);
  for (const day of added) assert.ok(games.some(g => g.date === day), day);
  assert.ok(!games.some(g => g.date === "2001-04-16"), "Goodison Park is not Anfield");
  for (const date of ["1962-01-06", "1962-04-21", "1969-04-28", "1997-03-10", "2002-03-19", "2015-12-13"])
    assert.ok(games.some(g => g.date === date), date);
});
import { transfers, movement } from "../lib/content/transfers.ts";
test("Movement filters retain the exact season, deal and named player", () => {
  const rows = transfers();
  assert(rows.every((r) => r.name && r.sourceIds.length));
  assert.equal(
    movement(rows, "Celtic", "1977-78", "in", "permanent")[0].personId,
    "kenny-dalglish",
  );
  assert.equal(
    movement(rows, "", "", "in").length + movement(rows, "", "", "out").length,
    rows.length,
  );
});
import { rivals, rivalry } from "../lib/content/rivals.ts";
test("League splits recombine and European reports never count as league games", () => {
  for (const slug of rivals.keys()) {
    const a = rivalry(slug);
    assert(a.all.length || a.matches.length);
    assert.equal(
      a.total.played,
      rivalry(slug, "H").total.played + rivalry(slug, "A").total.played,
    );
  }
  assert.equal(rivalry("real-madrid").total.played, 0);
  assert.equal(rivalry("unknown"), undefined);
});
import { europe } from "../lib/content/europe.ts";
test("European reports map once and match the right competition", () => {
  const { campaigns, cities } = europe();
  assert.equal(
    campaigns.filter((c) => c.id === "european-cup" && c.won).length,
    6,
  );
  assert.deepEqual(
    campaigns.flatMap((c) => c.reports.map((r) => r.href)).sort(),
    cities.flatMap((c) => c.games.map((g) => g.href)).sort(),
  );
  assert.equal(
    campaigns.find((c) => c.season === "2004-05" && c.won).reports.length,
    2,
  );
});
import { recordBook } from "../lib/content/record-book.ts";
test("Scoring table and milestone counts include all ties and completed intervals", () => {
  const { total: t, scorers, marks, leaders } = recordBook();
  assert.equal(scorers[0].goals, 47);
  assert.equal(scorers[0].id, "ian-rush");
  assert.equal(leaders.flatMap((p) => p.rows).length, scorers.length);
  assert.equal(
    marks.length,
    Math.floor(t.played / 500) +
      Math.floor(t.wins / 500) +
      Math.floor(t.scored / 1000),
  );
  console.log(t.played, marks.length);
});
import { chosen, personalYears } from "../lib/personal.ts";
test("Dashboard rejects stale or external entries and totals from the selected season", () => {
  const rows = [
    { id: "a", titles: 0, honours: 1 },
    { id: "b", titles: 1, honours: 2 },
  ];
  assert.deepEqual(chosen("b\nb\nhttps://other.example", rows), [rows[1]]);
  assert.deepEqual(personalYears("b", rows), {
    seasons: 1,
    honours: 2,
    titles: 1,
  });
  assert.equal(personalYears("unknown", rows), undefined);
});
test("Match searches use fixture dates and find metadata without inventing passages",()=>{
 const docs=research(new Date("2026-12-13T12:00:00Z"))
 const match=results(docs,"Istanbul","Matches")[0]
 assert.equal(match.date,"2005-05-25")
 assert.ok(results(docs,"2005-05-25","Matches").some(h=>h.href===match.href))
})
