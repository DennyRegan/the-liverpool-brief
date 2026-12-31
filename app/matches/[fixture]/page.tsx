import { MatchHeadline } from "@/app/components/MatchHeadline";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleMeta } from "@/app/components/ArticleMeta";
import { SiteHeader } from "@/app/components/SiteHeader";
import { TypeSize } from "@/app/components/TypeSize";
import { LeagueCredit } from "@/app/components/LeagueCredit";
import { FixtureList } from "@/app/components/MatchCentre";
import {
  centres,
  centrePath,
  centreWriting,
  details,
  pairing,
} from "@/lib/content/fixtures";
import { centreHistory } from "@/lib/content/centre-history";
import { getArticles } from "@/lib/content/articles";
import { rivals } from "@/lib/content/rivals";
import { dateName, rivalPath, type summary } from "@/lib/league";
import { socialMetadata } from "@/lib/social-metadata";

export const revalidate = 3600;
type Props = { params: Promise<{ fixture: string }> };
export function generateStaticParams() {
  return centres.map((f) => ({ fixture: f.id }));
}
async function lookup(params: Props["params"]) {
  const { fixture } = await params;
  return centres.find((f) => f.id === fixture) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const f = await lookup(params);
  return socialMetadata(
    pairing(f) + " · " + f.competition + " | Match Centre",
    details(f),
    centrePath(f),
  );
}
function RecordLine({
  label,
  row,
}: {
  label: string;
  row: ReturnType<typeof summary>;
}) {
  return (
    <p>
      <strong>{label}</strong> · Played {row.played} · Won {row.wins} · Drawn{" "}
      {row.draws} · Lost {row.losses}
    </p>
  );
}
export default async function MatchCentre({ params }: Props) {
  const f = await lookup(params);
  const writing = centreWriting(f, getArticles());
  const { record, reading } = centreHistory(f);
  const rival = [...rivals].find(([, name]) => name === f.opponent);
  const events = reading.map(([day, items]) => (
    <div key={day} className="centre-event">
      <time dateTime={day}>{dateName(day)}</time>
      <div>
        {items.map((item) => (
          <div key={item.href}>
            <small>{item.label}</small>
            <Link href={item.href}>{item.title}</Link>
          </div>
        ))}
      </div>
    </div>
  ));
  return (
    <>
      <SiteHeader />
      <main className="site-width centre" id="main-content">
        <div className="centre-tools">
          <Link href="/matches">‹ Matches</Link>
          <Link href="/matchday">Matchday</Link>
          <TypeSize article={false} offline={false} />
        </div>
        <header>
          <small>Match Centre{f.completed && " · Full time"}</small>
          <h1>{f.finalScore ? pairing(f).replace(" v ", " " + f.finalScore + " ") : pairing(f)}</h1>
          <p>{details(f)}</p>
        </header>
        {writing.length > 0 && (
          <section aria-label="Matchday writing">
            {writing.map((a, i) => (
              <article key={a.slug}>
                <ArticleMeta {...a} author showCategory={false} />
                <h2>
                  <MatchHeadline href={"/articles/" + a.slug} title={a.title} />
                </h2>
                {i === 0 && a.excerpt && <p>{a.excerpt}</p>}
              </article>
            ))}
          </section>
        )}
        {record && (
          <section>
            <h2>League meetings with {f.opponent}</h2>
            <p>
              Liverpool’s record in the league archive, {dateName(record.first)}{" "}
              to {dateName(record.last)}
            </p>
            <RecordLine label="All venues" row={record.all} />
            {record.venue && <RecordLine label={f.venue} row={record.venue} />}
            <Link className="ink-link" href={rivalPath(f.opponent)}>
              Explore the league results →
            </Link>
            <LeagueCredit />
          </section>
        )}
        {events.length > 0 && (
          <section>
            <h2>From the archive</h2>
            {events.slice(0, 3)}
            {events.length > 3 && (
              <details>
                <summary>
                  More meetings with {f.opponent} ({events.length - 3})
                </summary>
                {events.slice(3)}
              </details>
            )}
          </section>
        )}
        {rival && (
          <Link
            className="ink-link"
            href={"/looking-back/rivalries/" + rival[0]}
          >
            Explore the rivalry with {f.opponent} →
          </Link>
        )}
        <FixtureList />
      </main>
    </>
  );
}
