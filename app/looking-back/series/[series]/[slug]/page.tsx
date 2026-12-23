import { leagueCupSeries, leagueCupShelf } from "@/lib/content/league-cup-series";
import Link from "next/link";
import { chapterReading } from "@/lib/content/chapter-reading";
import { chapterReferences } from "@/lib/content/references";
import { MarkRead } from "@/app/components/SeriesReader";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryArticle } from "@/app/components/HistoryArticle";
import { getVisibleSeries, getVisibleSeriesPart, SERIES_PATH } from "@/lib/content/history";
import { formatDayDate } from "@/lib/content/go-live";
import { formatDayMonthYear, readTime } from "@/lib/content/history-article";
import { getRelatedPieces } from "@/lib/content/related";
import { socialMetadata } from "@/lib/social-metadata";

export const dynamicParams = true;
export const revalidate = 3600;

export function generateStaticParams() {
  return getVisibleSeries().flatMap(item => item.parts.map(part => ({ series: item.slug, slug: part.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ series: string; slug: string }> }): Promise<Metadata> {
  const { series, slug } = await params;
  const found = getVisibleSeriesPart(series, slug);
  if (!found) return {};
  const metadata = socialMetadata(found.part.title, found.part.excerpt, `${SERIES_PATH}/${series}/${slug}`);
  const credit = series === leagueCupSeries ? "The Liverpool Brief" : undefined;
  return {
    ...metadata,
    ...(credit && { authors: [{ name: credit }] }),
    openGraph: {
      ...metadata.openGraph,
      ...(credit && { authors: [credit] }),
      type: "article",
      publishedTime: found.part.date,
    },
  };
}

export default async function SeriesPartPage({ params }: { params: Promise<{ series: string; slug: string }> }) {
  const { series: seriesSlug, slug } = await params;
  const found = getVisibleSeriesPart(seriesSlug, slug);
  if (!found) notFound();
  const { series, part, previous, next } = found;
  const { profiles, seasons, exclude } = chapterReading(part);
  const seriesPath = `${SERIES_PATH}/${series.slug}`;
  return <>
    <SiteHeader active="looking-back" />
    <HistoryArticle
      back={{ href: seriesPath, label: series.slug === leagueCupSeries ? "All four chapters" : `Back to ${series.title}` }}
      kicker={`${series.title} · Part\u00a0${part.partNumber}\u00a0of\u00a0${series.totalParts}`}
      title={part.title}
      byline={series.slug === leagueCupSeries ? "By The Liverpool Brief" : undefined}
      standfirst={part.excerpt}
      dateline={[formatDayMonthYear(part.date), "Series", readTime(part.body)]}
      record={profiles.length > 0 && (
        <details className="career chapter-people">
          <summary>Player biographies <span>{profiles.length}</span></summary>
          {profiles.map(p => <Link key={p.href} href={p.href}>{p.label} →</Link>)}
        </details>
      )}
      references={chapterReferences(series.slug, part.slug, part.season)}
      body={part.body}
      extras={!part.scheduled && <MarkRead number={part.partNumber} href={seriesPath+"/"+part.slug} />}
      scheduledFor={part.scheduled ? formatDayDate(part.liveFrom) : undefined}
      previous={previous && { href: `${seriesPath}/${previous.slug}`, label: `Part ${previous.partNumber}`, detail: previous.title }}
      next={next && { href: `${seriesPath}/${next.slug}`, label: `Part ${next.partNumber}`, detail: next.title }}
      links={[
        ...seasons,
        { href: seriesPath, label: "All parts" },
        ...(series.slug === leagueCupSeries ? [{
          href: leagueCupShelf + (part.season ? "-" + part.season : ""),
          label: "Trophy Room · League Cup",
        }] : []),
      ]}
      related={getRelatedPieces(`${seriesPath}/${part.slug}`, { exclude })}
    />
  </>;
}
