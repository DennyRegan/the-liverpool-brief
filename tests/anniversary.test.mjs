import test from "node:test";
import assert from "node:assert/strict";
import { dailyReading, selectAnniversary } from "../lib/content/anniversary.ts";

const day = iso => dailyReading(new Date(iso));
test("London midnight, historical month and day, permanent archive before replay", () => {
  const spurs = "/archive/liverpool-7-tottenham-0";
  assert.notEqual(day("2027-09-01T22:59:59Z")[0]?.href, spurs);
  const entries = day("2027-09-01T23:00:00Z");
  assert.equal(entries[0].href, spurs);
  assert.equal(entries.filter(x => x.event === "1978-09-02").length, 1);
});
test("calendar rollover, annual reuse and hidden editions", () => {
  const ipswich = "/looking-back/match-revisited/john-barnes-portman-road-1994";
  assert.ok(!day("2026-01-01").some(x => x.href === ipswich));
  assert.ok(!day("2026-12-31T23:59:59Z").some(x => x.href === ipswich));
  assert.ok(day("2027-01-01T00:00:00Z").some(x => x.href === ipswich));
  assert.ok(day("2028-02-29").some(x => x.event.endsWith("02-29")));
  assert.ok(day("2027-02-28").every(x => !x.event.endsWith("02-29")));
});
test("missing dates, duplicate destinations, holds, future years", () => {
  const item = { event: "1960-07-01", href: "/example", title: "Example", excerpt: "", label: "" };
  const items = [item, {...item, event:"1961-07-01"}, {...item, event:"2030-07-01", href:"/future"}];
  assert.deepEqual(selectAnniversary("2027-07-01", items), [item]);
  assert.deepEqual(selectAnniversary("2027-07-02", items), []);
  for (const md of ["04-15","04-26","05-29","07-03"]) {
    assert.deepEqual(selectAnniversary("2027-" + md,[{...item,event:"1970-"+md}]), []);
  }
});
test("exact season moment supplies a destination without new copy", () => {
  assert.equal(day("2025-12-19")[0]?.href, "/looking-back/seasons/1942-43#events");
});
test("Dorsett’s full story takes priority after publication and preserves the wartime event", () => {
  for (const year of [2026, 2027]) {
    const entries = day(year + "-12-19");
    assert.equal(entries[0].href, "/looking-back/1942-12-19-dorsett");
    assert.equal(entries[0].event, "1942-12-19");
    assert.equal(entries.filter(item => item.event === "1942-12-19").length, 1);
  }
});
test("June selections reuse the founding milestone and the published championship chapter", () => {
  const [foundation] = day("2027-06-03");
  assert.equal(foundation.event, "1892-06-03");
  assert.equal(foundation.title, "Liverpool gets its name");
  assert.equal(foundation.href, "/looking-back/timeline#foundation");
  const [chapter] = day("2027-06-14");
  assert.equal(chapter.event, "1947-06-14");
  assert.equal(chapter.title, "Keep off the grass");
  assert.equal(chapter.href, "/looking-back/series/george-kays-liverpool-the-1946-47-championship/keep-off-the-grass");
  assert.match(chapter.excerpt, /Molineux/);
  assert.ok(day("2026-06-14").every(x => x.href !== chapter.href));
});

test("New European reports retain existing anniversary leads and return once", () => {
  assert.deepEqual(day("2027-03-10").map(r => r.event), ["1997-03-10", "2009-03-10", "1971-03-10"]);
  assert.deepEqual(day("2027-11-06").map(r => r.event), ["2007-11-06", "1982-11-06", "1973-11-06"]);
  assert.equal(day("2027-04-19").filter(r => r.href.endsWith("/geoff-strongs-six-words")).length, 1);
});

test("The 1901 title and 1965 derby remain first alongside later matches", () => {
  for (const [date, events] of [
    ["2027-04-29", ["1901-04-29", "1950-04-29"]],
    ["2027-09-25", ["1965-09-25", "2021-09-25"]],
  ]) {
    const readings = day(date);
    assert.deepEqual(readings.map(r => r.event), events);
    assert.equal(new Set(readings.map(r => r.href)).size, 2);
  }
});
