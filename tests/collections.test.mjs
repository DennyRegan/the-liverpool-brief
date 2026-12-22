import test from "node:test";
import assert from "node:assert/strict";
import { managers } from "../lib/content/managers.ts";
test("Manager records separate caretaker and joint seasons", () => {
  const all = managers(),
    find = (id) => all.find((m) => m.id === id);
  assert.equal(find("bob-paisley").titles, 6);
  assert.equal(find("bob-paisley").record.played, 378);
  assert.equal(find("phil-thompson").record.played, 0);
  assert.equal(find("jurgen-klopp").record.played, 304);
  for (const m of all)
    assert(m.campaigns.every((c) => c.managers.length === 1 || c.note));
});
import { directory } from "../lib/content/directory.ts";
import { filterPlayers } from "../lib/content/directory-filter.ts";
test("Directory links Liverpool players only and filters scorers within a season", () => {
  const rows = directory();
  assert.equal(new Set(rows.map((p) => p.id)).size, rows.length);
  assert(
    !rows.some((p) => p.id === "ronald-araujo" || p.id === "jurgen-klopp"),
  );
  assert(
    filterPlayers(rows, "suarez", "", "bio").some(
      (p) => p.id === "luis-suarez",
    ),
  );
  assert(filterPlayers(rows, "salah", "2017-18", "top").length);
  assert(!filterPlayers(rows, "salah", "1985-86", "top").length);
  console.log(rows.length, "player entries");
});
import { trophies } from "../lib/content/explore.ts";
test("Honours link only to the final for that trophy and season", () => {
  const cups = trophies();
  assert.equal(new Set(cups.map((c) => c.key)).size, cups.length);
  const newFinals = [
    ["charity-community-shield","1966-67","a-city-divided-a-shield-between-them"],
    ["european-super-cup","1977-78","the-night-keegan-came-home"],
    ["league-cup","1994-95","1995-04-02-liverpool-bolton-wanderers"],
    ["league-cup","2000-01","liverpool-birmingham-2001-league-cup-final"],
    ["european-super-cup","2001-02","liverpool-bayern-2001-super-cup"],
    ["league-cup","2002-03","liverpool-manchester-united-2003-league-cup-final"],
    ["european-super-cup","2005-06","liverpool-cska-moscow-2005-cisse-super-cup"],
    ["league-cup","2011-12","liverpool-cardiff-league-cup-final-2012"],
    ["league-cup","2021-22","chelsea-liverpool-2022-league-cup-shootout"],
    ["fifa-club-world-cup","2019-20","liverpool-flamengo-2019-world-champions"],
    ["european-super-cup","2019-20","liverpool-chelsea-2019-super-cup-shootout"],
    ["charity-community-shield","2022-23","liverpool-manchester-city-2022-community-shield"],
  ].map(([key,id,slug])=>{
    const win=cups.find(c=>c.key===key).wins.find(w=>w.id===id);
    assert.equal(win.final.href,"/looking-back/match-revisited/"+slug);
    return win;
  });
  const all=cups.flatMap(c=>c.wins.filter(w=>w.final));
  assert.equal(new Set(all.map(w=>w.final.href)).size,29);
  const linked=all.filter(w=>!newFinals.includes(w));
  const derby = cups.find(c => c.label === "League Cup").wins.find(w => w.id === "1983-84");
  assert.equal(derby.final.href, "/looking-back/match-revisited/a-lap-of-honour-without-the-cup");
  const sunderland = cups.find(c => c.label === "FA Cup").wins.find(w => w.id === "1991-92");
  assert.equal(sunderland.final.href, "/looking-back/match-revisited/the-goal-steve-mcmanaman-barely-saw");
  assert.equal(linked.length, 17);
  assert.equal(new Set(linked.map(w => w.final.href)).size, 17);
  const allFinals = linked.filter(w => w !== derby && w !== sunderland);
  const wembley = cups.find(c => c.label === "League Cup").wins.find(w=>w.id==="1981-82");
  assert.equal(wembley.final.href,"/looking-back/match-revisited/seven-clean-sheets-and-86-minutes");
  assert.equal(allFinals.length, 15);
  assert.equal(new Set(allFinals.map(w=>w.final.href)).size, 15);
  const finals = allFinals.filter(w=>w!==wembley);
  const madrid = cups.find(c => c.label === "European Cup / Champions League")
    .wins.find(w => w.id === "2018-19");
  assert.equal(madrid.final.href, "/looking-back/match-revisited/madrid-june-2019");
  assert.equal(finals.filter(w => w !== madrid).length, 13);
  assert.equal(finals.length, 14);
  assert.equal(new Set(finals.map(w => w.final.href)).size, 14);
  assert.equal(
    cups.find((c) => c.label === "FA Cup").wins.find((w) => w.id === "2000-01")
      .final.title,
    "Owen turns the final in five minutes",
  );
});
import { passages } from "../lib/reading-guide.ts";
test("Reading guide preserves actual block indices, headings and opening", () => {
  const blocks = Array.from({ length: 30 }, (_, i) => ({
    heading: false,
    text: ("paragraph " + i + " ").repeat(50),
  }));
  const parts = passages(blocks);
  assert(parts.length >= 4 && parts.length <= 7);
  assert(parts.every((p) => p.label.startsWith("paragraph " + p.i + " ")));
  for (const i of [5, 11, 17]) blocks[i].heading = true;
  assert.deepEqual(
    passages(blocks).map((p) => p.i),
    [0, 5, 11, 17],
  );
});
import { trails } from "../lib/content/trails.ts";
import { connection, getConnectedPieces } from "../lib/content/related.ts";
test("Every trail has three distinct live pieces with explicit links", () => {
  const pieces = getConnectedPieces(),
    paths = trails();
  assert(paths.length > 0);
  console.log(paths.length, "trails");
  for (const path of paths) {
    assert.equal(new Set(path.map((p) => p.href)).size, 3);
    const live = path.map((p) => pieces.find((b) => p.href === b.href));
    for (const n of [1, 2])
      assert.deepEqual(
        connection(live[n - 1], live[n]).reasons,
        path[n].reasons,
      );
  }
});
import { annual } from "../lib/content/annual.ts";
test("The annual uses eight distinct published pieces from 2026", () => {
  const articles = annual(new Date("2026-12-13T12:00Z"));
  assert.equal(new Set(articles.map((a) => a.href)).size, 8);
  assert(!annual(new Date("2026-01-01")).length);
  assert(articles.every((a) => a.body && a.date.startsWith("2026-")));
});
