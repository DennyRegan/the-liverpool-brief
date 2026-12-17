import { notFound } from "next/navigation";
import Link from "next/link";
import { cupReport, cupMeetings, rivalry, rivals } from "@/lib/content/rivals";
import { CollectionPage, Figures } from "../../CollectionPage";
import { dateName, gamePath, rivalPath, type Fixture } from "@/lib/league";
import { socialMetadata } from "@/lib/social-metadata";
type Props = {
  params: Promise<{ club: string }>;
  searchParams: Promise<{ venue?: string; cup?: string }>;
};
export async function generateMetadata({ params }: Props) {
  const { club } = await params;
  const name = rivals.get(club);
  if (!name) notFound();
  return socialMetadata(
    "Liverpool v " + name + " | The Liverpool Brief",
    "Results and published stories from Liverpool’s meetings with " +
      name +
      ".",
    "/looking-back/rivalries/" + club,
  );
}
function Game({ f }: { f: Fixture }) {
  const g = f.game;
  return (
    <a href={gamePath(f.season, g[0])}>
      {dateName(g[0])} · {g[3]}–{g[4]} ({g[2]}) →
    </a>
  );
}
export default async function Rival({ params, searchParams }: Props) {
  const { club } = await params,
    { venue: v, cup } = await searchParams,
    venue = v === "H" || v === "A" ? v : "";
  const {
    name,
    all,
    games,
    total: t,
    record,
    reading,
    matches,
  } = rivalry(club, venue) ?? notFound();
  const { choices, competition, fixtures } = cupMeetings(club, cup);
  const meetings = fixtures.map(row => ({ row, report: cupReport(row, matches) }));
  const otherMatches = matches.filter(m => !meetings.some(item => item.report === m));
  return (
    <CollectionPage
      title={"Liverpool v " + name}
      league={!!all.length}
      sub={
        all.length
          ? "League statistics cover completed campaigns. League scores show Liverpool first."
          : "Selected cup meetings and match reports."
      }
    >
      <nav aria-label="Opponent and venue">
        <Link href="/looking-back/rivalries">All opponents →</Link>
        <a href="#cups">Cup meetings ↓</a>
        {all.length > 0 &&
          [
            ["", "All grounds"],
            ["H", "Home"],
            ["A", "Away"],
          ].map(([id, label]) => (
            <a
              key={id}
              aria-current={venue === id}
              href={
                "?venue=" +
                id +
                (competition ? "&cup=" + encodeURIComponent(competition) : "")
              }
            >
              {label}
            </a>
          ))}
      </nav>
      {games.length > 0 && (
        <>
          <Figures
            data={{
              Played: t.played,
              Won: t.wins,
              Drawn: t.draws,
              Lost: t.losses,
              For: t.scored,
              Against: t.against,
            }}
          />
          <div className="reg-grid">
            <article>
              <h2>Biggest wins</h2>
              <nav aria-label="Biggest wins">
                {record.wins.map((f) => (
                  <Game key={f.game[0]} f={f} />
                ))}
              </nav>
            </article>
            <article>
              <h2>Longest unbeaten run</h2>
              {record.streaks[0].spans.map((span) => (
                <p key={span[0].game[0]}>
                  {span.length} games · {dateName(span[0].game[0])} to{" "}
                  {dateName(span.at(-1)!.game[0])}
                </p>
              ))}
            </article>
          </div>
          <h2>Last ten in the league</h2>
          <nav aria-label="Last ten in the league">
            {games
              .slice(-10)
              .reverse()
              .map((f) => (
                <Game key={f.game[0]} f={f} />
              ))}
          </nav>
          <a href={rivalPath(name)}>Every league meeting →</a>
        </>
      )}
      <h2 id="cups">Cup meetings</h2>
      <p>
        Selected fixtures at all grounds, in the order listed by the source.
        Scores include extra time where played. Shoot-outs show Liverpool first.
      </p>
      <form action="#cups" className="reg-controls" key={competition}>
        <input type="hidden" name="venue" value={venue} />
        <label>
          Competition
          <select name="cup" defaultValue={competition}>
            <option value="">All cups</option>
            {choices.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <button>Show fixtures →</button>
      </form>
      <p>
        {fixtures.length} {fixtures.length === 1 ? "meeting" : "meetings"}
      </p>
      {meetings.map(({ row: f, report }) => (
        <section className="reg-season" key={f.date}>
          <div>
            <small>{f.competition}</small>
            <time dateTime={f.date}>{dateName(f.date)}</time>
          </div>
          <div>
            <h3>
              {f.first} {f.score.replace("-", "–")} {f.second}
            </h3>
            <p>
              {f.stage}
              {f.extraTime ? " · After extra time" : ""}
              {f.shootoutLiverpoolFirst
                ? " · Penalties " + f.shootoutLiverpoolFirst.replace("-", "–")
                : ""}
            </p>
            {report && (
              <p><Link href={"/looking-back/match-revisited/" + report.slug}>
                Match Revisited · {report.headline ?? report.title} →
              </Link></p>
            )}
            <a href={f.source}>Match source ↗</a>
          </div>
        </section>
      ))}
      {otherMatches.length > 0 && (
        <>
          <h2>Match Revisited</h2>
          {otherMatches.map((m) => (
            <div className="reg-season" key={m.slug}>
              <small>
                {dateName(m.eventDate)} · {m.competition}
              </small>
              <a href={"/looking-back/match-revisited/" + m.slug}>
                {m.headline} →
              </a>
            </div>
          ))}
        </>
      )}
      <nav aria-label="Related reading">
        {reading.map((w) => (
          <a href={w.href} key={w.href}>
            {w.title} →
          </a>
        ))}
        <a href={"/library/research?q=" + encodeURIComponent(name)}>
          Search the writing for {name} →
        </a>
      </nav>
    </CollectionPage>
  );
}
