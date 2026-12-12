import Link from "next/link";
import { leagueGames } from "@/lib/content/league";
import { gamePath, summary, points, outcome, dateName } from "@/lib/league";
import { LeagueCredit } from "./LeagueCredit";
export function LeagueRun({ id }: { id: string }) {
  const games = leagueGames(id);
  if (!games.length) return null;
  const s = summary(games);
  return (
    <section aria-labelledby="league-run">
      <h2 className="season-heading" id="league-run">
        League form
      </h2>
      <div className="league-run">
        <dl>
          {Object.entries({
            Played: s.played,
            Won: s.wins,
            Drawn: s.draws,
            Lost: s.losses,
            For: s.scored,
            Against: s.against,
            Points: points(id, games).at(-1),
          }).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div>
          {games.map((g) => {
            const caption =
              dateName(g[0]) + " · " + (g[5] || g[1]) + " (" + g[2] + ") · Liverpool " + g[3] + "–" + g[4];
            return (
              <Link
                key={g[0]}
                prefetch={false}
                aria-label={caption}
                title={caption}
                href={gamePath(id, g[0])}
                data-form={outcome(g)}
              >
                {outcome(g)}
              </Link>
            );
          })}
        </div>
        <Link href={gamePath(id)}>All league fixtures →</Link>
        <LeagueCredit />
      </div>
    </section>
  );
}
