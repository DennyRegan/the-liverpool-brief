import test from "node:test";
import assert from "node:assert/strict";
import stands from "../lib/content/stands.json" with { type: "json" };
test("Stand chronology distinguishes the ceremony, first fixture and capacity announcement", () => {
  assert.equal(new Set(stands.map((s) => s.date)).size, 10);
  assert.deepEqual(
    stands.map((s) => s.date),
    stands.map((s) => s.date).sort(),
  );
  assert.match(stands[0].title, /ceremony/);
  assert.match(stands[1].title, /53,075/);
  assert.match(stands.at(-1).title, /2024–25.*61,276/);
  assert.ok(
    stands.every(
      (s) =>
        s.sources.length &&
        s.sources.every((url) => url.startsWith("https://")),
    ),
  );
});
import { transfers } from "../lib/content/transfers.ts";
test("Loan and sale stay distinct and senior departures are sourced once", () => {
  const rows = transfers();
  assert.deepEqual(
    rows
      .filter((t) => t.personId === "john-ogston" && t.direction === "out")
      .map((t) => t.season + t.deal)
      .sort(),
    ["1968-69loan", "1969-70permanent"],
  );
  const added = rows.filter(
    (t) =>
      t.sourceIds.includes("lfc-departures") &&
      ["1968-69", "2022-23", "2023-24", "2025-26"].includes(t.season),
  );
  assert.equal(added.length, 8);
  assert.equal(added.filter((t) => t.deal === "released").length, 6);
  assert.ok(added.every((t) => t.name && !t.fee));
});
import { cupMeetings, rivalry, rivals } from "../lib/content/rivals.ts";
test("Cup selection preserves league denominator and shoot-out order", () => {
  const clubs = [...rivals.keys()];
  assert.equal(clubs.flatMap((k) => rivalry(k).all).length, 950);
  const fixtures = clubs.flatMap((k) => cupMeetings(k).fixtures);
  assert.equal(new Set(fixtures.map((f) => f.date)).size, 189);
  assert.ok(
    fixtures.every(
      (f) => !["1989-05-20", "1985-05-29", "2022-05-28"].includes(f.date),
    ),
  );
  const final = cupMeetings("chelsea", "FA Cup").fixtures.find(
    (f) => f.date === "2022-05-14",
  );
  assert.deepEqual(
    [final.first, final.score, final.shootoutLiverpoolFirst],
    ["Chelsea", "0-0", "6-5"],
  );
  assert.deepEqual(cupMeetings("arsenal", "unknown"), cupMeetings("arsenal"));
});
import { europe } from "../lib/content/europe.ts";
test("European ties use dated legs, contemporary titles and separate penalties", () => {
  const { campaigns } = europe();
  assert.equal(campaigns.length, 59);
  const ties = campaigns.flatMap((c) => c.ties);
  assert.equal(ties.length, 136);
  for (const tie of ties) {
    assert.equal(tie.legs.length, 2);
    assert.ok(tie.legs[0].date < tie.legs[1].date);
    assert.equal(
      tie.aggregate,
      [0, 1]
        .map((i) =>
          tie.legs.reduce(
            (n, l) => n + Number(l.liverpoolFirst.split("-")[i]),
            0,
          ),
        )
        .join("-"),
    );
  }
  assert.equal(
    campaigns.find((c) => c.season === "1976-77" && c.won).title,
    "European Cup",
  );
  assert.equal(
    campaigns.find((c) => c.season === "2004-05" && c.won).title,
    "UEFA Champions League",
  );
  assert.deepEqual(
    ties.find((t) => t.legs[0].date === "2021-02-16").legs.map((l) => l.date),
    ["2021-02-16", "2021-03-10"],
  );
});
import {
  careerTable,
  metrics,
  recordBook,
} from "../lib/content/record-book.ts";
import { getLiveBiographies } from "../lib/content/history.ts";
test("Career leaders, shared ranks, verified biographies and season ties", () => {
  const bios = new Set(getLiveBiographies().map((b) => b.slug));
  for (const key of Object.keys(metrics)) {
    const { rows } = careerTable(key);
    assert.ok(
      rows.length >= 24 &&
        rows.every(
          (r) =>
            r.rank <= 25 && (!r.biographySlug || bios.has(r.biographySlug)),
        ),
    );
    assert.ok(rows.every((r, i) => !i || rows[i - 1].value >= r.value));
  }
  assert.deepEqual(
    Object.keys(metrics).map((k) => careerTable(k).rows[0].value),
    [857, 640, 346, 244],
  );
  assert.equal(
    careerTable().rows.filter((r) => r.rank === 4 && r.value === 665).length,
    2,
  );
  assert.equal(
    careerTable("allGoals").rows.filter((r) => r.rank === 23 && r.value === 81)
      .length,
    2,
  );
  assert.equal(
    recordBook().scorers.filter((r) => r.season === "2004-05" && r.goals === 13)
      .length,
    3,
  );
});
