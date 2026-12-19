import { MatchCentreInvitation, FixtureList } from "@/app/components/MatchCentre";
import Link from "next/link";
import { SiteHeader } from "../components/SiteHeader";
import { Heading, Pages, Plate } from "../components/Edition";
import {
  getLiveMatchRevisited,
  MATCH_REVISITED_PATH as path,
} from "@/lib/content/history";
import { getSeasonMapSeasons, seasonMapPath } from "@/lib/content/season-map";
import { socialMetadata } from "@/lib/social-metadata";
import { dateName, seasonName } from "@/lib/league";
export const revalidate = 3600;
export const metadata = socialMetadata(
  "The Matches | The Liverpool Brief",
  "Classic Liverpool matches, European Cup finals, historical results and statistics.",
  "/matches",
);
export default function Matches() {
  const all = getLiveMatchRevisited().sort((a, b) =>
    a.eventDate.localeCompare(b.eventDate),
  );
  const finals = all.filter((game) =>
    /^(European Cup|Champions League) final$/.test(game.competition),
  );
  const lead = all.find((m) => m.eventDate === "2019-05-07") ?? all.at(-1)!;
  return (
    <>
      <SiteHeader />
      <main className="site-width edition matches-edition" id="main-content">
        <div className="edition-title">
          <h1>
            The <em>Matches</em>
          </h1>
          <Link className="ink-link" href="/looking-back/explore/finder">
            Find a match →
          </Link>
        </div>
        <MatchCentreInvitation />
        <FixtureList />
        <section className="match-bill">
          <div>
            <small>
              Match Revisited &nbsp; / &nbsp; {dateName(lead.eventDate)}
            </small>
            <h2>
              <Link href={path + "/" + lead.slug}>
                Liverpool{" "}
                <strong>
                  {lead.scoreline.split(" (")[0]}
                  {lead.scoreline.includes(" (") && (
                    <span>
                      {" "}
                      {lead.scoreline.slice(lead.scoreline.indexOf("("))}
                    </span>
                  )}
                </strong>{" "}
                {lead.opponent}
              </Link>
            </h2>
            <p>{lead.title}</p>
            <Link href={path + "/" + lead.slug}>Read the match →</Link>
          </div>
          <Plate name="lights" />
        </section>
        <div className="edition-pair">
          <section>
            <Heading
              title="Match Revisited"
              href={path}
              more={"All " + all.length + " matches"}
            />
            {["1947-05-31", "1982-12-18", "1996-04-03", "2024-02-25"].map(
              (date) => {
                const m = all.find((g) => g.eventDate === date);
                return (
                  m && (
                    <Link
                      key={date}
                      className="edition-fixture"
                      href={path + "/" + m.slug}
                    >
                      <time>{date.slice(0, 4)}</time>
                      <div>
                        <small>v {m.opponent}</small>
                        <h3>{m.title}</h3>
                      </div>
                      <b>{m.scoreline.split(" ")[0]}</b>
                    </Link>
                  )
                );
              },
            )}
          </section>
          <aside>
            <Heading
              title="The results book"
              href="/looking-back/results"
              more="League results"
            />
            <Pages
              label="Results and statistics"
              items={[
                ["/looking-back/results#day", "Find a date"],
                ["/looking-back/statistics", "Statistics centre"],
                ["/looking-back/rivalries", "Head to head"],
                ["/looking-back/explore/atlas", "Liverpool Atlas"],
                ["#finals", "European Cup finals"],
                ["/matchday", "Matchday writing"],
              ]}
            />
          </aside>
        </div>
        <section id="finals">
          <Heading
            title="European Cup finals"
            href="/looking-back/europe"
            more="European campaigns"
          />
          <div className="finals">
            {finals.map((m) => (
              <Link key={m.slug} href={path + "/" + m.slug}>
                <strong>{m.eventDate.slice(0, 4)}</strong>
                {m.opponent} →
              </Link>
            ))}
          </div>
          {getSeasonMapSeasons().map((id) => (
            <Link className="ink-link" key={id} href={seasonMapPath(id)}>
              Follow {seasonName(id)} on the map →
            </Link>
          ))}
        </section>
      </main>
    </>
  );
}
