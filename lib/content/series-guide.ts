import { readMinutes } from "./history-article.ts";
import { SERIES_PATH, type getVisibleSeries } from "./history.ts";
import type { SeriesGuide } from "../series-progress.ts";

export function seriesGuide(
  series: ReturnType<typeof getVisibleSeries>[number],
): SeriesGuide {
  const href = SERIES_PATH + "/" + series.slug;
  return {
    title: series.title,
    href,
    total: series.totalParts,
    chapters: series.parts
      .filter((p) => !p.scheduled)
      .map((p) => ({
        href: href + "/" + p.slug,
        title: p.title,
        number: p.partNumber,
        minutes: readMinutes(p.body),
      })),
  };
}
