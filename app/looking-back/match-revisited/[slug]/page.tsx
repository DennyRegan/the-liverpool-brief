import { getTimeline } from "@/lib/content/timeline";
import { matchReferences } from "@/lib/content/references";
import {Fixture} from "@/app/components/Records";
import { getSeasonRecords, seasonLabel, SEASONS_PATH } from "@/lib/content/seasons";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryArticle } from "@/app/components/HistoryArticle";
import { BIOGRAPHIES_PATH, getVisibleMatchRevisited, getVisibleMatchRevisitedPiece, MATCH_REVISITED_PATH } from "@/lib/content/history";
import { formatDayDate } from "@/lib/content/go-live";
import { formatDayMonthYear, readTime } from "@/lib/content/history-article";
import { getRelatedPieces, seasonOf } from "@/lib/content/related";
import { socialMetadata } from "@/lib/social-metadata";

// dynamicParams lets a piece whose Monday arrives later render on request instead
// of staying a 404 until the next deploy; revalidate re-checks each page hourly.
export const dynamicParams = true;
export const revalidate = 3600;

export function generateStaticParams() {
  return getVisibleMatchRevisited().map(piece => ({ slug: piece.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const piece = getVisibleMatchRevisitedPiece((await params).slug);
  if (!piece) return {};
  const metadata = socialMetadata(`Liverpool v ${piece.opponent}, ${piece.eventDate.slice(0, 4)} ${piece.competition} | ${piece.headline ?? piece.title}`, piece.excerpt, `${MATCH_REVISITED_PATH}/${piece.slug}`);
  return { ...metadata, ...(piece.aiAssisted && {authors:[{name:"The Liverpool Brief"}]}), openGraph: { ...metadata.openGraph, ...(piece.aiAssisted && {authors:["The Liverpool Brief"]}), type: "article", publishedTime: piece.date } };
}

export default async function MatchRevisitedPiecePage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const pieces = getVisibleMatchRevisited().sort((a, b) => b.eventDate.localeCompare(a.eventDate));
  const index = pieces.findIndex(item => item.slug === slug);
  if (index < 0) notFound();
  const piece = pieces[index];
  // The Wolves match and the title decision were a fortnight apart.
  const moments = slug === "what-stubbins-asked-of-priday"
    ? getTimeline().moments.filter(m => m.id === "wolves" || m.id === "stoke")
    : [];
  const season = getSeasonRecords().find(s => s.season === seasonOf(piece.eventDate));
  // The list is newest first, so the next index is the previous (older) piece.
  const older = pieces[index + 1], newer = pieces[index - 1];
  const step = (item: typeof piece | undefined, label: string) => item ? { href: `${MATCH_REVISITED_PATH}/${item.slug}`, label, detail: item.title } : undefined;
  // Preserve the two return journeys when intervening wartime reports separate them.
  const pairs = [["1915-04-24", "1919-08-30"], ["1945-03-24", "1946-01-05"]];
  const partnerDate = pairs.find(pair => pair.includes(piece.eventDate))?.find(date => date !== piece.eventDate);
  const partner = pieces.find(item => item.eventDate === partnerDate && item !== older && item !== newer && !item.scheduled);
  const paired = partner ? [{ href: MATCH_REVISITED_PATH + "/" + partner.slug, label: partner.title }] : [];
  const profiles = [...(piece.players ?? []), ...(season?.managerIds ?? [])];
  const previous = step(older, "Earlier"), next = step(newer, "Later");
  return <>
    <SiteHeader active="looking-back" />
    <HistoryArticle
      record={<Fixture slug={slug} competition={piece.competition} eventDate={piece.eventDate} score={piece.scoreline} opponent={piece.opponent} day={formatDayMonthYear(piece.eventDate)} profileIds={profiles} season={season}/>}
      masthead="The Liverpool Brief"
      back={{ href: MATCH_REVISITED_PATH, label: "Back to Match Revisited" }}
      kicker={`Match Revisited · ${piece.competition} · ${piece.eventDate.slice(0, 4)}`}
      title={piece.headline ?? piece.title}
      scoreline={`Liverpool ${piece.scoreline} ${piece.opponent}`}
      byline={piece.aiAssisted ? "By The Liverpool Brief" : undefined}
      aiAssisted={piece.aiAssisted}
      standfirst={piece.excerpt}
      dateline={[formatDayMonthYear(piece.eventDate), "Match Revisited", readTime(piece.body)]}
      references={matchReferences(piece.eventDate)}
      body={piece.body}
      scheduledFor={piece.scheduled ? formatDayDate(piece.liveFrom) : undefined}
      previous={previous}
      next={next}
      related={getRelatedPieces(`${MATCH_REVISITED_PATH}/${piece.slug}`, {
        exclude: [previous?.href, next?.href, paired[0]?.href, ...profiles.map(id => BIOGRAPHIES_PATH + "/" + id)],
      })}
      links={[...paired, ...moments.map(m => ({ href: "/looking-back/timeline#" + m.id, label: m.date + " · " + m.title })), ...(season ? [{ href: SEASONS_PATH + "/" + season.season, label: seasonLabel(season.season) + " season" }] : []), { href: MATCH_REVISITED_PATH, label: "All matches" }]}
    />
  </>;
}
