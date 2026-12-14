import { getSeasonMapSeasons } from "../content/season-map.ts";
import { existsSync } from "node:fs";
import { join } from "node:path";

const featuredSeason = "1976-77";

export function exhibitionEnabled(id: string, root = process.cwd()) {
  const folder = join(root, "content/exhibitions", id);
  return (
    id === featuredSeason &&
    existsSync(join(folder, "release.json")) &&
    existsSync(join(folder, "approved.json")) &&
    getSeasonMapSeasons(root).includes(id)
  );
}

export function featuredMuseum(root = process.cwd()) {
  const id = featuredSeason;
  if (!exhibitionEnabled(id, root)) return;
  const year = id.replace("-", "–");
  return {
    id,
    year,
    title: "Liverpool " + year,
    name: "The Liverpool Brief Museum",
    href: "/looking-back/seasons/" + id + "/exhibition",
    description:
      "Explore all 62 matches, the players, the supporters and the stories behind Liverpool’s first European Cup.",
  };
}
