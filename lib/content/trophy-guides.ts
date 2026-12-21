import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { onlyLive } from "./go-live.ts";

export const ROOM = "/looking-back/explore/trophies";
const shelves = {
  "league-titles": "League titles",
  "second-division": "Second Division",
  "fa-cup": "FA Cup",
  "league-cup": "League Cup",
  "charity-community-shield": "Charity / Community Shield",
  "european-cup-champions-league": "European Cup / Champions League",
  "uefa-cup": "UEFA Cup",
  "football-league-super-cup": "Football League Super Cup",
  heritage: "Early honours",
};
const fields = z
  .object({
    date: z.iso.date(),
    shelf: z.enum(
      Object.keys(shelves) as [
        keyof typeof shelves,
        ...(keyof typeof shelves)[],
      ],
    ),
    season: z
      .string()
      .regex(/^\d{4}-\d{2}$/)
      .optional(),
  })
  .strict();

export function liveGuides(now = new Date(), root = process.cwd()) {
  const dir = join(root, "content/trophy-room");
  if (!existsSync(dir)) return [];
  const guides = readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const slug = z
        .string()
        .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
        .parse(file.slice(0, -3));
      const { data, content } = matter(readFileSync(join(dir, file), "utf8"));
      const meta = fields.parse(data);
      const heading = /^# ([^\n]+)\n/.exec(content);
      if (!heading || !content.slice(heading[0].length).trim())
        throw Error("Missing Trophy Room heading or text in " + file);
      const body = content.slice(heading[0].length).trim();
      const label = [shelves[meta.shelf], meta.season?.replace("-", "–")]
        .filter(Boolean)
        .join(" · ");
      return {
        ...meta,
        label,
        slug,
        href: ROOM + "/" + slug,
        title: heading[1],
        body,
      };
    });
  return onlyLive(guides, now).sort(
    (a, b) =>
      (a.season ?? "").localeCompare(b.season ?? "") ||
      a.slug.localeCompare(b.slug),
  );
}
export function guideIndex() {
  return liveGuides().map(({ shelf, season, href, title }) => ({
    shelf,
    season,
    href,
    title,
  }));
}
