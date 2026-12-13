// Offline intake. All outputs remain private and outside this checkout.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { unified } from "unified";
import parse from "remark-parse";
import gfm from "remark-gfm";
import { approvedSchema, entrySchema, sha256 } from "../lib/exhibition/pack.ts";
import {
  getSeasonNames,
  SeasonIdSchema,
  getSeasons,
} from "../lib/content/seasons.ts";
import { getPublicSitemap } from "../lib/content/sitemap.ts";
import { SeasonMapGamesSchema } from "../lib/content/season-map.ts";
import { knownPlayers } from "../lib/content/player-names.ts";
import { getLiveBiographies } from "../lib/content/history.ts";

const manifest = z.strictObject({
  season: SeasonIdSchema,
  entries: z.array(
    z.looseObject({
      id: entrySchema.shape.id,
      status: z.enum(["draft", "review", "held", "approved"]).default("draft"),
    }),
  ),
  sources: z.array(z.looseObject({ id: z.string() })).default([]),
  clearedMedia: z
    .record(z.string(), z.string().regex(/^[a-f0-9]{64}$/))
    .default({}),
});
function checkMarkdown(e, paths) {
  function visit(node) {
    if (["image", "imageReference", "html"].includes(node.type))
      throw Error(e.id + " use reviewed media, no HTML or inline images");
    if (node.type === "link" || node.type === "definition") {
      const url = node.url;
      if (
        url.startsWith("#source-")
          ? !e.sources.includes(url.slice(8))
          : url.startsWith("#entry-")
            ? !e.related.includes(url.slice(7))
            : url.startsWith("#image-")
              ? !/^#image-[1-9]\d*$/.test(url) ||
                Number(url.slice(7)) > e.images.length
              : !paths.has(url) && !/^https:\/\//i.test(url)
      )
        throw Error(e.id + " invalid Markdown link " + url);
    }
    for (const child of node.children ?? []) visit(child);
  }
  visit(unified().use(parse).use(gfm).parse(e.body));
}
function distinct(values, name) {
  const known = new Set();
  for (const value of values) {
    if (known.has(value)) throw Error("Duplicate " + name + " " + value);
    known.add(value);
  }
}
function stage(folder, out) {
  const root = fs.realpathSync(folder);
  function read(rel) {
    const target = path.resolve(root, rel);
    if (
      !target.startsWith(root + path.sep) ||
      fs.realpathSync(target) !== target ||
      !fs.statSync(target).isFile()
    )
      throw Error("Invalid file " + rel);
    return fs.readFileSync(target);
  }
  const utf8 = (bytes) =>
    new TextDecoder("utf8", { fatal: true, ignoreBOM: true }).decode(bytes);
  const bytes = read("pack.json");
  const { season, entries, sources, clearedMedia } = manifest.parse(
    JSON.parse(utf8(bytes)),
  );
  distinct(
    entries.map((e) => e.id),
    "entry ID",
  );
  distinct(
    sources.map((s) => s.id),
    "source ID",
  );
  const games = SeasonMapGamesSchema.parse(
    JSON.parse(
      fs.readFileSync(
        "content/looking-back/season-maps/" + season + "/games.json",
        "utf8",
      ),
    ),
  );
  const people = new Set([
    ...Object.keys(getSeasonNames()),
    ...knownPlayers(),
    ...getLiveBiographies().map((b) => b.slug),
  ]);
  for (const s of getSeasons())
    for (const c of [s.league, ...s.competitions])
      people.delete(c.competitionId);
  const paths = new Set(getPublicSitemap().map((p) => new URL(p.url).pathname));
  const report = {
    season,
    manifestSha256: sha256(bytes),
    held: [],
    warnings: [],
    bodySha256: {},
    mediaSha256: {},
    missingKinds: [],
    missingFixtureEntries: [],
  };
  const accepted = [];
  const media = new Map();
  for (const row of entries) {
    const { id, status, bodyFile, bodySha256, ...fields } = row;
    if (status !== "approved") {
      report.held.push({ id, status });
      continue;
    }
    if (bodyFile !== undefined) {
      if (
        fields.body !== undefined ||
        typeof bodyFile !== "string" ||
        !bodyFile.endsWith(".md") ||
        path.isAbsolute(bodyFile)
      )
        throw Error(id + " supply either body or a relative Markdown bodyFile");
      fields.body = utf8(read(bodyFile));
    }
    const e = entrySchema.parse({ id, ...fields });
    if (/^---\r?\n/.test(e.body))
      throw Error(id + " check Markdown frontmatter before importing");
    const hash = sha256(e.body);
    if (bodySha256 !== undefined && bodySha256 !== hash)
      throw Error(id + " body checksum mismatch");
    report.bodySha256[id] = hash;
    if (e.canonical && !paths.has(e.canonical))
      throw Error(id + " unknown canonical path");
    for (const person of e.people)
      if (!people.has(person))
        throw Error(id + " unregistered person " + person);
    for (const n of e.games)
      if (
        !games[n - 1] ||
        (e.kind === "fixture" && e.date && games[n - 1].date !== e.date)
      )
        throw Error(id + " invalid fixture or conflicting date " + n);
    if (!e.sources.length)
      report.warnings.push(id + " has no explicit references");
    if (e.kind === "object" && (!e.institution || !e.provenance))
      report.warnings.push(id + " check holding institution and provenance");
    checkMarkdown(e, paths);
    for (const asset of [...e.images, ...(e.audio ? [e.audio] : [])]) {
      const file = "media/" + path.basename(asset.src);
      if (!Object.hasOwn(clearedMedia, asset.src))
        throw Error(id + " media clearance missing");
      const content = read(file);
      const digest = sha256(content);
      if (digest !== clearedMedia[asset.src])
        throw Error(id + " media checksum mismatch");
      report.mediaSha256[asset.src] = digest;
      media.set(file, content);
    }
    accepted.push(e);
  }
  distinct(
    accepted.filter((e) => e.kind === "fixture").map((e) => e.games[0]),
    "fixture entry",
  );
  distinct(
    accepted.filter((e) => e.kind === "profile").map((e) => e.people[0]),
    "profile",
  );
  const refs = new Set(accepted.flatMap((e) => e.sources));
  const candidate = approvedSchema.parse({
    mediaSha256: report.mediaSha256,
    season,
    pack: { entries: accepted, sources: sources.filter((s) => refs.has(s.id)) },
  });
  report.missingKinds = entrySchema.shape.kind.options.filter(
    (kind) => !accepted.some((e) => e.kind === kind),
  );
  report.missingFixtureEntries = games
    .map((g) => g.n)
    .filter(
      (n) => !accepted.some((e) => e.kind === "fixture" && e.games.includes(n)),
    );
  const data = JSON.stringify(candidate, null, 2) + "\n";
  report.approvedCount = accepted.length;
  if (accepted.length) report.candidateSha256 = sha256(data);
  const parent = fs.realpathSync(path.dirname(out));
  const repo = fs.realpathSync(process.cwd());
  if (parent === repo || parent.startsWith(repo + path.sep))
    throw Error("Stage outside the website checkout");
  fs.mkdirSync(out, { mode: 0o700 });
  if (media.size) fs.mkdirSync(path.join(out, "media"));
  for (const [file, content] of media)
    fs.writeFileSync(path.join(out, file), content);
  if (accepted.length) fs.writeFileSync(path.join(out, "candidate.json"), data);
  fs.writeFileSync(
    path.join(out, "report.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(
    "Private review only.",
    accepted.length,
    "candidate entries,",
    report.held.length,
    "held. See report.json.",
  );
}
let temp;
try {
  const [source, out] = process.argv.slice(2);
  if (!source || !out)
    throw Error(
      "Usage: node scripts/import-exhibition.mjs FOLDER_OR_ZIP NEW_PRIVATE_DIRECTORY",
    );
  let folder = source;
  if (!fs.statSync(source).isDirectory()) {
    temp = fs.mkdtempSync(path.join(os.tmpdir(), "lb-exhibition-"));
    execFileSync("python3", [
      "-I",
      fileURLToPath(new URL("./import-exhibition-zip.py", import.meta.url)),
      path.resolve(source),
      temp,
    ]);
    folder = temp;
    if (!fs.existsSync(path.join(folder, "pack.json"))) {
      const options = fs
        .readdirSync(temp)
        .filter((name) => fs.existsSync(path.join(temp, name, "pack.json")));
      if (options.length !== 1)
        throw Error(
          "Expected one pack.json at ZIP root or in one enclosing folder",
        );
      folder = path.join(temp, options[0]);
    }
  }
  stage(folder, path.resolve(out));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (temp) fs.rmSync(temp, { recursive: true, force: true });
}
