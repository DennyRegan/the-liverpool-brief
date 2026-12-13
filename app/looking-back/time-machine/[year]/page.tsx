import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { SiteHeader } from "@/app/components/SiteHeader";
import { LeagueCredit } from "@/app/components/LeagueCredit";
import { timeMachine, timeMachineIndex, type Almanac } from "@/lib/content/time-machine";
import { machinePath } from "@/lib/machine-path";
import { dateName, gamePath, seasonName } from "@/lib/league";
import { socialMetadata } from "@/lib/social-metadata";
import { Calendar } from "../Calendar";
import { Controls } from "../Controls";
import "../machine.css";

export const revalidate = 3600;
export const dynamicParams = false;
export function generateStaticParams() {
  return timeMachineIndex().years.map((y) => ({ year: String(y) }));
}
type Props = { params: Promise<{ year: string }> };
const getYear = cache((id: string) => {
  const data = /^\d{4}$/.test(id) && timeMachine(Number(id));
  if (!data) notFound();
  return data;
});
export async function generateMetadata({ params }: Props) {
  const { year, record, lead } = getYear((await params).year);
  return socialMetadata(
    "Liverpool in " + year + " | The Liverpool Time Machine",
    lead?.text ??
      "Explore Liverpool’s " +
        record.played +
        " recorded league fixtures in " +
        year +
        " and follow both seasons.",
    machinePath(year),
  );
}
function Names({ items }: { items: Almanac["campaigns"][number]["players"] }) {
  return items.map((p, i) => (
    <span key={p.name}>
      {i > 0 ? " · " : ""}
      {p.href ? <Link href={p.href}>{p.name}</Link> : p.name}
    </span>
  ));
}
function Season({ campaign: c }: { campaign: Almanac["campaigns"][number] }) {
  const first = c.seasonGames[0],
    last = c.seasonGames.at(-1);
  return (
    <article>
      <p className="tm-label">
        {first && last ? dateName(first[0]) + " — " + dateName(last[0]) : c.division}
      </p>
      <h3>{seasonName(c.season)}</h3>
      <p className="tm-standing">
        {c.division} · {c.finish}
      </p>
      {c.recap && (
        <details>
          <summary>{c.recap.title}</summary>
          <p>{c.recap.text}</p>
        </details>
      )}
      <dl>
        {c.managers.length > 0 && (
          <>
            <dt>{c.managers.length === 1 ? "Manager" : "Managers"}</dt>
            <dd>
              <Names items={c.managers} />
              {c.managerNote && <small>{c.managerNote}</small>}
            </dd>
          </>
        )}
        {c.scorer && (
          <>
            <dt>Top scorers · all competitions</dt>
            <dd>{c.scorer}</dd>
          </>
        )}
        {!!c.honours?.length && (
          <>
            <dt>Honours</dt>
            <dd>{c.honours.join(" · ")}</dd>
          </>
        )}
        {!!c.players.length && (
          <>
            <dt>Key players</dt>
            <dd>
              <Names items={c.players} />
            </dd>
          </>
        )}
      </dl>
      <div className="tm-links">
        {c.href && <Link href={c.href}>{c.recap ? "Season record" : "League results"} →</Link>}
        <a href={c.source}>Sources ↗</a>
      </div>
    </article>
  );
}
export default async function Machine({ params }: Props) {
  const { year, years, record, games, campaigns, lead, chapters, partial } = getYear((await params).year);
  const i = years.indexOf(year);
  const top = games.reduce(
    (best, row) => (!best || row.game[3] - row.game[4] > best.game[3] - best.game[4] ? row : best),
    games[0],
  );
  const extra = chapters.filter((m) => m !== lead);
  const seen = new Set(extra.flatMap((m) => m.reading.map((r) => r.href)));
  const featuredLink = lead?.reading.find((r) => !r.href.includes("/biographies/"));
  if (featuredLink) seen.add(featuredLink.href);
  const related = [...(lead?.reading ?? []), ...campaigns.flatMap((c) => c.recap?.reading ?? [])].filter(
    (r) => {
      if (seen.has(r.href)) return false;
      seen.add(r.href);
      return true;
    },
  );
  return (
    <>
      <SiteHeader active="looking-back" />
      <main id="main-content" className="site-width tm">
        <div className="tm-top">
          <Link href="/looking-back">← Looking Back</Link>
          <span>Time machine</span>
          <Link href="/looking-back/timeline">Timeline →</Link>
        </div>
        <Controls year={year} key={year} years={years} />
        <header className="tm-cover">
            <h1>
              <span>Liverpool in</span> {year}
            </h1>
            <div className="tm-standfirst">
              {lead ? (
                <>
                  <p className="tm-label">
                    {lead.date} · {lead.topic}
                  </p>
                  <h2>{lead.title}</h2>
                  {lead.match && <strong>{lead.match}</strong>}
                  <p className="tm-text">{lead.text}</p>
                  <div className="tm-links">
                    {lead.reading
                      .filter((r) => !r.href.includes("/biographies/"))
                      .slice(0, 1)
                      .map((r) => (
                        <Link key={r.href} href={r.href}>
                          {r.href.endsWith("/map")
                            ? "Season map"
                            : r.label === lead.title
                              ? "Read the story"
                              : r.label}{" "}
                          →
                        </Link>
                      ))}
                    <Link href={"/looking-back/timeline#" + lead.id}>Timeline &amp; sources ↗</Link>
                  </div>
                </>
              ) : (
                top && (
                  <>
                    <p className="tm-label">
                      {dateName(top.game[0])} · {top.game[2] === "H" ? "Home" : "Away"}
                    </p>
                    <h2>
                      Liverpool {top.game[3]}–{top.game[4]} {top.game[5] || top.game[1]}
                    </h2>
                    <div className="tm-links">
                      <Link href={gamePath(top.season, top.game[0])}>See the match in context →</Link>
                    </div>
                  </>
                )
              )}
            </div>
        </header>
        {games.length > 0 && (
          <section className="tm-rail" aria-label="Calendar year league totals">
            <div>
              <h2>{year} in the league</h2>
              <a href="#games">{partial ? "Partial record · " : ""}View fixtures ↓</a>
            </div>
            <dl>
              {[
                [record.played, "Played"],
                [record.wins, "Won"],
                [record.draws, "Drawn"],
                [record.losses, "Lost"],
                [record.scored, "Goals for"],
                [record.against, "Against"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt>{l}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
        {extra.length > 0 && (
          <section className="tm-section">
            <h2>Also in {year}</h2>
            {extra.map((m) => (
              <article className="tm-moment" key={m.id}>
                <span className="tm-label">{m.date}</span>
                <div>
                  <h3>{m.title}</h3>
                  <p className="tm-text">{m.text}</p>
                  <div className="tm-links">
                    {m.reading.map((r) => (
                      <Link key={r.href} href={r.href}>
                        {r.label} →
                      </Link>
                    ))}
                    <Link href={"/looking-back/timeline#" + m.id}>Timeline &amp; sources ↗</Link>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
        <section className="tm-section">
          <h2>{campaigns.length === 2 ? "Two seasons, one year" : "The season record"}</h2>
          <p>
            Final positions, honours and individual records cover each full season.{" "}
            {campaigns.some((c) => !c.recap) && "Earlier seasons have limited player and manager records."}
          </p>
          <div className="tm-seasons">
            {campaigns.map((c) => (
              <Season key={c.season} campaign={c} />
            ))}
          </div>
        </section>
        {games.length > 0 && (
          <section className="tm-section" id="games">
            <h2>League fixtures</h2>
            <p>Home side first. Choose a month or open a score for the full season.</p>
            <p className="tm-key">
              <b data-result="W">W</b> Win <b data-result="D">D</b> Draw <b data-result="L">L</b> Loss
            </p>
            <Calendar key={year} year={year} games={games} />
          </section>
        )}
        {!!related.length && (
          <section className="tm-section">
            <h2>From these seasons</h2>
            <div className="tm-stories">
              {related.map((r) => (
                <Link key={r.href} href={r.href}>
                  {r.label} →
                </Link>
              ))}
            </div>
          </section>
        )}
        <footer>
          <p>
            Men’s league totals count recorded fixtures played in {year} from completed Football League and
            Premier League campaigns. The book starts in 1893 and excludes abandoned and wartime
            competitions. Years without records are skipped.
          </p>
          {!!games.length && <LeagueCredit />}
        </footer>
        <nav className="tm-end" aria-label="More years">
          {i > 0 ? <Link href={machinePath(years[i - 1])}>← {years[i - 1]}</Link> : <span />}
          <a href="#main-content">Choose year ↑</a>
          {i < years.length - 1 ? <Link href={machinePath(years[i + 1])}>{years[i + 1]} →</Link> : <span />}
        </nav>
      </main>
    </>
  );
}
