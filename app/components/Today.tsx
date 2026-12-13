import Link from "next/link";
import { getLondonToday } from "@/lib/content/homepage";
import { getResultArchive } from "@/lib/content/league";
import { dateName, gamePath } from "@/lib/league";
import { LeagueCredit } from "./LeagueCredit";
export function Today() {
  const day = getLondonToday(),
    { seasons } = getResultArchive();
  const list = seasons
    .flatMap((s) =>
      s.games
        .filter((g) => g[0].slice(5) === day.slice(5))
        .map((g) => ({ id: s.id, g })),
    )
    .reverse();
  return (
    <section className="daily-record">
      <h2>{dateName(day).slice(0, -5)} · League record</h2>
      {list.length ? (
        <>
          <p>Scores show Liverpool first.</p>
          {list.slice(0, 3).map(({ id, g }) => (
            <Link key={id} href={gamePath(id, g[0])}>
              {g[0].slice(0, 4)} · {g[3]}–{g[4]} {g[5] || g[1]} ({g[2]}) →
            </Link>
          ))}
          {list.length > 3 && (
            <details>
              <summary>All other games ({list.length - 3})</summary>
              {list.slice(3).map(({ id, g }) => (
                <Link key={id} href={gamePath(id, g[0])}>
                  {g[0].slice(0, 4)} · {g[3]}–{g[4]} {g[5] || g[1]} ({g[2]}) →
                </Link>
              ))}
            </details>
          )}
          <LeagueCredit />
        </>
      ) : (
        <p>No completed league fixtures on this date in the results book.</p>
      )}
      <Link href="/looking-back/explore/quiz">
        Play today’s games →
      </Link>
    </section>
  );
}
