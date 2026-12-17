import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryHeader, plural, ScheduledNote } from "@/app/components/HistoryHeader";
import { getVisibleMatchRevisited, MATCH_REVISITED_PATH } from "@/lib/content/history";
import { formatDayDate } from "@/lib/content/go-live";
import { formatDayMonthYear } from "@/lib/content/history-article";
import { socialMetadata } from "@/lib/social-metadata";
import "../history.css";

// Regenerated at most hourly, so a Monday piece appears without a new deploy.
export const revalidate = 3600;

export const metadata = socialMetadata("Match Revisited | Looking Back | The Liverpool Brief", "Classic Liverpool matches, from the first whistle to the last.", MATCH_REVISITED_PATH);

export default function MatchRevisitedPage() {
  const pieces = getVisibleMatchRevisited().sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  return <>
    <SiteHeader active="looking-back" />
    <main id="main-content" className="site-width collection history-index">
      <HistoryHeader plate="striker" title="Match Revisited" standfirst="Classic Liverpool matches, from the first whistle to the last." count={plural(pieces.filter(p => !p.scheduled).length, "match", "matches")} />
      <Link className="collection-search" href="/library?section=Matches">Search Match Revisited →</Link>
      <nav className="era-links" aria-label="Jump to decade">
        {Array.from(new Set(pieces.map(p => p.decade))).map(decade =>
          <a key={decade} href={"#games-" + decade}>{decade}</a>)}
      </nav>
      {pieces.length ? <ol className="match-register">
        {pieces.map((piece, i) => <li key={piece.slug} id={pieces[i-1]?.decade !== piece.decade ? "games-" + piece.decade : undefined}>
          {piece.scheduled && <ScheduledNote date={formatDayDate(piece.liveFrom)} />}
          <Link href={`${MATCH_REVISITED_PATH}/${piece.slug}`}>
            <time dateTime={piece.eventDate}>{formatDayMonthYear(piece.eventDate)}</time>
            <div><p className="history-list-meta">{piece.competition}</p>
              <h2>{piece.title}</h2><p className="history-list-excerpt">{piece.excerpt}</p>
            </div>
            <div className="result">Liverpool<strong>{piece.scoreline}</strong>{piece.opponent}</div>
          </Link>
        </li>)}
      </ol> : <p className="empty-state">The first Match Revisited will appear here when published.</p>}
    </main>
  </>;
}
