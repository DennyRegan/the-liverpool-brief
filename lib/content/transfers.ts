import { getSeasonNames, getSeasons } from "./seasons.ts";
import { getLiveBiographies } from "./history.ts";
import { fold } from "../library-search.ts";
export function transfers() {
  const names = getSeasonNames(),
    bios = new Set(getLiveBiographies().map((b) => b.slug));
  return getSeasons().flatMap((s) =>
    (["in", "out"] as const).flatMap((direction) =>
      s.transfers[direction].map((t) => ({
        ...t,
        name: names[t.personId],
        season: s.season,
        direction,
        bio: bios.has(t.personId),
      })),
    ),
  );
}
export function movement(
  rows: ReturnType<typeof transfers>,
  q = "",
  year = "",
  direction = "",
  deal = "",
) {
  const term = fold(q);
  return rows.filter(
    (r) =>
      (!term || fold(r.name + " " + r.club).includes(term)) &&
      (!year || r.season === year) &&
      (!direction || direction === r.direction) &&
      (!deal || deal === r.deal),
  );
}
