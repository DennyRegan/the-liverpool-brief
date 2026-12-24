import { biographyLabel, getLiveBiographies } from "./history.ts";
import { getPlayerPageSlugs } from "./players.ts";
import { getConnectedPieces } from "./related.ts";
import { campaignScope } from "../season-display.ts";
import { getSeasonRecords, getSeasonNames, getSeasons } from "./seasons.ts";

/** Key players and leading scorers form the season-based part of the directory. */
export function directoryPlayerIds(seasons = getSeasons()) {
  return new Set(seasons.flatMap(s => [...s.keyPlayerIds, ...s.topScorers.map(r => r.personId)]));
}

/** Only link players who actually have a directory entry. */
export function directoryNames(seasons = getSeasons()) {
  const labels = getSeasonNames();
  const names = new Map([...directoryPlayerIds(seasons)].map(id => [id, labels[id]]));
  const bios = getLiveBiographies().filter(
    (b) => b.role !== "Manager" && b.role !== "Secretary-manager",
  );
  for (const b of bios)
    if (!names.has(b.slug)) names.set(b.slug, biographyLabel(b, labels));
  return { names, bios };
}

export function directory() {
  const seasons = getSeasons(),
    { names, bios } = directoryNames(seasons),
    pages = getPlayerPageSlugs(),
    pieces = getConnectedPieces();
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

// Only the directory needs these selected references. Keep them out of
// My Liverpool's post-1959 records and never extend the player roster here.
export function directoryWithHistory() {
  const early = getSeasonRecords().filter(s => s.season < "1959-60");
  return directory().map(player => ({
    ...player,
    early: early.flatMap(s => {
      const named = (row: { personId: string }) => row.personId === player.id;
      const goals = s.topScorers.find(named)?.goals;
      const key = s.keyPlayerIds.includes(player.id);
      const arrival = s.transfers.in.some(named);
      const departure = s.transfers.out.some(named);
      if (!key && goals === undefined && !arrival && !departure) return [];
      const { context, scoring } = campaignScope(s.season, s.league.competitionId);
      const label = [
        context,
        key && "Key player",
        goals !== undefined && "Top scorer, " + goals + (goals === 1 ? "\u00a0goal" : "\u00a0goals"),
        goals !== undefined && scoring,
        arrival && "Arrival",
        departure && "Departure",
      ].filter(Boolean).join(" · ");
      return [{ season: s.season, goals, label }];
    }),
  }));
}
