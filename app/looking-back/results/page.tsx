import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { LeagueCredit } from "@/app/components/LeagueCredit";
import { getResultArchive } from "@/lib/content/league";
import { socialMetadata } from "@/lib/social-metadata";
import { resultsPath, seasonName } from "@/lib/league";
import { Book } from "./Book";
import "./book.css";

export const revalidate = 3600;
export const metadata = socialMetadata(
  "Liverpool league results since 1893 | The Liverpool Brief",
  "Every recorded men’s Football League and Premier League result from completed seasons. Compare campaigns, look up a date and explore rivalries.",
  resultsPath,
);
export default function Results() {
  const data = getResultArchive();
  const { seasons } = data;
  const last = seasons.at(-1)!;
  const count = seasons.reduce((n, s) => n + s.games.length, 0);
  return (
    <>
      <SiteHeader active="looking-back" />
      <main className="site-width results-book" id="main-content">
        <header>
          <div>
            <Link className="rubric" href="/looking-back">
              ← Looking Back
            </Link>
            <h1>
              The results <em>book</em>
            </h1>
          </div>
          <p>
            <strong>{count.toLocaleString("en-GB")}</strong> men’s league matches <br />
            {seasonName(seasons[0].id)} to {seasonName(last.id)}
          </p>
        </header>
        <Link className="tool-link" href="/looking-back/explore/finder">Search matches by score, club and date →</Link>
        <Link className="tool-link" href="/looking-back/statistics">Explore league records and rankings →</Link>
        <Book {...data} />
        <footer>
          <details>
            <summary>Coverage, scoring and sources</summary>
            <p>
              Completed Football League and Premier League seasons only. The Lancashire League, cup ties, test
              matches, wartime competitions and the abandoned 1939–40 campaign are excluded. The fixture list
              shows the home side first. Selected club names are grouped under later names for comparison.
              Earlier names appear where recorded.
            </p>
            <p>
              A win earned two points up to 1980–81 and three from 1981–82. A draw earns one. Season totals
              for games, wins, draws, losses, goals and points were checked against the{" "}
              <a href="https://www.fchd.info/LIVERPOO.HTM">Football Club History Database</a>. The comparison
              chart also offers a common three-point scale.
            </p>
          </details>
          <LeagueCredit />
        </footer>
      </main>
    </>
  );
}
