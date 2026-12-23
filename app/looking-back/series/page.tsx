import { BookLink } from "@/app/components/SeriesReader";
import { seriesGuide } from "@/lib/content/series-guide";
import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryHeader } from "@/app/components/HistoryHeader";
import { getVisibleSeries, SERIES_PATH } from "@/lib/content/history";
import { socialMetadata } from "@/lib/social-metadata";
import "../history.css";

export const revalidate = 3600;

export const metadata = socialMetadata("Series | Looking Back | The Liverpool Brief", "Longer stories from Liverpool's past, told part by part.", SERIES_PATH);

export default function SeriesIndexPage() {
  const series = getVisibleSeries();
  return <>
    <SiteHeader active="looking-back" />
    <main id="main-content" className="site-width collection history-index">
      <HistoryHeader plate="manager" title="Series" standfirst="Longer stories told part by part." />
      {series.length ? <ol className="history-list">
        {series.map(item => {
          const guide = seriesGuide(item);
          const latest = guide.chapters.at(-1);
          return (
            <li key={item.slug}>
              <p className="history-list-meta">{guide.chapters.length} of {item.totalParts} parts published</p>
              <h2><Link href={guide.href}>{item.title}</Link></h2>
              <p className="history-list-excerpt">
                {guide.chapters.length === guide.total ? <BookLink guide={guide} /> :
                  latest && <>Latest: part {latest.number}, {latest.title}.</>}
              </p>
            </li>
          );
        })}
      </ol> : <p className="empty-state">The first series will appear here when published.</p>}
    </main>
  </>;
}
