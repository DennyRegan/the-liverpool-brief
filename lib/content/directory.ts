import { people } from "./explore.ts";
import { getLiveBiographies } from "./history.ts";
import { getPlayerPageSlugs } from "./players.ts";
import { getConnectedPieces } from "./related.ts";
import { getSeasons } from "./seasons.ts";

export function directory() {
  const { list } = people(),
    seasons = getSeasons(),
    pages = getPlayerPageSlugs(),
    pieces = getConnectedPieces();
  const names = new Map(
    list.filter((p) => p.player).map((p) => [p.id, p.name]),
  );
  const bios = getLiveBiographies().filter(
    (b) => b.role !== "Manager" && b.role !== "Secretary-manager",
  );
  for (const b of bios)
    if (!names.has(b.slug)) names.set(b.slug, b.title.split(":")[0]);
  return [...names]
    .map(([id, name]) => {
      const bio = bios.find((b) => b.slug === id);
      const rows = seasons.flatMap((s) => {
        const goals = s.topScorers.find((t) => t.personId === id)?.goals;
        return goals !== undefined || s.keyPlayerIds.includes(id)
          ? [{ season: s.season, goals }]
          : [];
      });
      return {
        id,
        name,
        bio: !!bio,
        role: bio?.role,
        rows,
        page: pages.includes(id),
        writing: pieces
          .filter(
            (p) =>
              p.players.includes(id) &&
              !p.href.startsWith("/looking-back/biographies/"),
          )
          .map((p) => ({ title: p.title, href: p.href })),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "en-GB"));
}
