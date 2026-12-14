import { featuredMuseum } from "@/lib/exhibition/published";
import { MuseumEntrance } from "@/app/components/MuseumInvitation";
import { Index } from "./Index";
import { getLiveBiographies } from "@/lib/content/history";
import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryHeader, plural } from "@/app/components/HistoryHeader";
import { getSeasonNames, getSeasons, leagueFinish, SEASONS_PATH } from "@/lib/content/seasons";
import { socialMetadata } from "@/lib/social-metadata";
import "../history.css";

export const revalidate = 3600;

export const metadata = socialMetadata(
  "Seasons | Looking Back | The Liverpool Brief",
  "Liverpool season by season: league finish, trophies, top scorer and the story of each campaign.",
  SEASONS_PATH,
);

export default function SeasonsPage() {
  const museum = featuredMuseum();
  const seasons = getSeasons();
  const names = getSeasonNames();
  const profiles = new Set(getLiveBiographies().map((b) => b.slug));
  const person = (slug: string) => ({ slug, name: names[slug], profile: profiles.has(slug) });
  return (
    <>
      <SiteHeader active="looking-back" />
      <main id="main-content" className="site-width collection history-index season-index">
        <HistoryHeader
          plate="annuals"
          title="Seasons"
          standfirst="Liverpool season by season."
          count={plural(seasons.length, "season")}
        />
        {museum && <MuseumEntrance museum={museum} />}
        <Link className="first-memory" href="/looking-back/your-years">
          <span>Your Liverpool years</span>
          <span>Explore the honours, players and matches since your first season →</span>
        </Link>
        <div className="result-links">
          <Link href="/looking-back/results">League results from 1893 →</Link>
          <Link href="/looking-back/results#compare">Compare two seasons →</Link>
        </div>
        <Index
          rows={seasons.map((s) => ({
            id: s.season,
            museum: museum?.id === s.season ? museum.href : undefined,
            managers: s.managerIds.map(person),
            note: s.managerNote,
            division: names[s.league.competitionId],
            position: s.league.position,
            finish: leagueFinish(s.league.position),
            honours: s.trophyIds.map((id) => names[id]),
            scorers: s.topScorers.map((p) => ({ ...person(p.personId), goals: p.goals })),
          }))}
        />
      </main>
    </>
  );
}
