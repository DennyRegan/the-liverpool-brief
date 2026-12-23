import { dateName } from "../lib/league.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { getLiveMatchRevisited } from "../lib/content/history.ts";
import { getResultArchive, matchesLeagueGame } from "../lib/content/league.ts";
import { cupMeetings, cupReport, rivals, rivalry } from "../lib/content/rivals.ts";
import { europe, campaignAnchor, europeanCompetition } from "../lib/content/europe.ts";
import { matches } from "../lib/content/explore.ts";
import { getLiveLookingBack } from "../lib/content/looking-back.ts";
import { seasonOf } from "../lib/content/related.ts";

const live = getLiveMatchRevisited();
const { reports, cupReading, seasons } = getResultArchive();

test("League links require the correct division, opponent, date and Liverpool-first score", () => {
  const piece = live.find(m => m.eventDate === "1947-05-31");
  const season = seasons.find(s => s.id === "1946-47");
  const g = season.games.find(g => g[0] === piece.eventDate);
  assert.equal(g[2], "A");
  assert.ok(matchesLeagueGame(g, season.division, piece));
  for (const change of [{ opponent: "" }, { eventDate: "" }, { competition: "FA Cup" }, { scoreline: "1–2" }])
    assert.equal(matchesLeagueGame(g, season.division, { ...piece, ...change }), false);
  const before = getResultArchive(new Date("2026-12-13T12:00:00Z"));
  assert.equal(before.reports["1982-11-06"]?.kind, "On This Day");
  assert.equal(before.reports["1982-11-06"].href, "/looking-back/rush-scores-four-everton-1982");
  assert.equal(reports["1982-11-06"].kind, "Match Revisited");
  assert.equal(reports["1982-11-06"].href, "/looking-back/match-revisited/hansen-to-rush-twice");
  assert.ok(getLiveLookingBack().some(m => m.slug === "rush-scores-four-everton-1982"));
});

test("Date reading and finder agree with live reports without treating cups as league games", () => {
  const { rows } = matches();
  for (const p of live) {
    const day = p.eventDate;
    const row = rows.find(m => m.date === day);
    const link = reports[day] ?? cupReading[day];
    assert.ok(link.href.endsWith("/" + p.slug));
    assert.equal(row.score, p.scoreline);
    if (reports[day]) {
      assert.equal(reports[day].kind, "Match Revisited");
      assert.equal(cupReading[day], undefined);
      assert.equal(row.reportCompetition, undefined);
    } else {
      assert.equal(row.reportCompetition, p.competition);
      assert.ok(!seasons.some(s => s.games.some(g => g[0] === day)));
    }
  }
  const early = getResultArchive(new Date("2020-01-01T12:00:00Z"));
  assert.deepEqual(early.cupReading, {});
  assert.ok(!Object.values(early.reports).some(r => r.kind === "Match Revisited"));
});

test("Cup source order, penalty totals and ambiguous dates cannot create false links", () => {
  const final = cupMeetings("ac-milan").fixtures.find(r => r.date === "2005-05-25");
  const p = cupReport(final, live);
  assert.equal(p.opponent, "AC Milan");
  assert.equal(cupReport(final, [p, p]), undefined);
  for (const patch of [{ shootoutLiverpoolFirst: "2-3" }, { competition: "FA Cup" }, { first: "Other" }, { score: "1-0" }])
    assert.equal(cupReport({ ...final, ...patch }, live), undefined);
  for (const id of rivals.keys()) {
    const { matches } = rivalry(id);
    for (const row of cupMeetings(id).fixtures) {
      const report = cupReport(row, matches);
      if (cupReading[row.date]) assert.ok(report && cupReading[row.date].href.endsWith("/" + report.slug));
      else assert.equal(report, undefined);
    }
  }
});

test("European campaign anchors distinguish competitions even in the same season", () => {
  const { campaigns } = europe();
  assert.equal(new Set(campaigns.map(c => campaignAnchor(c.season, c.id))).size, campaigns.length);
  for (const p of live) {
    const id = europeanCompetition(p.competition);
    if (!id) continue;
    const c = campaigns.find(c => c.id === id && c.season === seasonOf(p.eventDate));
    assert.ok(c.reports.some(r => r.href.endsWith("/" + p.slug)));
  }
});

test("The September date printed on the server is stable across browsers", () => {
  assert.equal(dateName("1987-09-05"), "5 Sept 1987");
});

test("The new cup reports preserve the host, neutral venue and competition", () => {
  const { rows } = matches();
  for (const [day, venue, cup] of [
    ["1965-03-24", "N", "European Cup"],
    ["1966-05-05", "N", "Cup Winners’ Cup"],
    ["1967-11-07", "H", "Inter-Cities Fairs Cup"],
    ["1964-11-25", "H", "European Cup"],
    ["1966-12-07", "A", "European Cup"],
    ["1970-02-21", "A", "FA Cup"],
    ["1974-04-03", "N", "FA Cup"],
    ["2019-06-01", "N", "Champions League"],
  ]) {
    const match = rows.find(r => r.date === day);
    assert.equal(match.venue, venue, day);
    assert.equal(match.competition, cup, day);
  }
});

test("Historic cups keep distinct European campaigns and exact fixture matches", () => {
  assert.equal(europeanCompetition("European Cup final"), "european-cup");
  assert.equal(europeanCompetition("European Cup Winners’ Cup final"), "european-cup-winners-cup");
  assert.equal(europeanCompetition("Cup Winners’ Cup final"), "european-cup-winners-cup");
  assert.equal(europeanCompetition("Inter-Cities Fairs Cup second round, first leg"), "inter-cities-fairs-cup");
  assert.equal(europeanCompetition("UEFA Cup final"), "uefa-cup");
  const row = cupMeetings("borussia-dortmund").fixtures.find(g => g.date === "1966-05-05");
  assert.equal(cupReport(row, live).slug, "when-to-hit-it-at-hampden");
  for (const competition of ["European Cup", "UEFA Cup", "Inter-Cities Fairs Cup"])
    assert.equal(cupReport({ ...row, competition }, live), undefined);
});

test("Glossop FC resolves only through the established Glossop North End fixture", () => {
  const report = live.find(m => m.eventDate === "1900-04-28");
  const game = seasons.find(s => s.id === "1899-00").games.find(g => g[0] === report.eventDate);
  assert.equal(report.opponent, "Glossop FC");
  assert.ok(matchesLeagueGame(game, "First Division", report));
  assert.equal(matchesLeagueGame(game, "First Division", { ...report, opponent: "Other FC" }), false);
  assert.equal(matchesLeagueGame(game, "First Division", { ...report, scoreline: "1–2" }), false);
});

test("Both Tottenham results reach the same published reading only after release", () => {
  const away = "1921-10-22", home = "1921-10-29";
  const hidden = getResultArchive(new Date("2026-12-20T23:59:59Z"));
  const live = getResultArchive(new Date("2026-12-21T00:00:00Z"));
  const href = "/looking-back/match-revisited/a-week-against-tottenham";
  for (const day of [away, home]) {
    assert.notEqual(hidden.reports[day]?.href, href);
    assert.equal(live.reports[day].href, href);
  }
  const campaign = live.seasons.find(s => s.id === "1921-22");
  assert.deepEqual(campaign.games.filter(([d]) => d === away || d === home), [
    [away, "Tottenham Hotspur", "A", 1, 0, ""],
    [home, "Tottenham Hotspur", "H", 1, 1, ""],
  ]);
  assert.deepEqual(getLiveMatchRevisited().filter(m => m.slug === "a-week-against-tottenham").map(m => m.eventDate), [away]);
});
