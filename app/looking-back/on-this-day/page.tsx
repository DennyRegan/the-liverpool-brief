import { dailyReading } from "@/lib/content/anniversary";
import { OnThisDayFeature } from "@/app/components/OnThisDayFeature";
import { Today } from "@/app/components/Today";
import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryHeader } from "@/app/components/HistoryHeader";
import { formatDayDate, getVisibleLookingBack, LOOKING_BACK_PATH, ON_THIS_DAY_PATH, ON_THIS_DAY_PREVIOUS_PATH, splitOnThisDay } from "@/lib/content/looking-back";
import { socialMetadata } from "@/lib/social-metadata";
import "../history.css";

// Regenerated at most hourly, so a new week appears on its Monday without a deploy.
export const revalidate = 3600;

export const metadata = socialMetadata(
  "On This Day | Looking Back | The Liverpool Brief",
  "Anniversaries and stories from Liverpool’s history.",
  ON_THIS_DAY_PATH,
);

type Piece = ReturnType<typeof getVisibleLookingBack>[number];

function PieceList({ pieces }: { pieces: Piece[] }) {
  return <ol className="history-list">
    {pieces.map(piece => <li key={piece.slug}>
      {piece.scheduled && <p className="history-scheduled" role="note">Scheduled for {formatDayDate(piece.liveFrom)}</p>}
      <p className="history-list-meta">{piece.dateline}</p>
      <h3><Link href={`${LOOKING_BACK_PATH}/${piece.slug}`}>{piece.title}</Link></h3>
      <p className="history-list-excerpt">{piece.excerpt}</p>
    </li>)}
  </ol>;
}

/** This Monday–Sunday week only (Europe/London), in date order. Earlier weeks are on Previous weeks. */
export default function OnThisDayPage() {
  const now = new Date();
  const readings = dailyReading(now);
  const featured = new Set(readings.map(item => item.href));
  const { week, thisWeek, previousWeeks, upcoming } = splitOnThisDay(
    getVisibleLookingBack(now).filter(p => !featured.has(LOOKING_BACK_PATH + "/" + p.slug)), now,
  );
  return <>
    <SiteHeader active="looking-back" />
    <main id="main-content" className="site-width collection history-index">
      <HistoryHeader plate="annuals" title="On This Day" standfirst={thisWeek.length ? `This week · ${week.range}` : "Anniversaries from Liverpool’s history."} />
      <OnThisDayFeature collection readings={readings} />
      <Today/>
      {thisWeek.length ? <PieceList pieces={thisWeek} /> : previousWeeks.slice(0, 2).map(group =>
        <section className="history-decade" key={group.sunday}>
          <h2 className="history-decade-heading">{group.heading}</h2>
          <PieceList pieces={group.pieces} />
        </section>)}
      {previousWeeks.length > 0 && <p className="otd-previous"><Link href={ON_THIS_DAY_PREVIOUS_PATH}>Previous weeks <span aria-hidden="true">→</span></Link></p>}
      {/* Previews and local only: production never has pieces from later weeks. */}
      {upcoming.length > 0 && <section className="history-decade" aria-labelledby="otd-upcoming">
        <h2 id="otd-upcoming" className="history-decade-heading">Coming up (preview only)</h2>
        <PieceList pieces={upcoming} />
      </section>}
    </main>
  </>;
}
