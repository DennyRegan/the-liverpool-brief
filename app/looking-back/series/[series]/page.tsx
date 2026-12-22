import { leagueCupSeries, leagueCupShelf } from "@/lib/content/league-cup-series";
import { ChapterGuide } from "@/app/components/SeriesReader";
import { seriesGuide } from "@/lib/content/series-guide";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryHeader, ScheduledNote } from "@/app/components/HistoryHeader";
import {
  getVisibleSeries,
  getVisibleSeriesBySlug,
  SERIES_PATH,
} from "@/lib/content/history";
import { formatDayDate } from "@/lib/content/go-live";
import { socialMetadata } from "@/lib/social-metadata";
import "../../history.css";

export const dynamicParams = true;
export const revalidate = 3600;

export function generateStaticParams() {
  return getVisibleSeries().map((item) => ({ series: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ series: string }>;
}): Promise<Metadata> {
  const series = getVisibleSeriesBySlug((await params).series);
  if (!series) return {};
  return socialMetadata(
    `${series.title} | The Liverpool Brief`,
    `${series.title}: a ${series.totalParts}-part series.`,
    `${SERIES_PATH}/${series.slug}`,
  );
}

export default async function SeriesPage({
  params,
}: {
  params: Promise<{ series: string }>;
}) {
  const series = getVisibleSeriesBySlug((await params).series);
  if (!series) notFound();
  const published = series.parts.filter((p) => !p.scheduled);
  const scheduled = series.parts.filter((p) => p.scheduled);
  return (
    <>
      <SiteHeader active="looking-back" />
      <main id="main-content" className="site-width collection history-index">
        <div className="reading-tools">
          <Link href={SERIES_PATH} className="back-link">
            ‹ Series
          </Link>
        </div>
        <HistoryHeader
          plate="kop"
          title={series.title}
          dateline={series.slug === leagueCupSeries ? "By The Liverpool Brief" : undefined}
          standfirst={`A series in ${series.totalParts} parts.`}
          count={
            published.length === series.totalParts
              ? "Complete"
              : `${published.length} published so far.`
          }
        />
        {series.slug === leagueCupSeries && (
          <a className="back-link" href={leagueCupShelf}>‹ Trophy Room · League Cup</a>
        )}
        <ChapterGuide
          guide={seriesGuide(series)}
          excerpts={published.map((p) => p.excerpt)}
        />
        <ol className="history-list">
          {scheduled.map((part) => (
            <li key={part.slug}>
              {part.scheduled && (
                <ScheduledNote date={formatDayDate(part.liveFrom)} />
              )}
              <p className="history-list-meta">
                Part {part.partNumber} of {series.totalParts}
              </p>
              <h3>
                <Link href={`${SERIES_PATH}/${series.slug}/${part.slug}`}>
                  {part.title}
                </Link>
              </h3>
              <p className="history-list-excerpt">{part.excerpt}</p>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
