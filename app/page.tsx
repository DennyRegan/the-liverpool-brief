import Image from "next/image";
import {tools,explorePath} from "@/lib/explore";
import Link from "next/link";
import "./homepage.css";
import { SiteHeader } from "@/app/components/SiteHeader";
import { NewsletterInvitation } from "@/app/components/NewsletterInvitation";
import { getWriting } from "@/lib/content/writing";
import { getLiveMatchRevisited, MATCH_REVISITED_PATH } from "@/lib/content/history";
import { getSeasonMapSeasons, seasonMapPath } from "@/lib/content/season-map";
import { getSeasons, seasonLabel, SEASONS_PATH } from "@/lib/content/seasons";
import { getNewsletterConfig } from "@/lib/newsletter-config";
import { getArticleExcerpt } from "@/lib/format";

export const metadata = {
  description: "Independent Liverpool FC writing by Denny Regan, classic matches and season records.",
  alternates: { canonical: "/" },
};
export const revalidate = 3600;

export default function Home() {
  const seasons = getSeasons();
  const maps = getSeasonMapSeasons();
  const essay = getWriting().find(article => article.slug === "liverpool-sold-their-best-player");
  const games = getLiveMatchRevisited();
  const finals = games.filter(game => /^(European Cup|Champions League) final$/.test(game.competition))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  return <>
    <SiteHeader active="home" />
    <main id="main-content" className="site-width front">
      <h1 className="sr-only">The Liverpool Brief</h1>
      <Image className="print" src="/anfield.webp" width={2022} height={778} sizes="(max-width: 760px) 155vw, (max-width: 1326px) 92vw, 1220px" preload
        alt="An illustrated view of supporters walking between terraced houses towards Anfield" />
      <nav className="doors" aria-label="Explore the publication">
        <Link href="/articles">The writing <span aria-hidden="true">→</span><small>Opinion, match reports and features by Denny Regan.</small></Link>
        <Link href={SEASONS_PATH}>Season by season <span aria-hidden="true">→</span><small>{seasons.length ? `${seasons.length} campaigns, from ${seasonLabel(seasons.at(-1)!.season)} to ${seasonLabel(seasons[0].season)}.` : "League records, scorers and trophies."}</small></Link>
        <Link href={MATCH_REVISITED_PATH}>Match Revisited <span aria-hidden="true">→</span><small>Classic Liverpool games, told in full.</small></Link>
      </nav>
      <div className="spread">
        {essay && <section>
          <h2 className="folio">From Denny Regan</h2>
          <h3><Link href={essay.href}>{essay.title}</Link></h3>
          <p>{getArticleExcerpt(essay, 230)}</p>
          <Link className="read-link" href={essay.href}>Read the piece</Link>
        </section>}
        <section>
          <h2 className="folio">European Cup finals</h2>
          {finals.map(game => <Link className="fixture" href={MATCH_REVISITED_PATH + "/" + game.slug} key={game.slug}>
            <time dateTime={game.eventDate}>{game.eventDate.slice(0,4)}</time>{game.opponent}<span aria-hidden="true">→</span>
          </Link>)}
          <Link className="read-link" href={MATCH_REVISITED_PATH}>All classic matches</Link>
        </section>
      </div>
      <section className="directory">
        <h2>Looking Back</h2>
        <div>
          <Link href="/looking-back/time-machine/1988">Liverpool Time Machine →</Link>
          <Link href="/looking-back/timeline">Club timeline →</Link>
          <Link href="/looking-back/your-years">Your Liverpool years →</Link>
          <Link href="/looking-back/statistics">Statistics centre →</Link>
          <Link href="/looking-back/results">League results →</Link>
          <Link href="/looking-back/results#day">Find a date →</Link>
          {maps.map(id => <Link href={seasonMapPath(id)} key={id}>{seasonLabel(id)} on the map →</Link>)}
          {Object.entries(tools).map(([k,[title]])=><Link key={k} href={explorePath(k)}>{title} →</Link>)}
          <Link href="/looking-back/series">Series →</Link>
          <Link href="/looking-back/biographies">Biographies →</Link>
          <Link href="/looking-back/on-this-day">On This Day →</Link>
        </div>
      </section>
      {getNewsletterConfig() && <NewsletterInvitation />}
    </main>
  </>;
}
