import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryArticle } from "@/app/components/HistoryArticle";
import { ROOM, liveGuides } from "@/lib/content/trophy-guides";
import { getRelatedPieces } from "@/lib/content/related";
import { formatDayMonthYear, readTime } from "@/lib/content/history-article";
import { socialMetadata } from "@/lib/social-metadata";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return liveGuides().map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const g = liveGuides().find((item) => item.slug === slug);
  if (!g) return {};
  const metadata = socialMetadata(
    g.title + " | Trophy Room",
    g.label + " · " + g.title,
    g.href,
  );
  return {
    ...metadata,
    authors: [{ name: "The Liverpool Brief" }],
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: g.date,
      authors: ["The Liverpool Brief"],
    },
  };
}
export default async function Guide({ params }: Props) {
  const slug = (await params).slug;
  const guides = liveGuides();
  const g = guides.find((item) => item.slug === slug);
  if (!g) notFound();
  const group = guides.filter((item) => item.shelf === g.shelf);
  const i = group.indexOf(g);
  const step = (item: typeof g | undefined, label: string) =>
    item ? { href: item.href, label, detail: item.title } : undefined;
  const previous = step(group[i - 1], "Previous story"),
    next = step(group[i + 1], "Next story");
  const inText = Array.from(
    g.body.matchAll(/\]\(https:\/\/theliverpoolbrief\.com(\/[^)]+)\)/g),
    (m) => m[1],
  );
  const section =
    g.shelf + (g.season && g.shelf !== "heritage" ? "-" + g.season : "");
  return (
    <>
      <SiteHeader active="looking-back" />
      <HistoryArticle
        back={{ href: ROOM + "#" + section, label: "Back to the Trophy Room" }}
        kicker={g.label}
        title={g.title}
        standfirst=""
        byline="By The Liverpool Brief"
        aiAssisted
        dateline={[formatDayMonthYear(g.date), "Trophy Room", readTime(g.body)]}
        body={g.body}
        previous={previous}
        next={next}
        related={getRelatedPieces(g.href, {
          exclude: [previous?.href, next?.href, ...inText],
        })}
        links={[
          ...(g.slug === "twenty-goals-on-the-road" ? [
            { href: "/looking-back/seasons/1921-22", label: "1921–22 season" },
            { href: "/looking-back/seasons/1922-23", label: "1922–23 season" },
            { href: "/looking-back/series/liverpools-first-back-to-back-championships", label: "Liverpool’s first back-to-back championships" },
          ] : []),
          ...(g.season
            ? [
                {
                  href: "/looking-back/seasons/" + g.season,
                  label: g.season.replace("-", "–") + " season",
                },
              ]
            : []),
          { href: ROOM, label: "Trophy Room" },
        ]}
      />
    </>
  );
}
