import { OnThisDayFeature } from "@/app/components/OnThisDayFeature";
import { MatchCentreInvitation } from "@/app/components/MatchCentre";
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
import { getArticleExcerpt } from "@/lib/format";
import { sections } from "@/lib/navigation";

export const metadata = {
  description:
    "Independent Liverpool FC writing by Denny Regan, classic matches and season records.",
  alternates: { canonical: "/" },
};
// The first visit after London midnight must select the new match and anniversary.
export const dynamic = "force-dynamic";
export default function Home() {
  const today = getLondonToday(),
    writing = getWriting().filter((a) => a.date <= today);
  const analysis = writing.find(a => a.category === "Analysis");
  const report = latestReport(writing.flatMap(a => "matchType" in a ? [a] : []));
  const essay =
    writing.find(
      (article) => article.slug === "liverpool-sold-their-best-player",
    ) ?? writing.find(a => !("aiAssisted" in a && a.aiAssisted) && !("assistedAnalysis" in a && a.assistedAnalysis))!;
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
        <section className="cover-story">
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
            <div className="signature">By Denny Regan</div>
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
        </section>
        {analysis && analysis !== essay && (
          <Link className="feature-row home-analysis" href={analysis.href}>
            <small>Analysis{"assistedAnalysis" in analysis && analysis.assistedAnalysis && " · By The Liverpool Brief"}</small>
            <h2>{analysis.title} →</h2>
          </Link>
        )}
        <MatchCentreInvitation report={report} />
        <OnThisDayFeature />
        <MuseumInvitation museum={featuredMuseum()} illustrated />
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
