import Link from "next/link";
import {
  centres,
  centreFor,
  centrePath,
  currentCentre,
  homeFixtures,
  type Centre,
  details,
  pairing,
} from "@/lib/content/fixtures";

import type { Article } from "@/lib/content/types";

export function MatchCentreInvitation({ report }: { report?: Article }) {
  const fixture = currentCentre(centres);
  if (!fixture) return null;
  const previous = report && centreFor(report);
  return (
    <section className="centre-invite" aria-label="Match Centre">
      <div>
        <h2>Match Centre</h2>
        <p>{details(fixture)}</p>
      </div>
      <Link href={centrePath(fixture)}>{pairing(fixture)} →</Link>
      {report && previous && previous.id !== fixture.id && (
        <p className="centre-report">
          <Link className="ink-link" href={"/articles/" + report.slug}>
            Latest report · {pairing(previous)} →
          </Link>
        </p>
      )}
    </section>
  );
}

export function FixtureList() {
  return (
    <details className="centre-list">
      <summary>All fixtures · Match Centre</summary>
      <ul>
        {[...centres]
          .sort((a, b) => (b.date ?? b.weekCommencing ?? "").localeCompare(a.date ?? a.weekCommencing ?? ""))
          .map((f) => (
            <li key={f.id}>
              <Link href={centrePath(f)}>
                {pairing(f)} <span>{details(f)}</span>
              </Link>
            </li>
          ))}
      </ul>
    </details>
  );
}

function FixtureRow({ game, now }: { game: Centre; now: Date }) {
  const [home, away] = game.venue === "Away"
    ? [game.opponent, "Liverpool"] : ["Liverpool", game.opponent];
  const date = game.date && new Intl.DateTimeFormat("en-GB", {
    weekday: "short", day: "numeric", month: "short", timeZone: "Europe/London",
  }).format(new Date(game.date)).replace(",", "");
  const started = game.kickoff && Date.parse(game.kickoff) <= now.getTime();
  const label = game.completed ? game.finalScore ? "Latest result" : "Last match"
    : started || !game.kickoff ? "Matchday" : "Next kick-off";
  return (
    <Link className="fixture-line" href={centrePath(game)}>
      <span className="line-top">
        <b>{label}</b>
        <span>{date && !game.provisional && (game.completed || game.kickoff)
          ? [date, game.ground].filter(Boolean).join(" · ") : details(game)}</span>
      </span>
      <span className="line-bottom">
        <span>{home} {game.finalScore ? <strong>{game.finalScore}</strong> : <i>v</i>} {away}</span>
        <span className="kickoff-group">
          {!game.completed && game.kickoff && !game.provisional &&
            <time dateTime={game.kickoff}>{new Intl.DateTimeFormat("en-GB", {
              hour:"2-digit", minute:"2-digit", timeZone:"Europe/London", timeZoneName:"short",
            }).format(new Date(game.kickoff))}</time>}
          <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  );
}

export function HomeMatchCentre({ now, rows, report }: {
  now: Date; rows: number; report?: Article;
}) {
  const { upcoming, result } = homeFixtures(centres, now);
  const previous = report && centreFor(report);
  return (
    <section aria-label="Match Centre" className="home-ticker"
      style={rows ? {gridRow: `1 / span ${rows}`} : {gridColumn: "1 / -1", borderLeft: 0, paddingLeft: 0}}>
      <Link href="/matches" className="centre-title"><h2>Match Centre <span aria-hidden="true">→</span></h2></Link>
      {upcoming && <FixtureRow game={upcoming} now={now} />}
      {result && <FixtureRow game={result} now={now} />}
      {report && previous && previous.id !== result?.id &&
        <Link className="recent-report" href={"/articles/" + report.slug}>
          Latest report · {pairing(previous)} →
        </Link>}
    </section>
  );
}
