import test from "node:test";
import assert from "node:assert/strict";
import { biographyLabel, biographyNames, getLiveBiographies } from "../lib/content/history.ts";
import { directoryNames } from "../lib/content/directory.ts";

test("Narrative biography headlines keep the registered player name in history and directory links", () => {
  const now = new Date("2026-12-17T12:00:00Z");
  const labels = biographyNames(now), directory = directoryNames().names;
  for (const name of ["Ian Rush", "John Barnes", "John Aldridge", "Ronnie Whelan", "Steve McMahon", "Mark Lawrenson", "Steve Nicol"]) {
    const slug = name.toLowerCase().replace(" ", "-");
    assert.equal(labels.get(slug), name);
    assert.equal(directory.get(slug), name);
    assert.ok(getLiveBiographies(now).find(b => b.slug === slug).title.startsWith(name + " "));
  }
  assert.equal(labels.get("george-kay"), "George Kay");
  assert.equal(biographyLabel({slug:"a", title:"Another name"}, {a:"Ann"}), "Another name");
});
