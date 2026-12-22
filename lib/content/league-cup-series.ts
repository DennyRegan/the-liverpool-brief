import { getVisibleSeriesBySlug, SERIES_PATH } from "./history.ts";
import { ROOM } from "./trophy-guides.ts";

export const leagueCupSeries = "four-in-a-row";
export const leagueCupShelf = ROOM + "#league-cup";

export function leagueCupFeature(now = new Date()) {
  const series = getVisibleSeriesBySlug(leagueCupSeries, now);
  if (!series || series.parts.length !== series.totalParts || series.parts.some(p => p.scheduled))
    return;
  return { title: series.title, href: SERIES_PATH + "/" + series.slug, total: series.totalParts };
}
