import { cache } from "react";
import { seasonLinks } from "@/lib/content/seasons";
import { anniversaryReferences } from "@/lib/content/references";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryArticle } from "@/app/components/HistoryArticle";
import { formatDayDate, getVisibleLookingBack, LOOKING_BACK_BYLINE, LOOKING_BACK_PATH, ON_THIS_DAY_PATH, ON_THIS_DAY_PREVIOUS_PATH } from "@/lib/content/looking-back";
import { formatDayMonthYear, onThisDayKicker, readTime } from "@/lib/content/history-article";
import { getRelatedPieces, seasonOf } from "@/lib/content/related";
import { socialMetadata } from "@/lib/social-metadata";

// A cached pre-publication 404 can leave noindex on the first regenerated
// article. Resolve visibility once per request for metadata, body and navigation.
export const dynamic = "force-dynamic";
const visibleStories = cache(() => getVisibleLookingBack());

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const piece = visibleStories().find(item => item.slug === slug);
  if (!piece) return {};
  const metadata = socialMetadata(piece.title, piece.excerpt, `${LOOKING_BACK_PATH}/${piece.slug}`);
  return { ...metadata, authors: [{ name: LOOKING_BACK_BYLINE }], openGraph: { ...metadata.openGraph, type: "article", publishedTime: piece.date, authors: [LOOKING_BACK_BYLINE] } };
}

export default async function LookingBackPiecePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const piece = visibleStories().find(item => item.slug === slug);
  if (!piece) notFound();
  // Previous and next by anniversary date, among the pieces this deployment may show.
  const ordered = [...visibleStories()].sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
  const index = ordered.findIndex(item => item.slug === piece.slug);
  const step = (item: typeof piece | undefined, label: string) =>
    item && { href: `${LOOKING_BACK_PATH}/${item.slug}`, label, detail: item.title };
  const previous = step(ordered[index - 1], "Previous");
  const next = step(ordered[index + 1], "Next");
  return <>
    <SiteHeader active="looking-back" />
    <HistoryArticle
      back={{ href: ON_THIS_DAY_PATH, label: "Back to this week's On This Day" }}
      kicker={onThisDayKicker(piece) ?? `On This Day · ${piece.eventDate.slice(0, 4)}`}
      title={piece.title}
      scoreline={piece.scoreline}
      standfirst={piece.excerpt}
      byline={`By ${LOOKING_BACK_BYLINE}`}
      dateline={[formatDayMonthYear(piece.eventDate), "On This Day", readTime(piece.body)]}
      references={anniversaryReferences(piece.eventDate)}
      body={piece.body}
      scheduledFor={piece.scheduled ? formatDayDate(piece.liveFrom) : undefined}
      previous={previous}
      next={next}
      links={[...seasonLinks(seasonOf(piece.eventDate)), { href: ON_THIS_DAY_PREVIOUS_PATH, label: "Previous weeks" }]}
      extras={piece.youtubeShortId && <figure className="ha-short">
        <figcaption>Watch the Short · <a href={`https://www.youtube.com/shorts/${piece.youtubeShortId}`}>Open on YouTube</a></figcaption>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${piece.youtubeShortId}?playsinline=1`}
          title={`Video: ${piece.title}`}
          width={320}
          height={568}
          loading="lazy"
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </figure>}
      related={getRelatedPieces(`${LOOKING_BACK_PATH}/${piece.slug}`, { exclude: [previous?.href, next?.href] })}
    >
      <p className="lb-actions">
        <a href={`${LOOKING_BACK_PATH}/${piece.slug}/opengraph-image`} download={`${piece.slug}.png`}>Download image</a>
      </p>
    </HistoryArticle>
  </>;
}
