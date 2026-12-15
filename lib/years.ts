import type { Year } from "./content/years.ts";
export const firstSeasonKey = "tlb.firstSeason";

export function openingSeason(rows: Pick<Year, "id">[], fragment = "", saved = "") {
  for (const id of [fragment, saved, "1987-88"]) {
    const index = rows.findIndex((row) => row.id === id);
    if (index !== -1) return index;
  }
  return 0;
}

export function honoursFor(years: Year[]) {
  const honours = new Map<string, { key: string; label: string; wins: Year[] }>();
  for (const year of years)
    for (const trophy of year.honours) {
      const league = ["first-division", "premier-league"].includes(trophy.id);
      const key = league ? "titles" : trophy.id;
      const label = league
        ? "League titles"
        : key === "european-cup"
          ? "European Cup / Champions League"
          : key === "charity-shield"
            ? "Charity / Community Shield"
            : trophy.name;
      if (!honours.has(key)) honours.set(key, { key, label, wins: [] });
      honours.get(key)!.wins.push(year);
    }
  return Array.from(honours.values()).sort((a, b) => b.wins.length - a.wins.length);
}
