import { points, type Game as LeagueGame } from "../league.ts";
import type { Game } from "./model.ts";

// The server checks the complete schedule against the league archive. The
// reader sees only a prefix of that schedule. Never load the hidden rows here.
export function progression(games: Game[], season: string) {
  const fixtures = games.filter((g) => g.cup === "League");
  const rows: LeagueGame[] = fixtures.map((g) => [
    g.iso,
    g.opponent,
    g.venue === "H" ? "H" : "A",
    g.gf,
    g.ga,
    "",
  ]);
  const totals = points(season, rows);
  return fixtures.map((game, index) => ({
    game,
    played: index + 1,
    points: totals[index],
  }));
}

type Standing = {
  club: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  points: number;
};
export type Snapshot = {
  date: string;
  season: string;
  status: "approved";
  source: string;
  rulesSource: string;
  pointsForWin: number;
  clubs: Standing[];
  // Optional, separately checked permutations supplied by the editor.
  permutations?: { text: string; source: string }[];
};
function web(s: string) {
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
}

// A missing or partial return must never be mistaken for the league table.
// Positions are as printed. Never sort level clubs or assume a tie-break rule.
export function checkedTable(
  snapshot: Snapshot | undefined,
  season: string,
  visible: Game[],
  totalGames: number,
) {
  const results = progression(visible, season);
  const last = results.at(-1);
  if (
    !snapshot ||
    snapshot.status !== "approved" ||
    snapshot.season !== season ||
    !last ||
    snapshot.date !== last.game.iso ||
    !web(snapshot.source) ||
    !web(snapshot.rulesSource) ||
    !Array.isArray(snapshot.clubs) ||
    !Number.isSafeInteger(totalGames) ||
    totalGames < results.length ||
    totalGames !== 2 * (snapshot.clubs.length - 1)
  )
    return;
  const { clubs, pointsForWin } = snapshot;
  // Require a recorded win in this prefix to check the supplied rule.
  const win = results.findIndex(({ game }) => game.gf > game.ga);
  if (
    win < 0 ||
    pointsForWin !== results[win].points - (results[win - 1]?.points ?? 0)
  )
    return;
  if (
    clubs.some((c) => typeof c?.club !== "string" || c.club !== c.club.trim())
  )
    return;
  if (
    snapshot.permutations !== undefined &&
    (!Array.isArray(snapshot.permutations) ||
      snapshot.permutations.some(
        (p) => typeof p?.text !== "string" || !p.text.trim() || !web(p.source),
      ))
  )
    return;
  if (
    new Set(clubs.map((c) => c.club.trim().toLowerCase())).size !== clubs.length
  )
    return;
  let balance = 0,
    goals = 0,
    draws = 0;
  for (const [index, c] of clubs.entries()) {
    if (
      !c.club.trim() ||
      ![c.played, c.won, c.drawn, c.lost, c.gf, c.ga, c.points].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ) ||
      c.played > totalGames ||
      c.played !== c.won + c.drawn + c.lost ||
      c.points !== c.won * pointsForWin + c.drawn ||
      (index > 0 && c.points > clubs[index - 1].points)
    )
      return;
    balance += c.won - c.lost;
    goals += c.gf - c.ga;
    draws += c.drawn;
  }
  if (balance || goals || draws % 2) return;
  const liverpool = clubs.find((c) => c.club === "Liverpool");
  if (
    !liverpool ||
    liverpool.played !== last.played ||
    liverpool.points !== last.points ||
    (last.game.position != null &&
      clubs.indexOf(liverpool) + 1 !== last.game.position) ||
    results.some((r) => !clubs.some((c) => c.club === r.game.opponent)) ||
    liverpool.drawn !== results.filter(({ game: g }) => g.gf === g.ga).length ||
    liverpool.won !== results.filter(({ game: g }) => g.gf > g.ga).length ||
    liverpool.gf !== results.reduce((n, r) => n + r.game.gf, 0) ||
    liverpool.ga !== results.reduce((n, r) => n + r.game.ga, 0)
  )
    return;
  return {
    ...snapshot,

    clubs: clubs.map((c) => ({
      ...c,
      remaining: totalGames - c.played,
      inHand: liverpool.played - c.played,
    })),
  };
}
