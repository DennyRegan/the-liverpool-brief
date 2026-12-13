import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { loadPack, packSchema, sha256 } from "../lib/exhibition/pack.ts";

const season = "1976-77";
const source = { id: "ref", url: "https://example.org/item", label: "Source" };
const entry = {
  id: "demo",
  kind: "chapter",
  title: "Development test",
  body: "[1](#source-ref)",
  sources: ["ref"],
};
const validate = (item) =>
  packSchema.parse({ entries: [item], sources: [source] });
const run = (src, out) =>
  spawnSync(
    process.execPath,
    ["--no-warnings", "scripts/import-exhibition.mjs", src, out],
    { encoding: "utf8" },
  );
function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "lb-pack-test-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}
test("No content without an exact manual approval record", (t) => {
  const root = fixture(t);
  const dir = path.join(root, "content", "exhibitions", season);
  fs.mkdirSync(dir, { recursive: true });
  const data = JSON.stringify({
    season,
    pack: { entries: [entry], sources: [source] },
  });
  fs.writeFileSync(path.join(dir, "approved.json"), data);
  assert.deepEqual(loadPack(season, root), { entries: [], sources: [] });
  assert.throws(() => loadPack("../drafts", root));
  const write = (approvedBy) =>
    fs.writeFileSync(
      path.join(dir, "release.json"),
      JSON.stringify({
        season,
        approvedBy,
        approvedOn: "2000-01-01",
        sha256: sha256(data),
      }),
    );
  write("Unreviewed");
  assert.throws(() => loadPack(season, root));
  write("Denny Regan");
  assert.equal(loadPack(season, root).entries[0].body, entry.body);
  fs.appendFileSync(path.join(dir, "approved.json"), " ");
  assert.throws(() => loadPack(season, root), /changed since approval/);
});
test("Reject ambiguous IDs, incomplete rights, private fields and dangling links", () => {
  assert.throws(
    () => packSchema.parse({ entries: [entry, entry], sources: [source] }),
    /Duplicate/,
  );
  for (const overrides of [
    { id: "lb-reserved" },
    { related: ["demo"] },
    { sources: ["absent"] },
    { researchNotes: [] },
    { status: "draft" },
    { published: "2999-01-01" },
    { kind: "profile" },
    { kind: "fixture", games: [1, 1] },
    { images: [{ src: "/unreviewed.jpg" }] },
  ])
    assert.throws(() => validate({ ...entry, ...overrides }));
  assert.equal(
    validate({ ...entry, kind: "object" }).entries[0].images.length,
    0,
  );
});
test("ZIP staging preserves exact UTF-8, excludes drafts and leaves the site untouched", (t) => {
  const dir = fixture(t),
    out = path.join(dir, "review");
  const body = "## A\r\n\r\n**Å**  \r\n[1](#source-ref)\r\n";
  fs.writeFileSync(path.join(dir, "chapter.md"), body);
  const zip = path.join(dir, "pack.zip");
  fs.writeFileSync(
    path.join(dir, "pack.json"),
    JSON.stringify({
      season,
      sources: [source, { id: "unused", notes: "private" }],
      entries: [
        {
          ...entry,
          body: undefined,
          bodyFile: "chapter.md",
          status: "approved",
          games: [61],
          people: ["bob-paisley"],
          canonical: "/looking-back/seasons/1976-77",
        },
        { id: "private", body: "private" },
      ],
    }),
  );
  execFileSync("python3", [
    "-I",
    "-c",
    'import sys,zipfile,pathlib; d=pathlib.Path(sys.argv[1]); z=zipfile.ZipFile(d/"pack.zip","w"); z.write(d/"pack.json","pack.json"); z.write(d/"chapter.md","chapter.md"); z.close()',
    dir,
  ]);
  const result = run(zip, out);
  assert.equal(result.status, 0, result.stderr);
  const contents = fs.readFileSync(path.join(out, "candidate.json"), "utf8");
  assert.ok(!contents.includes("private"));
  assert.equal(JSON.parse(contents).pack.entries[0].body, body);
  const report = JSON.parse(
    fs.readFileSync(path.join(out, "report.json"), "utf8"),
  );
  assert.equal(report.bodySha256.demo, sha256(body));
  assert.equal(report.held.length, 1);
  assert.equal(report.missingFixtureEntries.length, 62);
  assert.ok(!fs.existsSync(path.join(out, "release.json")));
});
test("Importer refuses unsafe ZIP paths, unknown records, and unapproved inline images", (t) => {
  const dir = fixture(t),
    out = path.join(dir, "review");
  const zip = path.join(dir, "bad.zip");
  execFileSync("python3", [
    "-I",
    "-c",
    'import zipfile,sys; z=zipfile.ZipFile(sys.argv[1],"w"); z.writestr("../outside.txt","bad"); z.close()',
    zip,
  ]);
  assert.match(run(zip, out).stderr, /Unsafe/);
  for (const [override, pattern] of [
    [{ games: [63] }, /invalid fixture/],
    [{ body: "![test](https:\/\/example.org\/test.jpg)" }, /inline images/],
    [{ people: ["unknown-person"] }, /unregistered person/],
  ]) {
    fs.writeFileSync(
      path.join(dir, "pack.json"),
      JSON.stringify({
        season,
        sources: [source],
        entries: [{ ...entry, status: "approved", ...override }],
      }),
    );
    assert.match(run(dir, out).stderr, pattern);
  }
  assert.ok(!fs.existsSync(out));
});
test("Media approval follows the file bytes", (t) => {
  const root = fixture(t);
  const dir = path.join(root, "content", "exhibitions", season);
  const src = "/exhibitions/" + season + "/test.webp";
  const media = path.join(root, "public", src);
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(path.dirname(media), { recursive: true });
  const asset = Buffer.from("private integrity test");
  fs.writeFileSync(media, asset);
  const data = JSON.stringify({
    season,
    mediaSha256: { [src]: sha256(asset) },
    pack: {
      entries: [
        {
          ...entry,
          images: [
            { src, view: "Front", alt: "Test", credit: "Test", rights: "Test" },
          ],
        },
      ],
      sources: [source],
    },
  });
  fs.writeFileSync(path.join(dir, "approved.json"), data);
  fs.writeFileSync(
    path.join(dir, "release.json"),
    JSON.stringify({
      season,
      approvedBy: "Denny Regan",
      approvedOn: "2000-01-01",
      sha256: sha256(data),
    }),
  );
  assert.equal(loadPack(season, root).entries.length, 1);
  fs.appendFileSync(media, "changed");
  assert.throws(() => loadPack(season, root), /Media changed/);
});
