import test from "node:test";
import assert from "node:assert/strict";
import { getLibrary } from "../lib/content/library.ts";
import { findRows } from "../lib/library-search.ts";
import { getYears } from "../lib/content/years.ts";
import { honoursFor } from "../lib/years.ts";
import { getPublicSitemap } from "../lib/content/sitemap.ts";
import { getTimeline } from "../lib/content/timeline.ts";
import { getSeasons } from "../lib/content/seasons.ts";

const now = new Date("2026-12-12T12:00:00Z");
const rows = getLibrary(now),
  years = getYears(now);
function verifyInventory(rows) {
  const listed = new Set(getPublicSitemap().map((p) => new URL(p.url).pathname));
  const links = new Set(rows.map((r) => r.href));
  assert.equal(links.size, rows.length);
  for (const r of rows) assert.ok(listed.has(r.href.split("#")[0]), r.href);
  for (const path of listed)
    if (/^\/(articles|archive|looking-back\/(seasons|biographies|match-revisited))\/[^/]+$/.test(path))
      assert.ok(links.has(path), path);
}

test("Library entries are unique, eligible destinations", (t) => {
  // The sitemap reads the system clock. Freeze it at the original Library snapshot.
  t.mock.timers.enable({ apis: ["Date"], now: now.getTime() });
  verifyInventory(rows);
  const allPaths = () => getPublicSitemap().map(p => new URL(p.url).pathname)
    .filter(p => p.startsWith("/looking-back/match-revisited/"));
  assert.equal(allPaths().length, 39);
  t.mock.timers.setTime(Date.parse("2026-12-17T12:00:00Z"));
  verifyInventory(getLibrary(new Date("2026-12-17T12:00:00Z")));
  // Both batches share a Monday visibility boundary. Keep their inventories distinct.
  const friday = getLibrary(new Date("2026-12-18T12:00:00Z"));
  t.mock.timers.setTime(Date.parse("2026-12-18T12:00:00Z"));
  verifyInventory(friday);
  const added = new Set([
    "/looking-back/match-revisited/the-man-marking-tommy-smith",
    "/looking-back/match-revisited/when-steve-heighway-kept-the-ball",
    "/looking-back/match-revisited/evertons-throw-in-faircloughs-derby",
    "/looking-back/match-revisited/seven-against-spurs-seen-from-the-kop",
    "/looking-back/match-revisited/madrid-june-2019",
    "/looking-back/match-revisited/the-hawthorns-may-2021",
    "/looking-back/match-revisited/furnell-arsenal-1964",
    "/looking-back/match-revisited/swart-amsterdam-1966",
    "/looking-back/match-revisited/leicester-boxing-day-2019",
    "/looking-back/match-revisited/the-opening-on-the-watford-right",
    "/looking-back/match-revisited/one-more-than-everton",
    "/looking-back/match-revisited/the-man-behind-ray-clemence",
    "/looking-back/match-revisited/kevin-lewis-keeps-his-august-appointment",
    "/looking-back/match-revisited/a-left-winger-for-the-derby",
    "/looking-back/match-revisited/the-touch-peter-shilton-was-waiting-for",
    "/looking-back/match-revisited/a-chance-apiece-from-terry-mcdermott",
    "/looking-back/match-revisited/two-clearances-at-anfield",
    "/looking-back/match-revisited/goodison-the-long-way-round",
    "/looking-back/match-revisited/five-more-minutes-at-carrow-road",
    "/looking-back/match-revisited/the-last-draw-liverpool-could-afford"
]);
  const additional = new Set([
    "/looking-back/match-revisited/hansen-to-rush-twice",
    "/looking-back/match-revisited/getting-schumacher-out-of-the-way",
    "/looking-back/match-revisited/ten-out-of-ten-for-james-milner",
    "/looking-back/match-revisited/neco-williams-and-his-two-captains",
    "/looking-back/match-revisited/the-winger-roger-hunt-hardly-knew",
    "/looking-back/match-revisited/when-to-hit-it-at-hampden",
    "/looking-back/match-revisited/roger-hunt-counts-again",
    "/looking-back/match-revisited/all-john-toshack-had-to-do-was-stand-there",
    "/looking-back/match-revisited/the-goals-ian-callaghan-saved-for-everton",
  ]);
  const reports = new Set([
    "/looking-back/match-revisited/john-barnes-portman-road-1994",
    "/looking-back/match-revisited/erik-meijer-danny-murphy-hull-1999",
    "/looking-back/match-revisited/johnny-walker-west-bromwich-1901",
    "/looking-back/match-revisited/parkinson-sheffield-united-anfield-1906",
    "/looking-back/match-revisited/grobbelaar-spurs-anfield-1993",
    "/looking-back/match-revisited/shrewsbury-liverpool-fa-cup-1996",
    "/looking-back/match-revisited/liverpool-coventry-dublin-anfield-1997",
    "/looking-back/match-revisited/owen-camara-newcastle-boxing-day-1999",
    "/looking-back/match-revisited/kevin-hales-takes-liverpool-at-their-own-pace",
    "/looking-back/match-revisited/the-trouble-with-ronnie-whelan-coming-home",
    "/looking-back/match-revisited/wilf-rostrons-long-afternoon-at-the-kop-end",
    "/looking-back/match-revisited/the-half-hour-forest-spent-trying-to-get-the-ball-back",
    "/looking-back/match-revisited/emlyn-hughes-turf-moor-1970",
    "/looking-back/match-revisited/shankly-keegan-upton-park-1974",
    "/looking-back/match-revisited/boersma-kennedy-stamford-bridge-1974",
    "/looking-back/match-revisited/ray-kennedy-villa-park-1978",
    "/looking-back/match-revisited/hickson-four-goals-villa-1960",
    "/looking-back/match-revisited/jimmy-melia-walsall-anfield-1961",
    "/looking-back/match-revisited/yeats-gabriel-vernon-goodison-1964",
    "/looking-back/match-revisited/chris-wood-stamford-bridge-1966",
    "/looking-back/match-revisited/bremner-kop-leeds-fairs-cup-1971",
    "/looking-back/match-revisited/callaghan-phillips-chelsea-1972",
    "/looking-back/match-revisited/bimpson-liddell-fulham-anfield-1956",
    "/looking-back/match-revisited/johnny-wheeler-port-vale-anfield-1956",
    "/looking-back/match-revisited/phil-charnock-follows-ian-rush-into-the-record-book",
    "/looking-back/match-revisited/the-two-shots-jamie-redknapp-got-past-ian-bennett",
    "/looking-back/match-revisited/how-wide-did-khapov-have-to-take-mcmanaman",
    "/looking-back/match-revisited/collymore-fowler-and-a-forest-defender",
    "/looking-back/match-revisited/the-afternoon-liverpool-needed-four-full-backs",
    "/looking-back/match-revisited/the-run-terry-mcdermott-made-before-everton-could-settle",
    "/looking-back/match-revisited/the-no-5-shirt-crosses-the-trent",
    "/looking-back/match-revisited/david-hodgson-goes-round-pat-jennings",
    "/looking-back/match-revisited/six-minutes-in-the-company-of-john-wark",

    "/looking-back/match-revisited/the-penalty-kevin-keegan-scored-against-ray-clemence",
    "/looking-back/match-revisited/the-free-kick-mcdermott-never-touched",
    "/looking-back/match-revisited/a-lap-of-honour-without-the-cup",
    "/looking-back/match-revisited/the-goal-ron-atkinson-had-on-film",
    "/looking-back/match-revisited/the-penalty-george-curtis-minded-most",
    "/looking-back/match-revisited/the-first-minute-belonged-to-alan-kennedy",
    "/looking-back/match-revisited/the-two-halves-of-molineux",
    "/looking-back/match-revisited/the-centre-half-at-the-far-post",
    "/looking-back/match-revisited/the-word-from-white-hart-lane",
    "/looking-back/match-revisited/the-goal-chris-cattlin-thought-hed-scored",
    "/looking-back/match-revisited/the-fourth-man-to-take-on-pat-jennings",
    "/looking-back/match-revisited/two-goals-for-david-fairclough-and-down-another-place",
    "/looking-back/match-revisited/sammy-lee-gets-in-between-tommy-smiths-last-two",
  ]);
  // Porto shares the same Monday visibility boundary as the December batch.
  const porto = "/looking-back/match-revisited/the-part-lovren-played-in-manes-first";
  assert.equal(allPaths().filter(p => p === porto).length, 1);
  const europeanTies = [
    "/looking-back/match-revisited/geoff-strongs-six-words",
    "/looking-back/match-revisited/alun-evans-picks-his-night",
    "/looking-back/match-revisited/the-last-minute-at-the-kop-end",
  ];
  const inventory = allPaths();
  assert.equal(inventory.length, 160);
  for (const path of europeanTies) assert.equal(inventory.filter(p => p === path).length, 1);
  const beforePorto = inventory.filter(p => p !== porto && !europeanTies.includes(p));
  assert.equal(beforePorto.length, 156);
  assert.deepEqual(new Set(beforePorto.filter(p => reports.has(p))), reports);
  const prior = beforePorto.filter(p => !reports.has(p));
  assert.equal(prior.length, 110);
  assert.deepEqual(new Set(prior.filter(p => additional.has(p))), additional);
  const paths = () => prior.filter(p => !additional.has(p));
  const following = new Set([
  "/looking-back/match-revisited/the-news-from-wolverhampton",
  "/looking-back/match-revisited/seven-clean-sheets-and-86-minutes",
  "/looking-back/match-revisited/a-yellow-blur-at-vicarage-road",
  "/looking-back/match-revisited/the-last-man-off-in-tbilisi"
]);
  const trial = new Set(["/looking-back/match-revisited/city-at-anfield-january-2018", "/looking-back/match-revisited/barcelona-march-1976", "/looking-back/match-revisited/wembley-may-1977", "/looking-back/match-revisited/nicol-at-newcastle", "/looking-back/match-revisited/origi-derby-december-2018", "/looking-back/match-revisited/within-earshot-of-goodison", "/looking-back/match-revisited/noel-dwyer-at-the-kop-end", "/looking-back/match-revisited/the-little-jump-jimmy-case-had-to-make", "/looking-back/match-revisited/a-goal-apiece-for-the-leicester-forwards", "/looking-back/match-revisited/eleven-minutes-with-ten-men", "/looking-back/match-revisited/eight-shots-towards-the-kop", "/looking-back/match-revisited/the-kennedy-who-got-there-in-47-seconds", "/looking-back/match-revisited/the-other-run-in-john-barness-goal", "/looking-back/match-revisited/alissons-other-two-saves-from-milik", "/looking-back/match-revisited/the-pass-wimbledon-wanted-liverpool-to-make", "/looking-back/match-revisited/the-part-of-emre-cans-goal-they-practised", "/looking-back/match-revisited/a-third-for-ron-yeats-at-old-trafford", "/looking-back/match-revisited/the-forwards-in-geoff-twentymans-book", "/looking-back/match-revisited/luis-diaz-does-the-heading-himself", "/looking-back/match-revisited/wataru-endos-extra-five-metres", "/looking-back/match-revisited/the-back-pass-at-villa-park", "/looking-back/match-revisited/the-three-missing-at-highbury", "/looking-back/match-revisited/the-third-time-jimmy-melia-sent-alan-acourt-away", "/looking-back/match-revisited/clemence-at-the-kop-end", "/looking-back/match-revisited/twelve-minutes-for-ryan-babel", "/looking-back/match-revisited/where-dirk-kuyt-waited", "/looking-back/match-revisited/the-other-change-at-st-james-park"]);
  for (const href of following) { assert.ok(!trial.has(href)); trial.add(href); }
  assert.equal(paths().filter(p => !added.has(p) && !trial.has(p)).length, 50);
  assert.deepEqual(new Set(paths().filter(p => trial.has(p))), trial);
  assert.deepEqual(new Set(paths().filter(p => added.has(p))), added);
  assert.equal(paths().filter(p => !trial.has(p)).length, 70);
  assert.equal(paths().filter(p => !following.has(p)).length, 97);
  assert.equal(paths().length, 101);
});

test("The current Library and production sitemap agree in both directions", () => {
  verifyInventory(getLibrary());
});

test("Every timeline bookmark resolves to a catalogue entry", () => {
  for (const m of getTimeline(now).moments) {
    const href =
      m.topic === "Season"
        ? "/looking-back/seasons/" + m.id
        : m.match || m.id.startsWith("story-")
          ? m.reading[0].href
          : "/looking-back/timeline#" + m.id;
    assert.ok(
      rows.some((r) => r.href === href),
      m.id,
    );
  }
});
test("Library search connects names, dates, opponents and season records", () => {
  assert.ok(findRows(rows, "1976–77").some((r) => r.href.endsWith("/seasons/1976-77")));
  assert.ok(findRows(rows, "saint etienne").some((r) => r.group === "Matches"));
  assert.ok(findRows(rows, "Kenny Dalglish").some((r) => r.group === "People"));
  assert.ok(findRows(rows, "jurgen klopp").some((r) => r.group === "Seasons"));
  assert.equal(findRows(rows, "absolutely-nonexistent-word-xyz").length, 0);
});
test("First-season selection includes the chosen campaign through the last completed record", () => {
  assert.equal(years[0].id, "1959-60");
  assert.equal(years.at(-1).id, "2025-26");
  assert.equal(years.length, 67);
  assert.equal(years.flatMap((y) => y.matches).length, 37);
  assert.equal(getYears(new Date("2026-02-01T12:00Z")).at(-1).id, "2024-25");
  const later = years.filter((y) => y.id >= "1987-88");
  const tally = honoursFor(later);
  assert.equal(tally.find((h) => h.label === "League titles").wins.length, 4);
  assert.equal(tally.find((h) => h.label === "European Cup / Champions League").wins.length, 2);
  assert.equal(honoursFor(years).find((h) => h.label === "League titles").wins.length, 15);
  assert.equal(
    honoursFor(years).flatMap((h) => h.wins).length,
    getSeasons().flatMap((s) => s.trophyIds).length,
  );
});

test("Match Revisited distinguishes the competition and round before ranking", () => {
  const matches = rows.filter((row) => row.group === "Matches");
  for (const [query, count] of Object.entries({
    "FA Cup final": 6,
    "FA Cup semi-final": 1,
    "FA Cup quarter-final": 1,
    "UEFA Cup final": 1,
    "European Cup final": 4,
    "Champions League final": 1,
    "League Cup final": 1,
  })) {
    const hits = findRows(matches, query);
    assert.equal(hits.length, count, query);
    assert.ok(hits.every((r) => r.matchCompetition === query));
  }
  assert.deepEqual(findRows(matches, '"FA Cup final"'), findRows(matches, "FA Cup final"));
  assert.deepEqual(findRows(matches, "FA Cup semifinal"), findRows(matches, "FA Cup semi-final"));
  assert.equal(findRows(matches, "European Cup semi-finals").length, 2);
  assert.equal(findRows(matches, "FA Cup final Everton 1950").length, 0);
});

test("Opponent, year, accents and biography searches still work", () => {
  const matches = rows.filter((row) => row.group === "Matches");
  const derby = findRows(matches, "Everton 1986");
  assert.equal(derby.length, 1);
  assert.ok(derby[0].href.endsWith("/the-first-all-merseyside-fa-cup-final"));
  assert.deepEqual(findRows(matches, "Everton FA Cup final 1986"), derby);
  assert.ok(findRows(matches, "1986").includes(derby[0]));
  const german = findRows(matches, "Monchengladbach");
  assert.equal(german.length, 2);
  assert.deepEqual(german, findRows(matches, "Mönchengladbach"));
  const people = findRows(rows.filter((r) => r.group === "People"), "Dalglish");
  assert.equal(people.length, 1);
  assert.ok(people[0].href.endsWith("/kenny-dalglish"));
});

test("The Leicester replay is a semi-final, never an FA Cup final", () => {
  const published = getLibrary(new Date("2026-12-18T12:00:00Z")).filter(r => r.group === "Matches");
  const replay = "/looking-back/match-revisited/the-touch-peter-shilton-was-waiting-for";
  assert.deepEqual(findRows(published, "FA Cup semi-final replay").map(r => r.href), [replay]);
  assert.ok(findRows(published, "FA Cup semi-final").some(r => r.href === replay));
  const finals = findRows(published, "FA Cup final");
  const trialFinals = ["/looking-back/match-revisited/wembley-may-1977", "/looking-back/match-revisited/the-pass-wimbledon-wanted-liverpool-to-make"];
  for (const href of trialFinals) assert.ok(finals.some(f => f.href === href));
  assert.equal(finals.filter(f => !trialFinals.includes(f.href)).length, 6);
  assert.equal(finals.length, 8);
  assert.ok(finals.every(r => r.matchCompetition === "FA Cup final"));
  assert.equal(findRows(published, "Champions League final").length, 2);
});


test("The printed and registered captain names find one biography", () => {
  const portraits = getLibrary(new Date("2026-12-18T12:00:00Z")).filter(r => r.group === "People");
  for (const name of ["Donald McKinlay", "Donald MacKinlay"]) {
    assert.deepEqual(findRows(portraits, name).map(r => r.href), ["/looking-back/biographies/donald-mckinlay"]);
  }
});

test("competition searches use the same fixtures as Match Revisited", async () => {
  const { competitionFamily } = await import("../lib/content/collection-discovery.ts");
  const matches = getLibrary(new Date("2026-12-24T12:00:00Z")).filter(r => r.group === "Matches");
  for (const query of ["FA Cup", "League Cup", "UEFA Cup", "European Cup", "Champions League"]) {
    const expected = matches.filter(r => competitionFamily(r.matchCompetition) === competitionFamily(query));
    assert.deepEqual(findRows(matches, query).map(r => r.href).sort(), expected.map(r => r.href).sort());
  }
  assert.ok(findRows(matches, "fa cup").every(r => r.matchCompetition.startsWith("FA Cup")));
});

test("common names put fixtures first and chapter seasons survive long date formats", () => {
  const visible = getLibrary(new Date("2026-12-24T12:00:00Z"));
  const matches = visible.filter(r => r.group === "Matches");
  for (const [name, alias] of [["Manchester United","Man Utd"], ["Tottenham Hotspur","Spurs"]]) {
    const direct = matches.filter(r => r.matchOpponent === name);
    assert.ok(direct.length);
    for (const q of [name,alias]) assert.deepEqual(findRows(matches,q).slice(0,direct.length),direct);
  }
  for (const q of ["1921/22","1921–22","1921-1922"]) {
    const found = findRows(visible,q);
    assert.ok(found.some(r=>r.href==="/looking-back/seasons/1921-22"));
    assert.ok(found.filter(r=>r.group==="Series").slice(0,2).every(r=>r.chapterSeasons?.includes("1921-22")));
  }
  const chapters = visible.filter(r=>r.group==="Series");
  for (const r of chapters) for (const year of r.chapterSeasons ?? []) {
    assert.equal(findRows(chapters, year).filter(row=>row.href===r.href).length,1);
  }
});

test("Cup round aliases include replays and legs, never other rounds or qualifiers", () => {
  const all = getLibrary(new Date("2026-12-25T12:00:00Z"));
  const matches = all.filter(r => r.group === "Matches");
  const urls = rows => rows.map(r => r.href).sort();
  for (const [word, digit] of [["first","1st"],["second","2nd"],["third","3rd"],["fourth","4th"]]) {
    const expected = matches.filter(r => new RegExp("^FA Cup ("+word+"|"+digit+")[ -]round\\b").test(r.matchCompetition));
    assert.ok(expected.length);
    for (const rows of [all, matches]) for (const n of [word,digit]) {
      const found = findRows(rows,"FA Cup "+n+" round").filter(r=>r.group==="Matches");
      assert.deepEqual(urls(found),urls(expected));
    }
  }
  assert.equal(findRows(matches,"FA Cup 1st qualifying round").length,1);
  assert.equal(findRows(matches,"FA Cup final").length,11);
  assert.equal(findRows(matches,"FA Cup 3rd round Everton").length,1);
  assert.equal(findRows(matches,"FA Cup 3rd round replay").length,4);
});
