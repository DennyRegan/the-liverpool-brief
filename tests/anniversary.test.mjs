import test from "node:test";
import assert from "node:assert/strict";
import { dailyReading, datedReading, selectAnniversary } from "../lib/content/anniversary.ts";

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
  assert.deepEqual(day("2027-11-06").map(r => r.event), ["2007-11-06", "1982-11-06", "1991-11-06", "1915-11-06", "1973-11-06"]);
  assert.equal(day("2027-04-19").filter(r => r.href.endsWith("/geoff-strongs-six-words")).length, 1);
});

test("The 1901 title and 1965 derby remain first alongside other matches", () => {
  for (const [date, events] of [
    ["2027-04-29", ["1901-04-29", "1911-04-29", "1905-04-29", "1899-04-29", "1950-04-29"]],
    ["2027-09-25", ["1965-09-25", "2010-09-25", "1897-09-25", "2021-09-25"]],
  ]) {
    const readings = day(date);
    assert.deepEqual(readings.map(r => r.event), events);
    assert.equal(new Set(readings.map(r => r.href)).size, events.length);
  }
});
import links from "../content/looking-back/anniversary-links.json" with { type: "json" };
import { readFileSync } from "node:fs";

test("Dated links use distinct live destinations and extracts from the linked text", () => {
  assert.equal(new Set(links.map(l => l.eventDate.slice(5))).size, links.length);
  assert.equal(new Set(links.map(l => l.eventDate)).size, links.length);
  for (const { eventDate, href, excerpt, context, hook } of links) {
    const date = "2027-" + eventDate.slice(5);
    const start = Date.parse(date + "T12:00:00Z");
    const readings = dailyReading(new Date(start));
    // The full report takes priority over the biography for the same event.
    const pair = {
      "1959-09-09": ["roger-hunt", "1959-09-09-scunthorpe-united"],
      "1926-09-11": ["gordon-hodgson", "1926-09-11-sheffield-united"],
    }[eventDate];
    if (pair) {
      assert.equal(href, "/looking-back/biographies/" + pair[0]);
      assert.equal(readings.find(r => r.event === eventDate)?.href,
        "/looking-back/match-revisited/" + pair[1]);
      assert.ok(!readings.some(r => r.href === href));
    }
    const entry = (pair ? datedReading(date, new Date(start)) : readings).find(r => r.href === href);
    assert.equal(entry?.event, eventDate, date);
    assert.ok(entry.excerpt);
    const file = href.replace("/looking-back/", "content/").replace("/articles/", "content/articles/liverpool/");
    assert.ok(readFileSync(file + ".md", "utf8").includes(excerpt ?? entry.excerpt), href);
    if (excerpt) assert.equal(entry.excerpt, hook ?? excerpt);
    if (context) assert.ok(entry.title.startsWith(context + " · "));
    assert.equal(new Set(readings.map(r => r.event)).size, readings.length);
    assert.equal(new Set(readings.map(r => r.href)).size, readings.length);
  }
});

test("Summer readings preserve full stories, reserved dates and publication gates", () => {
  for (const date of ["04-15", "04-26", "05-29", "07-03"])
    assert.deepEqual(day("2027-" + date + "T12:00:00Z"), []);
  assert.equal(day("2027-05-22")[0].href, "/looking-back/2022-05-22-wolves");
  assert.equal(day("2027-05-20")[0].href, "/looking-back/biographies/roberto-firmino");
  assert.equal(day("2027-05-23").filter(r => r.event === "2007-05-23").length, 1);
  assert.equal(day("2027-05-23")[0].href, "/looking-back/biographies/tommy-smith");
  assert.equal(day("2027-09-04")[0].href, "/articles/2026-09-04-ipswich-town-report");
  assert.ok(!day("2026-09-04").some(r => r.href.endsWith("ipswich-town-report")));
});

test("the Brighton story opens on the London Monday and leads only on its anniversary", async () => {
  const { getVisibleLookingBack } = await import("../lib/content/looking-back.ts");
  const slug = "2019-11-30-brighton";
  const visible = instant => getVisibleLookingBack(new Date(instant), { VERCEL_ENV: "production" })
    .some(p => p.slug === slug);
  assert.equal(visible("2027-11-28T23:59:59Z"), false);
  assert.equal(visible("2027-11-29T00:00:00Z"), true);
  assert.equal(day("2027-11-30")[0].href, "/looking-back/" + slug);
  assert.ok(!day("2027-11-29").some(r => r.href.endsWith(slug)));
});

test("the transfer anniversary distinguishes the subsequent derby and the unrelated July hold remains closed", () => {
  const [item] = day("2027-07-09");
  assert.equal(item.event, "2003-07-09");
  assert.match(item.excerpt, /25 March 2006/);
  assert.equal(day("2027-07-27")[0].href, "/looking-back/biographies/dejan-lovren");
});
