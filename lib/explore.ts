import { dateName, gamePath, type SeasonGames } from "./league.ts";
export const tools = {
  trophies: [
    "The trophy room",
    "Trace league titles since 1893 and cup honours from the 1959–60 season.",
  ],
  finder: [
    "Match finder",
    "Search completed league seasons and selected cup matches. Scores show Liverpool first.",
  ],
  connections: [
    "Liverpool connections",
    "Explore managers, leading scorers and key players listed together in the season records since 1959.",
  ],
  xi: ["My greatest XI", "Pick eleven players from the season records and share your team."],
  atlas: [
    "The Liverpool atlas",
    "Travel between the cities in Match Revisited and open the original stories.",
  ],
  quiz: ["Daily games", "Five Liverpool challenges. New games at midnight in London."],
  lifetime: [
    "My Liverpool lifetime",
    "Find your first league match, your record and your birthday fixtures in completed league seasons.",
  ],
} as const;
export type Tool = keyof typeof tools;
export function explorePath(key: string) {
  return "/looking-back/explore/" + key;
}
export type Match = {
  date: string;
  club: string;
  alias: string;
  venue: string;
  score: string;
  competition: string;
  reportCompetition?: string;
  href: string;
};
export function fixtures(seasons: SeasonGames[]): Match[] {
  return seasons.flatMap((s) =>
    s.games.map(([date, club, venue, a, b, alias]) => ({
      date,
      club,
      venue,
      alias,
      score: a + "–" + b,
      competition: s.division,
      href: gamePath(s.id, date),
    })),
  );
}
export function questions(rows: Match[], day: string) {
  let seed = Number(day.replaceAll("-", ""));
  function pick(n: number) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }
  const pool = rows.slice();
  return Array.from({ length: 5 }, (_, i) => {
    const m = pool.splice(pick(pool.length), 1)[0];
    const field = i % 2 ? "score" : "club";
    const value = (r: Match) => (field === "club" ? r.alias || r.club : r.score);
    const seasonPath = m.href.slice(0, m.href.lastIndexOf("/") + 1);
    const alternatives = rows.filter(
      (r) => r.href.startsWith(seasonPath) && (field === "score" || r.club !== m.club),
    );
    const others = [...new Set(alternatives.map(value))].filter((v) => v !== value(m));
    const choices = Array.from({ length: 3 }, () => others.splice(pick(others.length), 1)[0]);
    choices.splice(pick(4), 0, value(m));
    const [gf, ga] = m.score.split("–").map(Number);
    const verb = gf === ga ? "drew" : gf > ga ? "won" : "lost";
    const where = m.venue === "H" ? "at home" : "away";
    return {
      date: dateName(m.date),
      fact: "Liverpool " + m.score + " " + (m.alias || m.club),
      title:
        i % 2
          ? "What was the score " + where + " against " + (m.alias || m.club) + "?"
          : "Liverpool " + verb + " " + m.score + " " + where + ". Who did they play?",
      choices,
      answer: value(m),
      href: m.href,
    };
  });
}
