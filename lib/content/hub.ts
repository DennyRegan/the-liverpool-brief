import { timeMachineIndex } from "./time-machine.ts";
import { getVisibleSeries } from "./history.ts";
import { seriesGuide } from "./series-guide.ts";
import { getSeasonRecords, leagueFinish, SEASONS_PATH } from "./seasons.ts";
import { machinePath } from "../machine-path.ts";
import { gamePath } from "../league.ts";

export function hubBooks(now = new Date()) {
  return getVisibleSeries(now, { VERCEL_ENV: "production" })
    .map((s) => ({
      guide: seriesGuide(s),
      modern: s.slug === "klopps-liverpool",
      opening: s.parts[0].excerpt,
      date: s.parts.reduce((date, p) => (date > p.date ? date : p.date), ""),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
export function hubDecades(now = new Date()) {
  const records = getSeasonRecords().map(s => s.season);
  const { league, years, moments } = timeMachineIndex(now);
  return [...new Set(years.map((y) => y - (y % 10)))].map((start) => {
    const within = (year: number) => year >= start && year < start + 10;
    const histories = records.filter(id => within(Number(id.slice(0, 4))));
    const seasons = league
      .filter((s) => within(Number(s.season.slice(0, 4))))
      .map((s) => {
        const y = Number(s.season.slice(0, 4));
        return {
          year: y,
          id: s.season,
          division: s.division,
          position: s.position,
          finish: leagueFinish(s.position),
          href: histories.includes(s.season) ? SEASONS_PATH + "/" + s.season : s.href ?? (y === 1892 ? machinePath(y) : gamePath(s.season)),
        };
      });
    const events = moments.filter((m) => within(m.year));
    const selected =
      events.find((m) => m.topic === "Remembrance") ??
      events.find((m) => m.match) ??
      events.find((m) => m.topic !== "Season") ??
      events[0];
    return {
      start,
      histories,
      seasons,
      years: years.filter(within),
      story: selected
        ? {
            title: selected.title,
            date: selected.date,
            href: "/looking-back/timeline#" + selected.id,
          }
        : undefined,
    };
  });
}
export type Decade = ReturnType<typeof hubDecades>[number];
