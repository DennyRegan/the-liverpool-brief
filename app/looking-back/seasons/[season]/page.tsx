import { momentReports } from "@/lib/content/season-moments";
import { featuredMuseum } from "@/lib/exhibition/published";
import { MuseumEntrance } from "@/app/components/MuseumInvitation";
import { directoryPlayerIds } from "@/lib/content/directory";
import {LeagueRun} from "@/app/components/LeagueRun";
import { BIOGRAPHIES_PATH, getLiveBiographies } from "@/lib/content/history";
import { coversSeason, getConnectedPieces } from "@/lib/content/related";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { Save } from "@/app/components/Save";
import { RecordStrip } from "@/app/components/Records";
import { plural } from "@/app/components/HistoryHeader";
import { getSeasonNames, getSeasons, leagueFinish, seasonLabel, SEASONS_PATH, type LookingBackSeason } from "@/lib/content/seasons";
import { getSeasonMapSeasons, seasonMapPath } from "@/lib/content/season-map";
import { socialMetadata } from "@/lib/social-metadata";
import "../../history.css";
import "./season.css";

export const dynamicParams = false;
export const revalidate = 3600;

type Params = { params: Promise<{ season: string }> };

export function generateStaticParams() {
  return getSeasons().map(item => ({ season: item.season }));
}

function summary(season: LookingBackSeason, names: Record<string, string>) {
  return `${seasonLabel(season.season)}: ${names[season.league.competitionId]} ${leagueFinish(season.league.position).toLowerCase()}, managed by ${season.managerIds.map(id => names[id]).join(" and ")}.`;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { season } = await params;
  const item = getSeasons().find(s => s.season === season);
  if (!item) return {};
  return socialMetadata(`Liverpool ${seasonLabel(item.season)} | Seasons | The Liverpool Brief`, summary(item, getSeasonNames()), `${SEASONS_PATH}/${item.season}`);
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export default async function SeasonPage({ params }: Params) {
  const all = getSeasons(); // newest first
  const { season: slug } = await params;
  const index = all.findIndex(s => s.season === slug);
  if (index < 0) notFound();
  const season = all[index];
  const newer = all[index - 1];
  const older = all[index + 1];
  const names = getSeasonNames();
  const name = (id: string) => names[id];
  const citations = (ids: string[]) => <span className="season-citations">{ids.map(id => {
    const number = season.sources.findIndex(s => s.id === id) + 1;
    return <a key={id} href={`#source-${id}`} aria-label={`Source ${number}, ${season.sources[number-1].label}`}>[{number}]</a>;
  })}</span>;
  const trophies = season.trophyIds.map(name);
  const bios=new Set(getLiveBiographies().map(p=>p.slug));
  const directoryIds = directoryPlayerIds(all);
  const person = (id: string) => {
    const href = bios.has(id) ? BIOGRAPHIES_PATH + "/" + id : directoryIds.has(id) ? "/players#" + id : null;
    return href ? <Link key={id} href={href}>{name(id)}</Link> : <span key={id}>{name(id)}</span>;
  };
  const reading = [
    ...getConnectedPieces().filter(p => coversSeason(p, slug)),
    ...getLiveBiographies().filter(b => season.managerIds.includes(b.slug))
      .map(b => ({ href: BIOGRAPHIES_PATH + "/" + b.slug, title: b.title, kind: "Manager biography" })),
  ];
  const reports = momentReports(season, names);
  const museum = featuredMuseum();
  const hasMap = getSeasonMapSeasons().includes(season.season);
  const dealLabel = { permanent: "", loan: "loan", free: "free transfer", released: "released", retired: "retired" } as const;
  const transferLine = (t: LookingBackSeason["transfers"]["in"][number]) => {
    const detail = [[t.club, dealLabel[t.deal], t.fee].filter(Boolean).join(", "), t.note].filter(Boolean).join(" — ");
    return <>{bios.has(t.personId) ? person(t.personId) : name(t.personId)}{detail && " — " + detail}</>;
  };

  return <>
    <SiteHeader active="looking-back" />
    <main id="main-content" className="site-width collection history-index season-page">
      <div className="book-actions"><Link href={SEASONS_PATH} className="rubric">← All seasons</Link><Save title={season.season}/></div>
      <div className="season-cover"><header>
      <p className="rubric">{name(season.league.competitionId)} · {leagueFinish(season.league.position)}</p>
      <h1>Liverpool <em>{seasonLabel(season.season)}</em></h1>
      <p>Managed by {season.managerIds.map((id,i)=><span key={id}>{i>0?" and ":""}<Link href={"/looking-back/managers/"+id}>{name(id)}</Link></span>)}.{season.managerNote?" "+season.managerNote:""}</p>
      </header><RecordStrip rows={all} index={index}/></div>
      {museum?.id === slug && <MuseumEntrance museum={museum} />}
      {hasMap && <p className="season-map-link"><Link href={seasonMapPath(season.season)}>The season on a map, game by game <span aria-hidden="true">→</span></Link></p>}

      <nav className="season-contents" aria-label="In this season">
        <a href="#record">The record</a>
        <Link href={"/looking-back/results#season/"+season.season}>League results →</Link>
        {season.competitions.length > 0 && <a href="#competitions">Competitions</a>}
        {season.events.length > 0 && <a href="#events">Moments</a>}
        {(season.transfers.in.length > 0 || season.transfers.out.length > 0) && <a href="#transfers">Transfers</a>}
        <a href="#sources">Sources</a>
        {reading.length > 0 && <a href="#reading">Further reading</a>}
        <Link href={`/looking-back/time-machine/${Number(season.season.slice(0,4))+1}`}>Time Machine →</Link>
        <Link href={`/looking-back/timeline#${season.season}`}>Club timeline →</Link>
      </nav>
      <section aria-labelledby="overview">
        <h2 id="overview" className="season-heading">The season</h2>
        {season.overview.map((paragraph, i) => <p key={i} className="season-text">{paragraph}</p>)}
      </section>

      <LeagueRun id={season.season}/>
      <section aria-labelledby="record">
        <h2 id="record" className="season-heading">The record</h2>
        <dl className="season-facts">
          <div><dt>League</dt><dd>{name(season.league.competitionId)}: {leagueFinish(season.league.position)}{citations(season.league.sourceIds)}</dd></div>
          <div><dt>{trophies.length === 1 ? "Trophy" : "Trophies"}</dt><dd>{trophies.length ? trophies.join(", ") : "None"}</dd></div>
          <div><dt>{season.topScorers.length === 1 ? "Top scorer" : "Top scorers"}</dt><dd>{season.topScorers.map((s,i)=><span key={s.personId}>{i?", ":""}{person(s.personId)} ({s.goals}){citations(s.sourceIds)}</span>)}</dd></div>
          <div><dt>Key players</dt><dd>{season.keyPlayerIds.map((id,i)=><span key={id}>{i?", ":""}{person(id)}</span>)}</dd></div>
        </dl>
      </section>

      {season.competitions.length > 0 && <section aria-labelledby="competitions">
        <h2 id="competitions" className="season-heading">Competitions</h2>
        <ul className="season-list">
          {season.competitions.map(c => <li key={c.competitionId}><strong>{name(c.competitionId)}.</strong> {c.result}{citations(c.sourceIds)}</li>)}
        </ul>
      </section>}

      {season.events.length > 0 && <section aria-labelledby="events">
        <h2 id="events" className="season-heading">Moments</h2>
        <ul className="season-list">
          {season.events.map(e => {
            const report = reports.get(e.id);
            return <li key={e.id}>
              <strong>{e.title}</strong>{e.date && <span className="season-date"> · {formatDate(e.date)}</span>}
              <span className="season-detail">{e.detail}{citations(e.sourceIds)}</span>
              {report && (
                <Link className="moment-report" href={report.href}>
                  Match Revisited · {report.title} <span aria-hidden="true">→</span>
                </Link>
              )}
            </li>;
          })}
        </ul>
      </section>}

      {(season.transfers.in.length > 0 || season.transfers.out.length > 0) && <section aria-labelledby="transfers">
        <h2 id="transfers" className="season-heading">Transfers</h2>
        {season.transfers.in.length > 0 && <>
          <h3 className="season-subheading">In</h3>
          <ul className="season-list">{season.transfers.in.map(t => <li key={`${t.personId}-${t.club}`}>{transferLine(t)}{citations(t.sourceIds)}</li>)}</ul>
        </>}
        {season.transfers.out.length > 0 && <>
          <h3 className="season-subheading">Out</h3>
          <ul className="season-list">{season.transfers.out.map(t => <li key={`${t.personId}-${t.club}`}>{transferLine(t)}{citations(t.sourceIds)}</li>)}</ul>
        </>}
      </section>}

      <section aria-labelledby="sources">
        <h2 id="sources" className="season-heading">Sources</h2>
        <p className="season-note">{plural(season.sources.length, "source")}, last reviewed {formatDate(season.reviewedOn)}.</p>
        <ul className="season-list">
          {season.sources.map((s,i) => <li key={s.id} id={`source-${s.id}`} tabIndex={-1}>[{i+1}] <a href={s.url}>{s.label}</a></li>)}
        </ul>
      </section>

      {reading.length > 0 && <section aria-labelledby="reading">
        <h2 id="reading" className="season-heading">Further reading</h2>
        <ul className="season-list">{reading.map(item => <li key={item.href}>
          <small className="reading-kind">{item.kind}</small><Link href={item.href}>{item.title} →</Link>
        </li>)}</ul>
      </section>}
      <nav className="season-nav" aria-label="Other seasons">
        {older ? <Link href={`${SEASONS_PATH}/${older.season}`}>← {seasonLabel(older.season)}</Link> : <span />}
        <Link href={SEASONS_PATH}>All seasons</Link>
        {newer ? <Link href={`${SEASONS_PATH}/${newer.season}`}>{seasonLabel(newer.season)} →</Link> : <span />}
      </nav>
    </main>
  </>;
}
