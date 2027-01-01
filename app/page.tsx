import { featureAuthor } from "@/lib/content/archive";
import { SHARE_IMAGE } from "@/lib/social-metadata";
import { OnThisDayFeature } from "@/app/components/OnThisDayFeature";
import { HomeMatchCentre } from "@/app/components/MatchCentre";
import { MuseumInvitation } from "@/app/components/MuseumInvitation";
import { featuredMuseum } from "@/lib/exhibition/published";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { NewsletterInvitation } from "@/app/components/NewsletterInvitation";
import { getLondonToday } from "@/lib/content/homepage";
import { latestReport } from "@/lib/content/fixtures";
import { getWriting } from "@/lib/content/writing";
import { getLiveMatchRevisited } from "@/lib/content/history";
import { getNewsletterConfig } from "@/lib/newsletter-config";
import { currentWriting } from "@/lib/content/current-writing";
import { HomeDateRefresh } from "@/app/components/HomeDateRefresh";
import { formatListDate, getArticleExcerpt } from "@/lib/format";
import { sections } from "@/lib/navigation";

export const metadata = {
  // At the root, Next would otherwise prefer the legacy opengraph-image.png.
  openGraph: { images: [SHARE_IMAGE] },
  description:
    "Independent Liverpool FC writing by Denny Regan, classic matches and season records.",
  alternates: { canonical: "/" },
};
// The first visit after London midnight must select the new match and anniversary.
export const dynamic = "force-dynamic";
export default function Home() {
  const now = new Date(),
    today = getLondonToday(now),
    writing = getWriting().filter((a) => a.date <= today);
  const museum = featuredMuseum();
  const recent = currentWriting(writing, now);
  const signed = (article: (typeof recent)[number]) => (
    <Link key={article.href} className="home-signed" href={article.href}>
      <small>By Denny Regan · <time dateTime={article.date}>{formatListDate(article.date)}</time></small>
      <h2>{article.title}<span className="signed-arrow"> →</span></h2>
      <span className="phone-read">Read the piece →</span>
    </Link>
  );
  const analysis = writing.find(a => "assistedAnalysis" in a && a.assistedAnalysis);
  const report = latestReport(writing.flatMap(a => "matchType" in a ? [a] : []));
  const essay = writing.find(a => a.href === "/archive/ray-kennedy-on-the-left-of-midfield");
  const count = getLiveMatchRevisited().length;
  const lines = [
    "From the founding of the club in 1892 to the story of each season.",
    "Match Revisited · " + count + " games, from Molineux to Wembley.",
    "Biographies of the players and managers who shaped Liverpool.",
    "Your first season, favourite players and unfinished stories.",
  ];
  return (
    <>
      <SiteHeader active="home" />
      <main className="site-width edition home-edition" id="main-content">
        <h1 className="sr-only">The Liverpool Brief</h1>
        <HomeDateRefresh today={today} />
        <div className="home-opening">
          {recent.slice(0, 1).map(signed)}
          <HomeMatchCentre now={now} rows={recent.length}
            report={recent.some(a => a.slug === report?.slug) ? undefined : report} />
          <nav className="phone-archive" aria-label="Explore Liverpool history">
            <Link href="/looking-back">History</Link>
            <Link href="/looking-back/explore/finder">Match Finder</Link>
            {museum && <Link href={museum.href}>Museum</Link>}
          </nav>
          {recent.slice(1).map(signed)}
        </div>
        {essay && <section className="cover-story">
          <div>
            <h2>
              <Link className="folio-link" href="/magazine">
                The Magazine <span>→</span>
              </Link>
            </h2>
            <h3>
              <Link href={essay.href}>{essay.title}</Link>
            </h3>
            <p>{getArticleExcerpt(essay, 230)}</p>
            <div className="signature">By {"staffFeature" in essay ? featureAuthor(essay) : "Denny Regan"}</div>
            <Link className="ink-link" href={essay.href}>
              Read the piece →
            </Link>
          </div>
          <Image
            src="/anfield.webp"
            width={2022}
            height={778}
            sizes="(max-width: 800px) 95vw, 60vw"
            preload
            alt="An illustrated view of supporters walking between terraced houses towards Anfield"
          />
        </section>}
        {analysis && (
          <Link className="feature-row home-analysis" href={analysis.href}>
            <small>Analysis{"assistedAnalysis" in analysis && analysis.assistedAnalysis && " · By The Liverpool Brief"}</small>
            <h2>{analysis.title} →</h2>
          </Link>
        )}
        <OnThisDayFeature />
        <MuseumInvitation museum={museum} illustrated />
        <section className="museum-invite illustrated trophy-invite" aria-labelledby="trophy-invite-title">
          <figure>
            <Image src="/trophies/cabinet.webp" width={1672} height={941} sizes="(max-width:760px) 92vw, 46vw" alt="Illustrated cabinet of Liverpool's trophies" />
            <figcaption>AI-generated interpretation of the trophies.</figcaption>
          </figure>
          <div>
            <h2 id="trophy-invite-title">Trophy Room</h2>
            <p>Explore the honours, the title-winning seasons and the stories behind Liverpool’s trophies.</p>
            <Link className="museum-enter" href="/looking-back/explore/trophies">Enter the Trophy Room <span aria-hidden="true">→</span></Link>
          </div>
        </section>
        <nav className="home-fold" aria-label="Explore the club">
          {sections.slice(1).map((s, i) => (
            <Link key={s.href} href={s.href}>
              <strong>
                {s.label} <span>↗</span>
              </strong>
              <p>{lines[i]}</p>
            </Link>
          ))}
        </nav>
        {getNewsletterConfig() && <NewsletterInvitation />}
      </main>
    </>
  );
}
