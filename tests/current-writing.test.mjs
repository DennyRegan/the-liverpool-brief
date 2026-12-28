import test from "node:test";
import assert from "node:assert/strict";
import { currentWriting } from "../lib/content/current-writing.ts";

const piece = { href: "/articles/opinion", date: "2026-12-27", category: "Opinion" };
const next = { href: "/articles/column", date: "2026-12-28", tags: ["regan-on-football"] };
const at = (iso, items = [piece]) => currentWriting(items, new Date(iso));

test("Five London dates, including publication, with no carry-over from edits or events", () => {
  assert.deepEqual(at("2026-12-26T23:59:59Z"), []);
  assert.deepEqual(at("2026-12-27T00:00:00Z"), [piece]);
  assert.deepEqual(at("2026-12-31T23:59:59Z"), [piece]);
  assert.deepEqual(at("2027-01-01T00:00:00Z", [{ ...piece, modified: "2027-01-01", eventDate: "2027-01-01" }]), []);
});

test("London midnight across both clock changes", () => {
  for (const [date, end] of [["2026-03-27", "2026-03-31T23:00:00Z"], ["2026-10-23", "2026-10-28T00:00:00Z"]]) {
    const story = { ...piece, date };
    assert.deepEqual(at(Date.parse(end) - 1, [story]), [story]);
    assert.deepEqual(at(end, [story]), []);
  }
});

test("Signed articles appear once, newest first, then disappear independently", () => {
  const many = [piece, next, piece];
  assert.deepEqual(at("2026-12-28", many), [next, piece]);
  assert.deepEqual(at("2027-01-01", many), [next]);
  assert.deepEqual(at("2027-01-02", many), []);
  assert.deepEqual(at("2026-12-28", []), []);
  assert.deepEqual(many, [piece, next, piece]);
});

test("No archive, future, draft, held or publication-credit fillers", () => {
  const excluded = [{ href: "/archive/history" }, { date: "2026-12-29" }, { held: true },
    { draft: true }, { aiAssisted: true }, { assistedAnalysis: true }, { staffColumn: true }];
  for (const flag of excluded) assert.deepEqual(at("2026-12-28", [{ ...piece, ...flag }]), []);
});

test("A signed Opinion is eligible in the shared inventory only from its original day", async () => {
  const { visibleWriting } = await import("../lib/content/fixtures.ts");
  assert.equal(visibleWriting(piece, "2026-12-26", atDate("2026-12-26")), false);
  assert.equal(visibleWriting(piece, "2026-12-27", atDate("2026-12-27")), true);
  assert.equal(visibleWriting(piece, "2027-01-02", atDate("2027-01-02")), true);
  function atDate(day) { return new Date(day + "T12:00:00Z"); }
});
