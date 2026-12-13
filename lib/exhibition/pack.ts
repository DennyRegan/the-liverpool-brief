// Only human-selected releases live here. Importing a ZIP never creates a release.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { z } from "zod";
import { SeasonMapGamesSchema } from "../content/season-map.ts";
import { getSeason, SeasonIdSchema } from "../content/seasons.ts";
import { getLondonToday } from "../content/homepage.ts";
import type { Pack } from "./model.ts";

const text = z
  .string()
  .refine((s) => s.trim().length > 0 && !s.includes("\0"), "Required text");
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const recordId = id.refine(
  (s) => !s.startsWith("lb-"),
  "lb- is reserved for existing site records",
);
const date = z.iso.date();
const digest = z.string().regex(/^[a-f0-9]{64}$/);
const unique = <T>(values: T[]) => new Set(values).size === values.length;
const ids = z.array(id).refine(unique, "Repeated reference").default([]);
const count = z.number().int().nonnegative();
const source = z.strictObject({
  id: recordId,
  label: text,
  url: z.url({ protocol: /^https$/ }).refine((s) => {
    const u = new URL(s);
    return !u.username && !u.password;
  }, "Remove credentials"),
  publication: text.optional(),
  date: date.optional(),
  archive: text.optional(),
  correction: text.optional(),
});
const rights = { credit: text, rights: text };
const image = z.strictObject({
  ...rights,
  src: z
    .string()
    .regex(
      /^\/exhibitions\/\d{4}-\d{2}\/[a-z0-9-]+\.(?:jpg|jpeg|png|webp|avif)$/,
    ),
  alt: text,
  view: text,
});
const audio = z.strictObject({
  ...rights,
  src: z
    .string()
    .regex(/^\/exhibitions\/\d{4}-\d{2}\/[a-z0-9-]+\.(?:mp3|ogg|m4a)$/),
  transcript: text,
});
export const entrySchema = z.strictObject({
  id: recordId,
  kind: z.enum([
    "chapter",
    "introduction",
    "object",
    "city",
    "profile",
    "event",
    "fixture",
    "perspective",
    "press",
  ]),
  title: text,
  body: text,
  intro: text.optional(),
  byline: text.optional(),
  published: date.optional(),
  date: date.optional(),
  games: z
    .array(z.number().int().positive())
    .refine(unique, "Repeated fixture")
    .default([]),
  people: ids,
  related: ids,
  sources: ids,
  images: z.array(image).default([]),
  category: text.optional(),
  creator: text.optional(),
  institution: text.optional(),
  provenance: text.optional(),
  location: text.optional(),
  position: text.optional(),
  appearances: count.optional(),
  goals: count.optional(),
  canonical: z
    .string()
    .regex(/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/)
    .optional(),
  audio: audio.optional(),
});
export const packSchema = z
  .strictObject({ entries: z.array(entrySchema), sources: z.array(source) })
  .superRefine((p, ctx) => {
    function issue(message: string) {
      ctx.addIssue({ code: "custom", message });
    }
    const entries = new Set(p.entries.map((e) => e.id));
    const sources = new Set(p.sources.map((s) => s.id));
    if (entries.size !== p.entries.length) issue("Duplicate entry ID");
    if (sources.size !== p.sources.length) issue("Duplicate source ID");
    if (p.entries.filter((e) => e.kind === "introduction").length > 1)
      issue("Duplicate introduction");
    const used = new Set<string>();
    const today = getLondonToday(new Date());
    for (const e of p.entries) {
      if (e.published && e.published > today)
        issue(e.id + " has not been published yet");
      if (e.kind === "fixture" && e.games.length !== 1)
        issue(e.id + " requires exactly one game");
      if (e.kind === "event" && !e.date)
        issue(e.id + " requires an event date");
      if (e.kind === "profile" && e.people.length !== 1)
        issue(e.id + " requires exactly one person");
      if (
        (["object", "press", "fixture", "event"].includes(e.kind) ||
          e.appearances !== undefined ||
          e.goals !== undefined) &&
        !e.sources.length
      )
        issue(e.id + " requires a source");
      if (!unique(e.images.map((im) => im.view)))
        issue(e.id + " needs distinct image view labels");
      for (const target of e.related)
        if (!entries.has(target) || target === e.id)
          issue(e.id + " invalid relationship " + target);
      for (const target of e.sources) {
        used.add(target);
        if (!sources.has(target)) issue(e.id + " unknown source " + target);
      }
    }
    for (const ref of sources)
      if (!used.has(ref)) issue("Unreferenced source " + ref);
  });
export function sha256(data: Buffer | string) {
  return createHash("sha256").update(data).digest("hex");
}
const releaseSchema = z.strictObject({
  season: SeasonIdSchema,
  approvedBy: z.literal("Denny Regan"),
  approvedOn: date,
  sha256: digest,
});
export function loadPack(season: string, root = process.cwd()): Pack {
  SeasonIdSchema.parse(season);
  const folder = path.join(root, "content", "exhibitions", season);
  const manifest = path.join(folder, "release.json");
  if (!fs.existsSync(manifest)) return { entries: [], sources: [] };
  function read(name: string) {
    const file = path.join(folder, name);
    if (
      fs.realpathSync(file) !==
      path.join(fs.realpathSync(root), "content", "exhibitions", season, name)
    )
      throw Error("Unexpected exhibition file link");
    return fs.readFileSync(file);
  }
  const release = releaseSchema.parse(
    JSON.parse(read("release.json").toString("utf8")),
  );
  if (
    release.season !== season ||
    release.approvedOn > getLondonToday(new Date())
  )
    throw Error("Check exhibition release date and season");
  const bytes = read("approved.json");
  if (sha256(bytes) !== release.sha256)
    throw Error("Exhibition changed since approval");
  const approved = approvedSchema.parse(JSON.parse(bytes.toString("utf8")));
  if (approved.season !== season) throw Error("Wrong exhibition season");
  for (const [src, hash] of Object.entries(approved.mediaSha256)) {
    const file = path.join(fs.realpathSync(root), "public", src);
    if (
      fs.realpathSync(file) !== file ||
      sha256(fs.readFileSync(file)) !== hash
    )
      throw Error("Media changed since approval: " + src);
  }
  return approved.pack;
}
export const approvedSchema = z
  .strictObject({
    season: SeasonIdSchema,
    pack: packSchema,
    mediaSha256: z.record(z.string(), digest).default({}),
  })
  .superRefine((value, ctx) => {
    const season = getSeason(value.season);
    if (!season) throw Error("Unknown season");
    const games = SeasonMapGamesSchema.parse(
      JSON.parse(
        fs.readFileSync(
          "content/looking-back/season-maps/" + value.season + "/games.json",
          "utf8",
        ),
      ),
    );
    const year = Number(value.season.slice(0, 4));
    const mediaPaths = new Set<string>();
    function issue(message: string) {
      ctx.addIssue({ code: "custom", message });
    }
    for (const e of value.pack.entries) {
      if (e.games.some((n) => !games[n - 1])) issue(e.id + " unknown fixture");
      if (
        e.date &&
        (e.date > getLondonToday(new Date()) ||
          (["fixture", "event"].includes(e.kind) &&
            (e.date < year + "-07-01" || e.date > year + 1 + "-06-30")))
      )
        issue(e.id + " check historical date");
      if (
        e.kind === "fixture" &&
        e.date &&
        games[e.games[0] - 1]?.date !== e.date
      )
        issue(e.id + " fixture date mismatch");
      if (e.appearances !== undefined || e.goals !== undefined) {
        const leader = season.topScorers.find(
          (r) => r.personId === e.people[0],
        );
        const maximum = Math.max(...season.topScorers.map((r) => r.goals), 0);
        if (
          e.kind !== "profile" ||
          (e.appearances ?? 0) > games.length ||
          (e.goals !== undefined &&
            ((leader && leader.goals !== e.goals) ||
              (maximum && e.goals > maximum) ||
              (e.appearances === 0 && e.goals > 0)))
        )
          issue(e.id + " check profile totals");
      }
      for (const media of [...e.images, ...(e.audio ? [e.audio] : [])]) {
        mediaPaths.add(media.src);
        if (
          !media.src.startsWith("/exhibitions/" + value.season + "/") ||
          !value.mediaSha256[media.src]
        )
          issue(e.id + " check media season and checksum");
      }
    }
    for (const src of Object.keys(value.mediaSha256))
      if (!mediaPaths.has(src)) issue("Unexpected media " + src);
  });

// Separately approved data. Never open the manuscript when revealing results in order.
const secureUrl = z.url({ protocol: /^https$/ });
const tableSchema = z.strictObject({
  season: SeasonIdSchema,
  date,
  source: secureUrl,
  rulesSource: secureUrl,
  status: z.literal("approved"),
  pointsForWin: count,
  clubs: z.array(
    z.strictObject({
      club: text,
      played: count,
      won: count,
      drawn: count,
      lost: count,
      gf: count,
      ga: count,
      points: count,
    }),
  ),
  permutations: z.array(z.strictObject({ text, source: secureUrl })).optional(),
});
export function loadTables(season: string, root = process.cwd()) {
  SeasonIdSchema.parse(season);
  const folder = path.join(
    fs.realpathSync(root),
    "content",
    "exhibitions",
    season,
  );
  const manifest = path.join(folder, "tables-release.json");
  if (!fs.existsSync(manifest)) return [];
  const file = path.join(folder, "tables.json");
  if (fs.realpathSync(manifest) !== manifest || fs.realpathSync(file) !== file)
    throw Error("Unexpected table link");
  const release = releaseSchema.parse(
    JSON.parse(fs.readFileSync(manifest, "utf8")),
  );
  const bytes = fs.readFileSync(file);
  if (
    release.season !== season ||
    release.approvedOn > getLondonToday(new Date()) ||
    sha256(bytes) !== release.sha256
  )
    throw Error("Check table approval");
  const tables = z.array(tableSchema).parse(JSON.parse(bytes.toString("utf8")));
  if (
    !unique(tables.map((t) => t.date)) ||
    tables.some((t) => t.season !== season)
  )
    throw Error("Check table dates and seasons");
  return tables;
}
