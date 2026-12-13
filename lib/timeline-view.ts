import type { Campaign, Moment } from "./content/timeline.ts";

export const chapters = [
  [1892, "A club for the city", "foundry"],
  [1906, "The rise of the Kop", "terrace"],
  [1919, "Between the wars", "terrace"],
  [1939, "War and the long return", "bus"],
  [1959, "Shankly’s Liverpool", "manager"],
  [1974, "The Boot Room in Europe", "tunnel"],
  [1985, "A city united", "mersey"],
  [1992, "The Premier League years", "shirts"],
  [2001, "From Dortmund to Istanbul", "lights"],
  [2010, "A changing Anfield", "kop"],
  [2015, "Klopp’s Liverpool", "tunnel"],
  [2024, "The next generation", "kop"],
] as const;

export function chapterIndex(m: Moment) {
  const year = m.id === "2000-01" ? 2001 : m.season === m.id ? m.year - 1 : m.year;
  // Summer changes of manager occur after the spring finals.
  if (year === 1974 && m.id.startsWith("1973-74-")) return 4;
  if (year === 1985 && m.id === "heysel") return 5;
  if (year === 2024 && m.season === "2023-24") return 10;
  if (year === 1959 && m.id === "1959-60-hunt-debut") return 3;
  return chapters.reduce<number>((at, [start], i) => (year >= start ? i : at), 0);
}
export const routes = [
  "All history",
  "League titles",
  "Europe",
  "Match Revisited",
  "Anfield",
  "Women",
  "Remembrance",
] as const;
export type Route = (typeof routes)[number];
export function onRoute(m: Moment, route: Route, rows: Campaign[]) {
  if (route === "All history") return true;
  if (route === "League titles")
    return rows.some(
      (r) =>
        r.season === m.season &&
        r.position === 1 &&
        ["First Division", "Premier League"].includes(r.division) &&
        (m.id === r.season ||
          ["hawthorns", "second-title", "third-title", "defence", "stoke"].includes(m.id)),
    );
  if (route === "Match Revisited") return Boolean(m.match);
  if (route === "Europe")
    return (
      m.topic === "Europe" ||
      (m.topic === "Season" &&
        rows.some(
          (r) =>
            r.season === m.id && r.honours?.some((t) => /European Cup|UEFA Cup|Champions League/.test(t)),
        ))
    );
  return m.topic === route;
}
export function nearest(moments: Moment[], year: number) {
  if (year >= moments.at(-1)!.year) return moments.at(-1)!;
  return moments.reduce((best, m) => (Math.abs(m.year - year) < Math.abs(best.year - year) ? m : best));
}
export function normalise(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[–—]/g, "-");
}
export function searchTimeline(items: Moment[], rows: Campaign[], query: string) {
  if (!query.trim()) return items;
  const terms = normalise(query).trim().split(/\s+/);
  return items.filter((m) => {
    const row = m.topic === "Season" ? rows.find((r) => r.season === m.id) : undefined;
    const haystack = normalise(
      [
        m.date,
        m.season,
        m.topic,
        m.title,
        m.text,
        m.match,
        row?.manager,
        row?.scorer,
        row?.honours?.join(" "),
        ...m.reading.map((r) => r.label),
      ].join(" "),
    );
    return terms.every((t) => haystack.includes(t));
  });
}
