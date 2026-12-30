import Link from "next/link";
import { SiteHeader } from "../components/SiteHeader";
import { Heading, Plate, Pages } from "../components/Edition";
import { getWriting } from "@/lib/content/writing";
import { getLondonToday } from "@/lib/content/homepage";
import { isReganOnFootball } from "@/lib/content/regan-on-football";
import { getArticleExcerpt } from "@/lib/format";
import { getNewsletterConfig } from "@/lib/newsletter-config";
import { socialMetadata } from "@/lib/social-metadata";
export const metadata = socialMetadata(
  "The Magazine | The Liverpool Brief",
  "Denny Regan’s Liverpool writing, match reports, Football Observed and editorial features.",
  "/magazine",
);
export const revalidate = 3600;
export default function Magazine() {
  const today = getLondonToday(),
    writing = getWriting().filter((a) => a.date <= today);
  const opinions = writing.filter(
    (a) => a.category === "Opinion" && !isReganOnFootball(a),
  );
  const lead =
    opinions.find((a) => a.slug === "the-best-ever-19-year-old") ??
    opinions[0] ??
    writing[0];
  const column = writing.find(isReganOnFootball);
  const categories = [
    ["/articles", "All writing"],
    ["/articles?type=opinion", "Opinion"],
    ...(writing.some((a) => a.category === "Analysis")
      ? [["/articles?type=analysis", "Analysis"]]
      : []),
    ["/regan-on-football", "Football Observed"],
    ["/matchday", "Match reports & Matchday"],
    ["/articles?type=features", "Editorial features"],
    ...(getNewsletterConfig() ? [["/newsletter", "The Sunday Brief"]] : []),
  ];
  return (
    <>
      <SiteHeader />
      <main className="site-width edition magazine" id="main-content">
        <h1>
          The <em>Magazine</em>
        </h1>
        <nav className="subline" aria-label="Magazine sections">
          {categories.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <section className="mag-lead">
          <Plate name="press" />
          <div>
            <small>Opinion &nbsp; / &nbsp; {"staffColumn" in lead && lead.staffColumn ? "The Liverpool Brief" : "Denny Regan"}</small>
            <h2>
              <Link href={lead.href}>{lead.title}</Link>
            </h2>
            <p>{getArticleExcerpt(lead, 205)}</p>
            <Link className="ink-link" href={lead.href}>
              Read the piece →
            </Link>
          </div>
        </section>
        <div className="edition-pair">
          <section>
            <Heading
              title="From the collection"
              href="/articles"
              more="All writing"
            />
            {["Opinion", "Analysis", "Matchday", "History"].map((kind) => {
              const a = writing.find(
                (x) =>
                  x.category === kind && !isReganOnFootball(x) && x !== lead,
              );
              return (
                a && (
                  <Link key={kind} className="feature-row" href={a.href}>
                    <small>{kind === "History" ? "Feature" : kind}{"assistedAnalysis" in a && a.assistedAnalysis && " · By The Liverpool Brief"}</small>
                    <h3>{a.title}</h3>
                  </Link>
                )
              );
            })}
          </section>
          <aside>
            {column && (
              <>
                <Heading
                  title="Football Observed"
                  href="/regan-on-football"
                  more="The column"
                />
                <Link className="feature-row" href={column.href}>
                  {"staffColumn" in column && column.staffColumn && <small>By The Liverpool Brief</small>}
                  <h3>{column.title}</h3>
                  <p>{getArticleExcerpt(column, 165)}</p>
                </Link>
              </>
            )}
            <Pages
              label="Further reading"
              items={[
                ["/looking-back/features", "Historical features"],
                ["/library/trails", "Reading trails"],
                ["/library/annual", "The 2026 annual"],
                ["/calls", "Calls"],
              ]}
            />
          </aside>
        </div>
      </main>
    </>
  );
}
