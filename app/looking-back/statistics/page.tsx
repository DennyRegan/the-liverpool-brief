import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { LeagueCredit } from "@/app/components/LeagueCredit";
import { getResultArchive } from "@/lib/content/league";
import { getSeasonNames, getSeasons } from "@/lib/content/seasons";
import { socialMetadata } from "@/lib/social-metadata";
import { Centre } from "./Centre";
import "./stats.css";
export const revalidate = 3600;
export const metadata = socialMetadata(
  "Liverpool statistics centre | The Liverpool Brief",
  "Explore Liverpool’s league records, runs, season starts, final positions and results by opponent, decade and management team since 1893.",
  "/looking-back/statistics",
);
export default function Statistics() {
  const { seasons } = getResultArchive();
  const names = getSeasonNames();
  const managers = new Map(getSeasons().map((s) => [s.season, s.managerIds.map((id) => names[id])]));
  const rows = seasons.map((s) => ({ ...s, managers: managers.get(s.id) ?? [] }));
  return (
    <>
      <SiteHeader active="looking-back" />
      <main className="site-width stats" id="main-content">
        <header>
          <div>
            <Link className="rubric" href="/looking-back">
              ← Looking Back
            </Link>
            <h1>
              Statistics <em>centre</em>
            </h1>
          </div>
          <div className="stats-stamp">
            <strong>{seasons.length} seasons</strong>Men’s league record
            <br />
            {seasons[0].id.slice(0, 4)} — {Number(seasons.at(-1)!.id.slice(0, 4)) + 1}
          </div>
        </header>
        <Centre seasons={rows} />
        <footer>
          <details>
            <summary>Coverage and calculations</summary>
            <p>
              Completed men’s Football League and Premier League seasons only. Cup ties, wartime competitions,
              test matches and abandoned campaigns are excluded. Runs follow consecutive recorded league games
              across season breaks. Home and away runs count only games at that venue.
            </p>
            <p>
              Win rates use all games played in the selection. Starts are ranked with three points per win and
              one per draw throughout. The results book also shows the points system in force at the time.
              Final positions are the recorded positions in each division.
            </p>
          </details>
          <LeagueCredit />
        </footer>
      </main>
    </>
  );
}
