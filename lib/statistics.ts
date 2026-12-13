import { outcome, summary, type Fixture, type Game, type SeasonGames } from "./league.ts";
export type Campaign = SeasonGames & { managers: string[] };
export type Venue = "H" | "A" | "";
export function totals(games: Game[]) {
  const t = summary(games);
  return {
    ...t,
    difference: t.scored - t.against,
    rate: t.played ? t.wins / t.played : 0,
    modern: 3 * t.wins + t.draws,
  };
}
export function fixtures(seasons: Campaign[], venue: Venue) {
  return seasons.flatMap((s) =>
    s.games.filter((g) => !venue || g[2] === venue).map((game) => ({ game, season: s.id })),
  );
}
function extremes(rows: Fixture[], sign: number) {
  const margin = (f: Fixture) => sign * (f.game[3] - f.game[4]);
  const best = rows.reduce((n, f) => Math.max(n, margin(f)), 0);
  return best ? rows.filter((f) => margin(f) === best) : [];
}
// Keep all equally long spells, including a run still open at the end of a selection.
export function runs(rows: Fixture[], accept: (g: Game) => boolean) {
  let start = 0,
    max = 0;
  const spans: Fixture[][] = [];
  function finish(end: number) {
    const length = end - start;
    if (length && length >= max) {
      if (length > max) spans.length = 0;
      spans.push(rows.slice(start, end));
      max = length;
    }
    start = end + 1;
  }
  rows.forEach((f, i) => {
    if (!accept(f.game)) finish(i);
  });
  finish(rows.length);
  return spans;
}
export function records(rows: Fixture[]) {
  return {
    wins: extremes(rows, 1),
    losses: extremes(rows, -1),
    streaks: [
      { label: "Unbeaten", spans: runs(rows, (g) => outcome(g) !== "L") },
      { label: "Consecutive wins", spans: runs(rows, (g) => outcome(g) === "W") },
      { label: "Clean sheets", spans: runs(rows, (g) => g[4] === 0) },
      { label: "Scored in every game", spans: runs(rows, (g) => g[3] > 0) },
    ],
  };
}
export function starts(seasons: Campaign[], venue: Venue, n: number, reverse = false) {
  return seasons
    .flatMap((s) => {
      const games = s.games.filter((g) => !venue || g[2] === venue).slice(0, n);
      if (games.length !== n) return [];
      const t = totals(games);
      return [{ ...t, id: s.id, games, position: s.position, division: s.division }];
    })
    .sort(
      (a, b) =>
        (reverse ? -1 : 1) * (b.modern - a.modern || b.difference - a.difference || b.scored - a.scored) ||
        a.id.localeCompare(b.id),
    );
}
export function grouped(seasons: Campaign[], venue: Venue, by: "club" | "decade" | "manager") {
  const groups = new Map<string, Game[]>();
  for (const s of seasons) {
    const era =
      by === "decade" ? s.id.slice(0, 3) + "0s" : s.managers.join(" / ") || "Before manager records";
    for (const g of s.games) {
      if (venue && venue !== g[2]) continue;
      const key = by === "club" ? g[1] : era;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(g);
    }
  }
  return Array.from(groups, ([name, games]) => ({ name, games, ...totals(games) }));
}
