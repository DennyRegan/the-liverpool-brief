import { places } from "./explore.ts";
import { getTimeline } from "./timeline.ts";
export function ground() {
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
    games: places().find((c) => c.name === "Liverpool")?.games ?? [],
  };
}
