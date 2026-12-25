import { seasonLinks } from "@/lib/content/seasons";
import {TypeSize} from "@/app/components/TypeSize";
import { Save } from "@/app/components/Save";
import { socialMetadata } from '@/lib/social-metadata';
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { featureAuthor, getArchiveCategory, getArchiveFeature, getArchiveFeatures } from "@/lib/content/archive";
import { formatLongDate } from "@/lib/format";
import { SiteHeader } from "@/app/components/SiteHeader";
import { ShareButton } from "@/app/components/ShareButton";
import { PlayerTags } from "@/app/components/PlayerTags";
import { ContinueReading } from "@/app/components/ContinueReading";
import { getRelatedPieces, seasonOf } from "@/lib/content/related";
import { ArticleMeta } from "@/app/components/ArticleMeta";
import { HistoryArticle } from "@/app/components/HistoryArticle";
import { FEATURES_PATH } from "@/lib/content/looking-back";
import { formatDayMonthYear, readTime } from "@/lib/content/history-article";

// Re-checked at most hourly so "Continue reading" picks up pieces that go live later.
export const revalidate = 3600;

export function generateStaticParams() {
  return getArchiveFeatures().map((feature) => ({ slug: feature.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  let feature;
  try {
    feature = getArchiveFeature(slug);
  } catch {
    return {};
  }

  const metadata = socialMetadata(feature.title, feature.excerpt, `/archive/${feature.slug}`);
  return {
    ...metadata,
    authors: [{ name: featureAuthor(feature) }],
    openGraph: { ...metadata.openGraph, type: "article", publishedTime: feature.date, authors: [featureAuthor(feature)], section: getArchiveCategory(feature) },
  };
}

export default async function ArchiveFeaturePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let feature;
  try {
    feature = getArchiveFeature(slug);
  } catch {
    notFound();
  }

  const campaigns = seasonLinks(feature.historicalEventDate
    ? seasonOf(feature.historicalEventDate, feature.season) : feature.season);

  // Features (factual pieces) are Looking Back pieces and use the shared history
  // article template. Opinion pieces keep the modern article layout below.
  if (feature.editorialMode === "factual") {
    return <>
      <SiteHeader active="looking-back" />
      <HistoryArticle
        back={{ href: FEATURES_PATH, label: "Back to Historical Features" }}
        kicker={feature.strand ?? feature.decade ?? "Feature"}
        title={feature.title}
        standfirst={feature.excerpt}
        byline={"By " + featureAuthor(feature)}
        dateline={[feature.historicalEventDate ? formatDayMonthYear(feature.historicalEventDate) : feature.historicalPeriod, "Feature", readTime(feature.body)]}
        body={feature.body}
        links={[...campaigns, { href: FEATURES_PATH, label: "All Historical Features" }]}
        related={getRelatedPieces(`/archive/${feature.slug}`)}
        extras={<PlayerTags players={feature.players} />}
      />
    </>;
  }

  return (
    <div className="min-h-screen">
      <SiteHeader active="articles" />
      <main id="main-content" className="reading-page longread">
        <div className="reading-tools">
          <Link href="/articles" className="back-link">
            ‹ Articles
          </Link>
          <div className="book-actions"><TypeSize/><Save title={feature.title}/><ShareButton title={feature.title} /></div>
        </div>

<header className="essay-title">
        <h1 className="article-title">{feature.title}</h1>
        <ArticleMeta {...feature} category={getArchiveCategory(feature)} author showColumn={false} />
        <p className="historical-date">
          Match date: {feature.historicalEventDate ? formatLongDate(feature.historicalEventDate) : feature.historicalPeriod}
        </p>

        </header>
        <div className="article-body">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{feature.body}</ReactMarkdown>
        </div>
        <PlayerTags players={feature.players} />
        {campaigns.map(campaign => <Link className="back-link" key={campaign.href} href={campaign.href}>{campaign.label} →</Link>)}
        <ContinueReading items={getRelatedPieces(`/archive/${feature.slug}`)} />
      </main>
    </div>
  );
}
