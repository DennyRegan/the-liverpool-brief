import Link from "next/link";
import { tools, explorePath } from "@/lib/explore";
import { SiteHeader } from "@/app/components/SiteHeader";
import { BookLink } from "@/app/components/SeriesReader";
import { LeagueCredit } from "@/app/components/LeagueCredit";
import {
  BIOGRAPHIES_PATH,
  getLiveBiographies,
  getLiveMatchRevisited,
  MATCH_REVISITED_PATH,
  SERIES_PATH,
} from "@/lib/content/history";
import {
  LOOKING_BACK_PATH,
  ON_THIS_DAY_PATH,
  getLiveLookingBack,
} from "@/lib/content/looking-back";
import { getLondonToday } from "@/lib/content/homepage";
import { getResultArchive } from "@/lib/content/league";
import { dateName, gamePath } from "@/lib/league";
import { SEASONS_PATH } from "@/lib/content/seasons";
import { hubBooks, hubDecades } from "@/lib/content/hub";
import { socialMetadata } from "@/lib/social-metadata";
import { Decades } from "./Decades";
import "./hub.css";

export const revalidate = 3600;
export const metadata = socialMetadata(
  "Looking Back | The Liverpool Brief",
  "Read Liverpool’s story through the people, matches and seasons that shaped the club. Explore the records from 1892 onwards.",
  LOOKING_BACK_PATH,
);

export default function LookingBackHub() {
  const now = new Date(),
    day = getLondonToday(now);
  const books = hubBooks(now);
  const people = getLiveBiographies(now);
  const matchRevisited = getLiveMatchRevisited(now);
  const matches = ["1977-05-25", "2005-05-25", "2019-05-07"].flatMap((date) =>
    matchRevisited.filter((m) => m.eventDate === date),
  );
  const stories = getLiveLookingBack(now).filter(
    (p) => p.eventDate.slice(5) === day.slice(5),
  );
  const games = getResultArchive(now)
    .seasons.flatMap((s) =>
      s.games
        .filter((g) => g[0].slice(5) === day.slice(5))
        .map((g) => ({ id: s.id, g })),
    )
    .reverse();
  return (
    <>
      <SiteHeader active="looking-back" />
      <main id="main-content" className="site-width hub">
        <header className="hub-title">
          <h1>
            Looking <em>Back</em>
          </h1>
          <form action="/library" role="search">
            <input
              aria-label="Search the library"
              name="q"
              placeholder="Search by name, year or subject"
            />
            <button>Search →</button>
          </form>
        </header>
        <nav className="hub-nav" aria-label="Looking Back sections">
          <a href="#books">Series</a>
          <a href="#decades">By decade</a>
          <a href="#matches">Matches</a>
          <a href="#today">On This Day</a>
          <a href="#people">Biographies</a>
          <Link href="/players">Players</Link>
          <Link href="/looking-back/managers">Managers</Link>
          <a href={SEASONS_PATH}>Seasons</a>
          <a href="#records">Records &amp; games</a>
        </nav>
        <section id="books">
          <div className="hub-head">
            <h2>Featured series</h2>
            <a href={SERIES_PATH}>All series →</a>
          </div>
          <div className="hub-books">
            {books.map(({ guide, opening, modern }) => (
              <article key={guide.href}>
                <a href={guide.href} className="hub-cover" data-modern={modern}>
                  <small>
                    {guide.chapters.length === guide.total
                      ? "Complete series"
                      : "In progress"}{" "}
                    · {guide.chapters.length}{" "}
                    {guide.chapters.length === 1 ? "part" : "parts"}
                  </small>
                  <h3>{guide.title}</h3>
                </a>
                <p>{opening}</p>
                <div>
                  <BookLink guide={guide} />
                  <a href={guide.href}>All parts →</a>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section id="decades">
          <div className="hub-head">
            <h2>By decade</h2>
            <Link href="/looking-back/timeline">Club timeline →</Link>
          </div>
          <Decades items={hubDecades(now)} />
        </section>
        <div className="hub-columns">
          <section id="matches">
            <div className="hub-head">
              <h2>Match Revisited</h2>
              <a href={MATCH_REVISITED_PATH}>All {matchRevisited.length} →</a>
            </div>
            {matches.map((m) => (
              <a
                key={m.slug}
                href={MATCH_REVISITED_PATH + "/" + m.slug}
                className="hub-match"
              >
                <div>
                  <small>
                    {dateName(m.eventDate)} · {m.competition}
                  </small>
                  <h3>{m.headline}</h3>
                  <p>Liverpool v {m.opponent}</p>
                </div>
                <b>
                  {m.scoreline.split(" (")[0]}
                  {m.scoreline.includes(" (") && (
                    <span>{m.scoreline.slice(m.scoreline.indexOf("("))}</span>
                  )}
                </b>
              </a>
            ))}
          </section>
          <section id="today" aria-label="On This Day">
            <div className="hub-head">
              <h2>On This Day</h2>
              <a href={ON_THIS_DAY_PATH}>View all →</a>
            </div>
            <strong>{dateName(day).slice(0, -5)}</strong>
            {stories.map((p) => (
              <a
                className="hub-today"
                href={LOOKING_BACK_PATH + "/" + p.slug}
                key={p.slug}
              >
                {p.title} →
              </a>
            ))}
            {games.length > 0 ? (
              <>
                <p>League results · Liverpool first</p>
                {games.slice(0, 3).map(({ g, id }) => (
                  <a className="hub-day" key={g[0]} href={gamePath(id, g[0])}>
                    <span>{g[0].slice(0, 4)}</span>
                    <b>
                      {g[3]}–{g[4]}
                    </b>{" "}
                    {g[5] || g[1]} ({g[2]})
                  </a>
                ))}
                <LeagueCredit />
              </>
            ) : (
              <a className="hub-today" href={ON_THIS_DAY_PATH}>
                Read the anniversary collection →
              </a>
            )}
          </section>
        </div>
        <section id="people">
          <div className="hub-head">
            <h2>Biographies</h2>
            <a href={BIOGRAPHIES_PATH}>All {people.length} →</a>
          </div>
          <div className="hub-people">
            {[
              "elisha-scott",
              "billy-liddell",
              "bill-shankly",
              "kenny-dalglish",
              "robbie-fowler",
              "mohamed-salah",
            ]
              .flatMap((slug) => people.filter((b) => b.slug === slug))
              .map((b) => (
                <a key={b.slug} href={BIOGRAPHIES_PATH + "/" + b.slug}>
                  <small>
                    {b.historicalPeriod} · {b.role}
                  </small>
                  <h3>{b.title}</h3>
                </a>
              ))}
          </div>
        </section>
        <section id="records">
          <div className="hub-head">
            <h2>Records &amp; games</h2>
            <a href="/library">The Library →</a>
          </div>
          <nav aria-label="Supporter tools">
            {[
              ["/my-liverpool", "My Liverpool"],
              ["/library/research", "Search the writing"],
              ["/looking-back/anfield", "Anfield"],
              ["/looking-back/transfers", "Transfer museum"],
              ["/looking-back/rivalries", "Great rivalries"],
              ["/looking-back/europe", "Liverpool in Europe"],
              ["/looking-back/record-book", "The record book"],
              ["/looking-back/results", "The results book"],
              ["/looking-back/statistics", "Statistics centre"],
              ["/looking-back/time-machine/1988", "Liverpool Time Machine"],
              ["/looking-back/your-years", "Your Liverpool years"],
              ...Object.entries(tools).map(([k, [label]]) => [
                explorePath(k),
                label,
              ]),
            ].map(([href, title]) => (
              <a key={href} href={href}>
                {title} →
              </a>
            ))}
          </nav>
        </section>
        <footer>
          <a href="mailto:theliverpoolbrief@gmail.com?subject=Liverpool%20memory">
            Send Denny a Liverpool memory ↗
          </a>
          <a href="mailto:theliverpoolbrief@gmail.com?subject=Historical%20correction">
            Suggest a correction with a source ↗
          </a>
        </footer>
      </main>
    </>
  );
}
