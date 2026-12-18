import { matches, places } from "./explore.ts";
import { getTimeline } from "./timeline.ts";
export function ground() {
  const home = new Set(matches().rows.filter(m => m.venue === "H").map(m => m.date));
  return {
    events: getTimeline()
      .moments.filter((m) => m.topic === "Anfield")
      .map(({ id, year, date, title, text }) => ({
        id,
        year,
        date,
        title,
        text,
      })),
    games: places().find((c) => c.name === "Liverpool")?.games.filter(g => home.has(g.date)) ?? [],
  };
}
