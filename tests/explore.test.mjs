import test from "node:test";
import assert from "node:assert/strict";
import { people, trophies, places, matches } from "../lib/content/explore.ts";
import { getLiveMatchRevisited } from "../lib/content/history.ts";
import { getResultArchive } from "../lib/content/league.ts";
import { fixtures, questions } from "../lib/explore.ts";
test("Top-flight titles are separate from Second Division and shared Shields remain marked", () => {
  const cups = trophies();
  assert.equal(cups.filter((t) => t.label === "Second Division").length, 1);
  assert.equal(cups[0].wins.length, 20);
  assert.equal(cups[1].wins.length, 4);
  assert.equal(
    cups
      .find((c) => c.label.includes("Shield"))
      .wins.filter((w) => /shared/i.test(w.detail)).length,
    5,
  );
});
test("All mapped games have a single live destination and league fixtures appear once", () => {
  const games = places().flatMap((p) => p.games);
  const dates = new Set(games.map((g) => g.date));
  assert.equal(dates.size, games.length);
  for (const m of getLiveMatchRevisited()) assert.ok(dates.has(m.eventDate));
  const { rows } = matches();
  assert.equal(new Set(rows.map((r) => r.date)).size, rows.length);
  assert.ok(rows.every((r) => r.venue && r.competition));
});
test("Daily quiz has five distinct games, four distinct choices and reproducible answers", () => {
  const league = fixtures(getResultArchive().seasons);
  const a = questions(league, "2026-12-12");
  assert.deepEqual(a, questions(league, "2026-12-12"));
  assert.notDeepEqual(a, questions(league, "2026-12-13"));
  assert.equal(new Set(a.map((q) => q.date)).size, 5);
  for (const q of a) {
    assert.equal(new Set(q.choices).size, 4);
    assert.ok(q.choices.includes(q.answer));
  }
});
test("Selection uses verified names, excludes manager-only records and keeps player managers", () => {
  const { list } = people();
  assert.ok(list.every((p) => p.name));
  assert.equal(list.find((p) => p.id === "kenny-dalglish").player, true);
  assert.equal(list.find((p) => p.id === "bill-shankly").player, false);
});
test("New reports keep cup venues, shoot-outs and league reports distinct", () => {
  const {rows, reports} = matches();
  for (const [date, venue] of [["1950-03-25","N"],["1978-03-29","A"],["2006-03-21","A"],["2018-04-04","H"],["2020-02-04","H"],["2022-01-20","A"],["2022-05-14","N"],["2024-02-25","N"]]) {
    assert.equal(rows.find(row => row.date === date)?.venue, venue);
  }
  for (const piece of getLiveMatchRevisited()) {
    const row = rows.find(r => r.date === piece.eventDate);
    assert.ok(row, piece.title);
    assert.ok((reports[row.date]?.href ?? row.href).endsWith("/"+piece.slug), piece.title);
  }
});

test("Neutral replays and finals map to their host city exactly once", () => {
  for (const [date, city] of [["1965-03-24", "Rotterdam"], ["1966-05-05", "Glasgow"]]) {
    assert.deepEqual(places().filter(p => p.games.some(g => g.date === date)).map(p => p.name), [city]);
  }
});

test("Cup reports retain their host, competition and replay distinction", () => {
  const { rows } = matches();
  for (const [date, venue, city, competition] of [
    ["1973-04-10", "H", "Liverpool", "UEFA Cup"],
    ["1977-04-06", "A", "Zürich", "European Cup"],
    ["1984-03-25", "N", "London", "League Cup"],
    ["1985-11-26", "H", "Liverpool", "League Cup"],
    ["1986-11-26", "H", "Liverpool", "League Cup"],
  ]) {
    const match = rows.find(r => r.date === date);
    assert.equal(match.venue, venue, date);
    assert.equal(match.competition, competition, date);
    assert.deepEqual(places().filter(p => p.games.some(g => g.date === date)).map(p => p.name), [city]);
  }
  assert.match(rows.find(r => r.date === "1986-11-26").reportCompetition, /replay/);
});

test("The eleven nineties reports have single destinations, host cities and correct venues", () => {
  const { rows, reports } = matches();
  const mapped = places();
  for (const [date, city, venue] of [
    ["1992-09-16", "Liverpool", "H"],
    ["1995-01-18", "Liverpool", "H"],
    ["1995-09-12", "Vladikavkaz", "A"],
    ["1996-12-17", "Liverpool", "H"],
    ["1999-12-12", "Huddersfield", "A"],
    ["1994-01-01", "Ipswich", "A"],
    ["1999-09-14", "Hull", "A"],
    ["1993-05-08", "Liverpool", "H"],
    ["1996-02-18", "Shrewsbury", "A"],
    ["1997-04-06", "Liverpool", "H"],
    ["1999-12-26", "Newcastle upon Tyne", "A"],
  ]) {
    const row = rows.find(r => r.date === date);
    assert.equal(row.venue, venue, date);
    const hosts = mapped.filter(p => p.games.some(g => g.date === date));
    assert.deepEqual(hosts.map(p => p.name), [city]);
    assert.equal(hosts[0].games.find(g => g.date === date).href, reports[date]?.href ?? row.href);
  }
});

test("The four First Division reports lead to the right league fixture and host city", () => {
  const { rows, reports } = matches();
  const mapped = places();
  for (const [date, city, venue] of [
    ["1980-10-18", "Liverpool", "A"],
    ["1982-01-26", "Nottingham", "A"],
    ["1983-01-03", "Liverpool", "H"],
    ["1986-03-15", "Southampton", "A"],
  ]) {
    assert.equal(rows.find(r => r.date === date).venue, venue, date);
    const hosts = mapped.filter(p => p.games.some(g => g.date === date));
    assert.deepEqual(hosts.map(p => p.name), [city]);
    assert.equal(hosts[0].games.find(g => g.date === date).href, reports[date].href);
  }
});

test("League reports and cup ties preserve their hosts, competitions and rounds", () => {
  const { rows, reports } = matches();
  const mapped = places();
  for (const [date, city, venue] of [
    ["1956-10-20", "Liverpool", "H"],
    ["1956-11-03", "Liverpool", "H"],
    ["1960-03-30", "Birmingham", "A"],
    ["1961-10-14", "Liverpool", "H"],
    ["1964-02-08", "Liverpool", "A"],
    ["1966-12-24", "London", "A"],
    ["1971-04-14", "Liverpool", "H"],
    ["1972-08-23", "London", "A"],
    ["1970-08-15", "Burnley", "A"],
    ["1974-04-27", "London", "A"],
    ["1974-08-31", "London", "A"],
    ["1978-04-01", "Birmingham", "A"],
    ["1982-02-13", "London", "A"],
    ["1982-09-14", "Dundalk", "A"],
    ["1982-12-11", "Liverpool", "H"],
    ["1984-10-28", "Nottingham", "A"],
  ]) {
    const row = rows.find(r => r.date === date);
    assert.equal(row.venue, venue, date);
    const hosts = mapped.filter(p => p.games.some(g => g.date === date));
    assert.deepEqual(hosts.map(p => p.name), [city]);
    assert.equal(hosts[0].games.find(g => g.date === date).href, reports[date]?.href ?? row.href);
  }
  assert.equal(rows.find(r => r.date === "1971-04-14").competition, "Inter-Cities Fairs Cup");
  const cup = rows.find(r => r.date === "1982-02-13");
  assert.equal(cup.competition, "FA Cup");
  assert.equal(cup.reportCompetition, "FA Cup fifth round");
  assert.equal(rows.find(r => r.date === "1982-09-14").competition, "European Cup");
  const pieces = getLiveMatchRevisited();
  assert.ok(!pieces.find(p => p.eventDate === "1982-12-11").players.includes("john-barnes"));
  assert.ok(pieces.find(p => p.eventDate === "1982-09-14").players.includes("ronnie-whelan"));
  assert.ok(pieces.find(p => p.eventDate === "1974-08-31").players.includes("phil-boersma"));
});


test("The 1901 and 1906 title reports have the correct venue and league destination", () => {
  const { rows, reports } = matches();
  const mapped = places();
  for (const [date, city, venue] of [
    ["1901-04-29", "West Bromwich", "A"],
    ["1906-04-21", "Liverpool", "H"],
  ]) {
    const row = rows.find(r => r.date === date);
    assert.equal(row.venue, venue);
    const hosts = mapped.filter(p => p.games.some(g => g.date === date));
    assert.deepEqual(hosts.map(p => p.name), [city]);
    assert.equal(hosts[0].games.find(g => g.date === date).href, reports[date].href);
  }
});

test("Porto 2018 belongs to the away first leg in the Champions League", () => {
  const date = "2018-02-14";
  const city = places().find(p => p.games.some(game => game.date === date));
  assert.equal(city?.name, "Porto");
  const game = matches().rows.find(row => row.date === date);
  assert.equal(game?.club, "FC Porto");
  assert.equal(game.venue, "A");
  assert.equal(game.competition, "Champions League");
  assert.equal(game.reportCompetition, "Champions League round of 16, first leg");
  assert.equal(game.href, "/looking-back/match-revisited/the-part-lovren-played-in-manes-first");
});

test("Palace and Sunderland reports distinguish neutral cup grounds from league venues", () => {
  const { rows, reports } = matches();
  const cities = places();
  for (const [date, city, venue, slug] of [
    ["1989-09-12", "Liverpool", "H", "the-width-of-a-post-between-one-apiece-and-two-up"],
    ["1990-04-08", "Birmingham", "N", "the-free-kick-liverpool-left-to-the-substitutes"],
    ["1992-05-09", "London", "N", "the-goal-steve-mcmanaman-barely-saw"],
    ["2014-05-05", "London", "A", "damien-delaney-scores-for-both-sides"],
  ]) {
    const games = rows.filter(row => row.date === date);
    assert.equal(games.length, 1, date);
    assert.equal(games[0].venue, venue, date);
    assert.equal(venue === "N" ? games[0].href : reports[date].href, "/looking-back/match-revisited/" + slug);
    assert.deepEqual(cities.filter(p => p.games.some(g => g.date === date)).map(p => p.name), [city]);
  }
});

test("The 1894 Test Match stays neutral and distinct from league results", () => {
  const { rows, reports } = matches();
  const games = rows.filter(row => row.date === "1894-04-28");
  assert.equal(games.length, 1);
  const [game] = games;
  assert.equal(game.club, "Newton Heath");
  assert.equal(game.competition, "Test Match");
  assert.equal(game.venue, "N");
  assert.equal(game.href, "/looking-back/match-revisited/the-free-kick-nobody-touched-at-ewood-park");
  assert.equal(reports[game.date], undefined);
  assert.equal(places().find(p => p.games.some(g => g.date === game.date))?.name, "Blackburn");
});

test("Cabinet honours, leg distinctions and the nine games to Rome", async () => {
  const { romeJourney } = await import("../lib/content/rome-journey.ts");
  const cups = trophies();
  const wins = cups.flatMap(c=>c.wins);
  assert.equal(cups.length,10);
  assert.equal(wins.length,73);
  assert.equal(wins.filter(w=>w.final).length,29);
  assert.equal(wins.filter(w=>w.leg).length,1);
  assert.equal(cups.find(c=>c.key==="european-cup-champions-league").wins.filter(w=>w.final).length,6);
  assert.match(cups.find(c=>c.key==="league-cup").wins.find(w=>w.id==="1983-84").final.label,/draw/);
  assert.equal(romeJourney().games.length,9);
  assert.deepEqual(romeJourney().games.filter(g=>g.report).map(g=>g.date),["1977-03-16","1977-04-06","1977-05-25"]);
  assert.ok(romeJourney(new Date("2020-01-01")).games.every(g=>!g.report));
});

test("The competition shelves account for every published report once, with separate Cup Winners’ Cup ties", async () => {
  const { trophyReading } = await import("../lib/content/trophy-reading.ts");
  const groups = trophyReading();
  assert.deepEqual(groups["Wartime football"].map(r => r.date), ["1915-11-06", "1916-10-14", "1917-10-06", "1919-01-01", "1919-05-31", "1940-12-25", "1942-04-18", "1943-03-13", "1943-11-13", "1944-05-13", "1945-03-24", "1945-04-28"]);
  assert.deepEqual(groups["Lancashire League"].map(r => r.date), ["1892-09-03"]);
  assert.deepEqual(groups["Expunged fixtures"].map(r => r.date), ["1939-09-02"]);
  const slugs = Object.values(groups).flat().map(r=>r.href.split("/").pop()).sort();
  assert.deepEqual(slugs,getLiveMatchRevisited().map(r=>r.slug).sort());
  assert.ok(groups["Cup Winners’ Cup"].length);
  assert.ok(groups["Test Match"].some(r=>r.date==="1894-04-28"));
  assert.equal(Object.values(trophyReading(new Date("2020-01-01"))).flat().length,0);
});

test("the four historical reports have one correct venue and city each", () => {
  const rows = matches().rows;
  const cities = places();
  for (const [date, city, venue] of [
    ["1914-04-25", "London", "N"],
    ["1923-04-21", "Liverpool", "H"],
    ["1930-12-06", "Sunderland", "A"],
    ["2014-11-04", "Madrid", "A"],
  ]) {
    assert.deepEqual(rows.filter(g => g.date === date).map(g => g.venue), [venue]);
    assert.deepEqual(cities.filter(c => c.games.some(g => g.date === date)).map(c => c.name), [city]);
  }
});

test("Four early reports match the existing results, including the recorded Woolwich name", () => {
  const { reports } = getResultArchive();
  const rows = matches().rows, cities = places();
  for (const [date, city, venue] of [
    ["1893-10-28", "London", "A"],
    ["1909-12-04", "Liverpool", "H"],
    ["1928-02-25", "Liverpool", "H"],
    ["1954-12-11", "Birmingham", "A"],
  ]) {
    assert.equal(reports[date]?.kind, "Match Revisited", date);
    if (date === "1893-10-28") assert.equal(reports[date].href, "/looking-back/match-revisited/five-goals-with-the-wind-at-woolwich");
    assert.deepEqual(rows.filter(g => g.date === date).map(g => g.venue), [venue]);
    assert.deepEqual(cities.filter(c => c.games.some(g => g.date === date)).map(c => c.name), [city]);
  }
});

test("Four early league results retain their correct opponent, ground and report", () => {
  const { reports } = getResultArchive();
  const rows = matches().rows, cities = places();
  for (const [date, city, venue, opponent] of [
    ["1893-09-02", "Middlesbrough", "A", "Middlesbrough Ironopolis"],
    ["1899-04-29", "Birmingham", "A", "Aston Villa"],
    ["1908-03-25", "Liverpool", "H", "Manchester United"],
    ["1954-04-17", "Liverpool", "H", "Cardiff City"],
  ]) {
    assert.equal(reports[date]?.kind, "Match Revisited", date);
    assert.deepEqual(rows.filter(g => g.date === date).map(g => [g.club, g.venue]), [[opponent, venue]]);
    assert.deepEqual(cities.filter(c => c.games.some(g => g.date === date)).map(c => c.name), [city]);
  }
});

test("The two early FA Cup reports keep their own venue and direct destination", () => {
  const { rows, reports } = matches();
  for (const [date, venue, slug] of [
    ["1914-01-31", "H", "the-wind-behind-gillingham"],
    ["1932-01-23", "A", "chesterfields-guide-to-harold-barton"],
  ]) {
    const game = rows.find(row => row.date === date);
    assert.equal(game.venue, venue);
    assert.equal(game.href, "/looking-back/match-revisited/" + slug);
    assert.equal(reports[date], undefined);
  }
});
