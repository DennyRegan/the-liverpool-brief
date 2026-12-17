export const resultsPath = "/looking-back/results";
export type Game = [
  date: string,
  opponent: string,
  venue: "H" | "A",
  scored: number,
  against: number,
  historical: string,
];
export type SeasonGames = { id: string; division: string; position: number; href?: string; games: Game[] };
export type Fixture = { season: string; game: Game };
export function outcome(g: Game) {
  return g[3] > g[4] ? "W" : g[3] === g[4] ? "D" : "L";
}
export function summary(games: Game[]) {
  let wins = 0,
    draws = 0,
    scored = 0,
    against = 0,
    clean = 0,
    run = 0,
    best = 0,
    winRun = 0,
    bestWins = 0;
  for (const g of games) {
    const result = outcome(g);
    if (result === "W") wins++;
    if (result === "D") draws++;
    scored += g[3];
    against += g[4];
    if (!g[4]) clean++;
    run = result === "L" ? 0 : run + 1;
    winRun = result === "W" ? winRun + 1 : 0;
    best = Math.max(best, run);
    bestWins = Math.max(winRun, bestWins);
  }
  return {
    played: games.length,
    wins,
    draws,
    losses: games.length - wins - draws,
    scored,
    against,
    clean,
    best,
    bestWins,
  };
}
export function points(id: string, games: Game[], modern = false) {
  let n = 0;
  return games.map(
    (g) => (n += outcome(g) === "D" ? 1 : outcome(g) === "L" ? 0 : modern || id >= "1981-82" ? 3 : 2),
  );
}
export function nearestGame(fixtures: Fixture[], day: string) {
  const stamp = Date.parse(day);
  if (!Number.isFinite(stamp) || !fixtures.length) return;
  return fixtures.reduce((a, b) =>
    Math.abs(Date.parse(b.game[0]) - stamp) < Math.abs(Date.parse(a.game[0]) - stamp) ? b : a,
  );
}
export function seasonName(s: string) {
  return s.replace("-", "–");
}
// Keep the server and WebKit in agreement on the UK abbreviation for September.
export const dateName = (date: string) =>
  new Date(date + "T12:00Z").toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).replace(" Sep ", " Sept ");
export const rivalPath = (name: string) => resultsPath + "#club/" + encodeURIComponent(name);
export const gamePath = (id: string, day?: string) => resultsPath + "#season/" + id + (day ? "/" + day : "");
