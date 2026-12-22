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

test("A full registered name at the end of a headline also labels the biography", () => {
  const now = new Date("2026-12-18T12:00:00Z");
  const labels = biographyNames(now);
  const directory = directoryNames().names;
  for (const [slug, name] of [["steven-gerrard", "Steven Gerrard"], ["vladimir-smicer", "Vladimír Šmicer"]]) {
    assert.equal(labels.get(slug), name);
    assert.equal(directory.get(slug), name);
    assert.notEqual(getLiveBiographies(now).find(b => b.slug === slug).title, name);
  }
  assert.equal(biographyLabel({slug:"a", title:"About Joanne"}, {a:"Anne"}), "About Joanne");
});

test("The registered subject labels a possessive headline and a two-player portrait", () => {
  const labels = biographyNames(new Date("2026-12-18T12:00:00Z"));
  assert.equal(labels.get("larry-lloyd"), "Larry Lloyd");
  assert.equal(labels.get("stan-collymore"), "Stan Collymore");
  assert.equal(labels.get("patrik-berger"), "How much room did Patrik Berger need?");
  assert.equal(biographyLabel({slug:"stan-collymore", title:"The passes Robbie Fowler made"}, {"stan-collymore":"Stan Collymore"}), "The passes Robbie Fowler made");
});

test("A possessive portrait without a season entry needs an exact subject match", () => {
  const title = "Kevin Kewley’s two summers in Dallas";
  const entry = { slug: "kevin-kewley", title };
  assert.equal(biographyLabel(entry, {}), "Kevin Kewley");
  assert.equal(biographyLabel({ ...entry, slug: "other" }, {}), title);
  assert.equal(biographyLabel(entry, { "kevin-kewley": "Other" }), title);
  assert.equal(directoryNames().names.get(entry.slug), "Kevin Kewley");
});

test("Early portraits and Colin Irwin have distinct directory names without rewriting headlines", () => {
  const now = new Date("2026-12-18T12:00:00Z");
  const labels = biographyNames(now), directory = directoryNames().names;
  for (const [id, name] of [["donald-mckinlay", "Donald McKinlay"], ["sam-hardy", "Sam Hardy"], ["colin-irwin", "Colin Irwin"]]) {
    assert.equal(labels.get(id), name);
    assert.equal(directory.get(id), name);
  }
  assert.ok(!directory.has("donald-mackinlay"));
  assert.equal(getLiveBiographies(now).find(b => b.slug === "donald-mckinlay").title, "Donald MacKinlay gives up the captaincy for a day");
  assert.equal(biographyLabel({slug:"colin-irwin", title:"Another name"}, {}), "Another name");
});

test("Hughes, Lucas and Bromilow keep distinct headlines and verified directory labels", () => {
  const now = new Date("2026-12-22T12:00:00Z");
  const labels = biographyNames(now), directory = directoryNames().names;
  for (const [slug, name] of [["laurie-hughes", "Laurie Hughes"], ["lucas-leiva", "Lucas Leiva"], ["tom-bromilow", "Tom Bromilow"]]) {
    assert.equal(labels.get(slug), name);
    assert.equal(directory.get(slug), name);
    assert.notEqual(getLiveBiographies(now).find(b => b.slug === slug).title, name);
  }
});
