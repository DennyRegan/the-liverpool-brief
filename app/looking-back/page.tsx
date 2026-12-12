import { Opening, Print, type Plate } from "@/app/components/Print";
import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { plural } from "@/app/components/HistoryHeader";
import { BIOGRAPHIES_PATH, getLookingBackHub, MATCH_REVISITED_PATH, SERIES_PATH } from "@/lib/content/history";
import { LOOKING_BACK_PATH, ON_THIS_DAY_PATH } from "@/lib/content/looking-back";
import { leagueSpan, SEASONS_PATH } from "@/lib/content/seasons";
import { socialMetadata } from "@/lib/social-metadata";
import "./history.css";

// Regenerated at most hourly, so counts and the week change without a deploy.
export const revalidate = 3600;

export const metadata = socialMetadata(
  "Looking Back | The Liverpool Brief",
  "Series, On This Day, Match Revisited, biographies and seasons from Liverpool's past.",
  LOOKING_BACK_PATH,
);

/**
 * "What is Looking Back": the same header and entry pattern as Match Revisited
 * (history.css), then the four sections as whole-entry links. Every count and the
 * week range come from the content files via getLookingBackHub.
 */
export default function LookingBackHub() {
  const { series, biographies, matchRevisited, seasons } = getLookingBackHub();
  const artwork: Record<string, Plate> = {
    [SERIES_PATH]: "manager", [ON_THIS_DAY_PATH]: "annuals", [MATCH_REVISITED_PATH]: "boots",
    [BIOGRAPHIES_PATH]: "shirts", [SEASONS_PATH]: "lights",
  };
  const entries = [
    { href: SERIES_PATH, title: "Series", meta: `${plural(series.count, "series", "series")} · ${plural(series.parts, "part")}`, isNew: series.newThisWeek, standfirst: "Longer stories told in parts, one chapter at a time." },
    { href: ON_THIS_DAY_PATH, title: "On This Day", meta: "Anniversaries", standfirst: "Dates from Liverpool’s past and the stories behind them." },
    // Match Revisited: listed once it has a live piece.
    ...(matchRevisited ? [{ href: MATCH_REVISITED_PATH, title: "Match Revisited", meta: plural(matchRevisited.count, "match", "matches"), standfirst: "Classic Liverpool matches, from the first whistle to the last." }] : []),
    { href: BIOGRAPHIES_PATH, title: "Biographies", meta: plural(biographies, "life", "lives"), standfirst: "The people who shaped the club, one life at a time." },
    ...(seasons ? [{ href: SEASONS_PATH, title: "Seasons", meta: `${plural(seasons.count, "season")} · ${leagueSpan(seasons.oldest, seasons.newest)}`, standfirst: "Every season since 1959–60: the league finish, trophies, top scorer and the story of the campaign." }] : []),
  ];
  return <>
    <SiteHeader active="looking-back" />
    <main id="main-content" className="site-width collection history-index lbh">
      <Opening plate="street"><header className="history-header">
        <p className="history-masthead"><span>Looking Back</span></p>
        <h1 className="history-headline">Looking Back</h1>
        <p className="history-standfirst">Liverpool&rsquo;s history, written up at length.</p>
      </header>
      <section className="lbh-about" aria-label="About Looking Back">
        <p>Looking Back is where The Liverpool Brief goes to the past. Liverpool&rsquo;s history is full of stories that get retold quickly and loosely. These pages take the time to do it properly: researched, checked against the record, and written to be read at length rather than skimmed.</p>
        <p>The aim is to stay close to what actually happened and who was there, and to say so plainly when the record is thin.</p>
        <Link className="font-semibold text-accent underline" href="/library">Search the library →</Link>
      </section></Opening>
      <nav className="explore-archive" aria-label="Interactive archive">
        <Link href="/looking-back/results"><small>01 / League record</small>The results book<span>Every completed league campaign since 1893 →</span></Link>
        <Link href="/looking-back/your-years"><small>02 / Personal archive</small>Your Liverpool years<span>Start with your first season →</span></Link>
        <Link href="/looking-back/timeline"><small>03 / From 1892</small>Club timeline<span>Follow an era or a theme →</span></Link>
      </nav>
      <nav aria-label="Looking Back sections">
        <ol className="history-list">
          {entries.map(entry => <li key={entry.href}>
            <Link href={entry.href} className="lbh-entry">
              <Print plate={artwork[entry.href]} small />
              <span className="lbh-entry-text">
                <span className="history-list-meta lbh-meta">
                  {entry.meta}
                  {entry.isNew && <span className="lbh-dot"><span className="visually-hidden">, new part this week</span></span>}
                </span>
                <h3>{entry.title}</h3>
                <span className="history-list-excerpt">{entry.standfirst}</span>
              </span>
              <span className="lbh-entry-arrow" aria-hidden="true">→</span>
            </Link>
          </li>)}
        </ol>
      </nav>
    </main>
  </>;
}
