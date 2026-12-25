import { MuseumInvitation } from "@/app/components/MuseumInvitation";
import { featuredMuseum } from "@/lib/exhibition/published";
import Link from "next/link";
import { Plate, Pages } from "../components/Edition";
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
} from "@/lib/content/looking-back";
import { dailyReading } from "@/lib/content/anniversary";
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
  "The History | The Liverpool Brief",
  "Read Liverpool’s story through the people, matches and seasons that shaped the club. Explore the records from 1892 onwards.",
  LOOKING_BACK_PATH,
);

export default function LookingBackHub() {
  const now = new Date(),
    day = getLondonToday(now);
  const museum = featuredMuseum();
  const books = hubBooks(now).slice(0, 3);
  const people = getLiveBiographies(now);
  const matchRevisited = getLiveMatchRevisited(now);
  const matches = ["1977-05-25", "2005-05-25", "2019-05-07"].flatMap((date) =>
    matchRevisited.filter((m) => m.eventDate === date),
  );
  const stories = dailyReading(now).filter(p => p.label !== "League record");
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
        <header className="history-lead">
          <div>
            <h1>
              The <em>History</em>
            </h1>
            <Link href="/looking-back/timeline" className="chronicle-lead">
              Explore the timeline from 1892 →
            </Link>
            <Pages
              label="Explore club history"
              items={[
                ...(museum ? [[museum.href, "The Museum"] as const] : []),
                [SEASONS_PATH, "Season by season"],
                ["/looking-back/explore/trophies", "Trophy Room"],
                ["/looking-back/time-machine/1988", "Liverpool Time Machine"],
                ["/looking-back/managers", "Managerial eras"],
                ["/looking-back/anfield", "Anfield history"],
              ]}
            />
          </div>
          <Plate name="kop" />
        </header>
        <nav className="subline" aria-label="History sections">
          <span>Explore History</span>
          <a href="#books">Series</a>
          <Link href="/looking-back/features">Historical Features</Link>
          <a href="#decades">By decade</a>
          <a href="#records">Club records</a>
          <a href="#matches">Match Revisited</a>
          <a href="#today">On This Day</a>
          <Link href={BIOGRAPHIES_PATH}>Biographies →</Link>
        </nav>
        <MuseumInvitation museum={museum} />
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
        <section id="records">
          <div className="hub-head">
            <h2>Club records</h2>
            <Link href="/looking-back/statistics">Statistics centre →</Link>
          </div>
          <nav aria-label="Club collections">
            <Link href="/looking-back/explore/trophies">Trophy room →</Link>
            <Link href="/looking-back/transfers">Transfers →</Link>
            <Link href="/looking-back/rivalries">Rivalries →</Link>
            <Link href="/looking-back/record-book">Record book →</Link>
          </nav>
        </section>
        <div className="hub-columns">
          <section id="matches">
            <div className="hub-head">
              <h2>Match Revisited</h2>
              <a href={MATCH_REVISITED_PATH}>All {matchRevisited.length} matches →</a>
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
                href={p.href}
                key={p.href}
              >
                {p.event.slice(0, 4)} · {p.title} →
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
        <div className="history-crossing" id="people">
          <Link href="/people">The People →</Link>
          <Link href={BIOGRAPHIES_PATH}>
            {people.length} biographies →
          </Link>
          <Link href="/matches">The Matches · Results &amp; Europe →</Link>
        </div>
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
