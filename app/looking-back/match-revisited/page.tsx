import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryHeader, plural, ScheduledNote } from "@/app/components/HistoryHeader";
import { getVisibleMatchRevisited, MATCH_REVISITED_PATH } from "@/lib/content/history";
import { formatDayDate } from "@/lib/content/go-live";
import { formatDayMonthYear } from "@/lib/content/history-article";
import { socialMetadata } from "@/lib/social-metadata";
import "../history.css";
import { CollectionBrowser } from "../CollectionBrowser";
import { opponentName } from "@/lib/content/opponents";
import { competitionFamily } from "@/lib/content/collection-discovery";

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
      <section className="collection-landmarks" aria-labelledby="landmarks">
        <h2 id="landmarks">Landmark matches</h2>
        <ul>{["1965-05-01","1977-05-25","2005-05-25","2019-05-07"].map(date=>pieces.find(piece=>piece.eventDate===date && !piece.scheduled)).filter(piece=>piece!==undefined).map(piece=><li key={piece.slug}><Link href={`${MATCH_REVISITED_PATH}/${piece.slug}`}><small>{formatDayMonthYear(piece.eventDate)} · {piece.opponent}</small><strong>{piece.title}&nbsp;→</strong></Link></li>)}</ul>
      </section>
      <CollectionBrowser kind="matches" entries={pieces.map(piece=>({
        id:piece.slug, decade:piece.decade, facet:[competitionFamily(piece.competition)], opponent:piece.opponents?.length === 1 ? opponentName(piece.opponents[0]) : piece.opponent,
        card:<>{piece.scheduled && <ScheduledNote date={formatDayDate(piece.liveFrom)} />}
          <Link href={`${MATCH_REVISITED_PATH}/${piece.slug}`}>
            <time dateTime={piece.eventDate}>{formatDayMonthYear(piece.eventDate)}</time>
            <div><p className="history-list-meta">{piece.competition}</p>
              <h3>{piece.title}</h3><p className="history-list-excerpt">{piece.excerpt}</p>
            </div>
            <div className="result">Liverpool<strong>{piece.scoreline}</strong>{piece.opponent}</div>
          </Link></>
      }))} />
    </main>
  </>;
}
