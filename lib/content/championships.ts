import { biographyNames, BIOGRAPHIES_PATH, getLiveSeriesParts, SERIES_PATH } from "./history.ts";
import type { getResultArchive } from "./league.ts";
import type { Game, SeasonGames } from "../league.ts";

// Only the decision date, relevant results elsewhere and editorial connections
// need recording here. Liverpool scores and final fixtures come from the league archive.
type Decision = { date: string; elsewhere?: string[]; chapter?: string; bio?: string };
const decisions: Record<string, Decision> = {
  "1900-01": { date: "1901-04-29" },
  "1905-06": { date: "1906-04-16", elsewhere: ["Sunderland 2–0 Preston North End"], bio: "tom-watson" },
  "1921-22": { date: "1922-04-17", elsewhere: ["Oldham Athletic 1–0 Tottenham Hotspur"], bio: "ephraim-longworth" },
  "1922-23": { date: "1923-04-21", elsewhere: ["Burnley 2–0 Sunderland"] },
  "1946-47": { date: "1947-06-14", elsewhere: ["Sheffield United 2–1 Stoke City"], chapter: "george-kays-liverpool-the-1946-47-championship/keep-off-the-grass" },
  "1963-64": { date: "1964-04-18" },
  "1965-66": { date: "1966-04-30", chapter: "the-shankly-revolution/fourteen-men" },
  "1972-73": { date: "1973-04-28" },
  "1975-76": { date: "1976-05-04" },
  "1976-77": { date: "1977-05-14", chapter: "the-paisley-era/the-road-to-rome" },
  "1978-79": { date: "1979-05-08" },
  "1979-80": { date: "1980-05-03", elsewhere: ["Leeds United 2–0 Manchester United"], chapter: "the-paisley-era/sustaining-greatness" },
  "1981-82": { date: "1982-05-15", elsewhere: ["Ipswich Town 1–3 Nottingham Forest"] },
  "1982-83": { date: "1983-04-30", elsewhere: ["Norwich City 1–1 Manchester United"], chapter: "the-paisley-era/the-last-dance" },
  "1983-84": { date: "1984-05-12", elsewhere: ["Tottenham Hotspur 1–1 Manchester United", "Birmingham City 0–0 Southampton"], chapter: "joe-fagans-liverpool-1983-84/half-a-loaf" },
  "1985-86": { date: "1986-05-03", bio: "kenny-dalglish" },
  "1987-88": { date: "1988-04-23", bio: "peter-beardsley" },
  "1989-90": { date: "1990-04-28", elsewhere: ["Aston Villa 3–3 Norwich City"] },
  "2019-20": { date: "2020-06-25", elsewhere: ["Chelsea 2–1 Manchester City"], chapter: "klopps-liverpool/thirty-years-of-waiting" },
  "2024-25": { date: "2025-04-27" },
};

function score([, opponent, venue, goals, conceded, historical]: Game) {
  const club = historical || opponent;
  return venue === "H"
    ? `Liverpool ${goals}–${conceded} ${club}`
    : `${club} ${conceded}–${goals} Liverpool`;
}

export function championshipIndex(
  { seasons, reports }: ReturnType<typeof getResultArchive>,
  now = new Date(),
) {
  const names = biographyNames(now);
  const chapters = getLiveSeriesParts(now);
  return new Map(seasons.filter((s: SeasonGames) =>
    s.position === 1 && ["First Division", "Premier League"].includes(s.division) && decisions[s.id],
  ).map(({ id, games }) => {
    const { date, elsewhere, chapter, bio } = decisions[id];
    const game = games.find(g => g[0] === date);
    const last = games[games.length - 1];
    const remaining = games.filter(g => g[0] > date).length;
    const part = chapter && chapters.find(p => p.seriesSlug + "/" + p.slug === chapter);
    const name = bio && names.get(bio);
    return [id, {
      date, elsewhere, remaining,
      result: game && score(game),
      last: last[0] === date ? undefined : { date: last[0], result: score(last) },
      report: game && reports[date],
      lastReport: last[0] === date ? undefined : reports[last[0]],
      reading: part ? { title: "Series · " + part.title, href: SERIES_PATH + "/" + chapter }
        : name ? { title: "Biography · " + name, href: BIOGRAPHIES_PATH + "/" + bio } : undefined,
    }] as const;
  }));
}
