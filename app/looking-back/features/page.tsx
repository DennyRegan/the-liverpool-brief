import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryHeader, plural } from "@/app/components/HistoryHeader";
import { featureAuthor } from "@/lib/content/archive";
import { getFeatures } from "@/lib/content/history";
import { FEATURES_PATH } from "@/lib/content/looking-back";
import { formatListDate } from "@/lib/format";
import { socialMetadata } from "@/lib/social-metadata";
import "../history.css";

export const metadata = socialMetadata("Historical Features | Looking Back | The Liverpool Brief", "Longer historical pieces from The Liverpool Brief.", FEATURES_PATH);

export default function FeaturesPage() {
  const features = getFeatures();
  const studies = features.filter(a => a.strand);
  const retained = features.filter(a => !a.strand);
  function list(items: typeof features) {
    return <ol className="history-list">
      {items.map(a => <li key={a.slug}>
        <p className="history-list-meta">{a.historicalPeriod}</p>
        <h3><Link href={`/archive/${a.slug}`}>{a.title}</Link></h3>
        <p className="history-list-excerpt">{a.excerpt}</p>
        <p className="history-list-date">By {featureAuthor(a)} · {formatListDate(a.date)}</p>
      </li>)}
    </ol>;
  }
  return <>
    <SiteHeader active="looking-back" />
    <main id="main-content" className="site-width collection history-index">
      <HistoryHeader plate="mersey" title="Historical Features" standfirst="The games, the players and the seasons that shaped the way Liverpool played." count={plural(features.length, "feature")} />
      {studies.length > 0 && <section><h2 className="feature-section-title">How Liverpool Played</h2>{list(studies)}</section>}
      <section><h2 className="feature-section-title">From the archive</h2>{list(retained)}</section>
    </main>
  </>;
}
