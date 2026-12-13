import Link from "next/link";
import { CollectionPage, Figures } from "../CollectionPage";
import { careerTable, metrics, recordBook } from "@/lib/content/record-book";
import { dateName, gamePath, seasonName } from "@/lib/league";
import { socialMetadata } from "@/lib/social-metadata";
export const metadata = socialMetadata(
  "Liverpool record book | The Liverpool Brief",
  "Career goals and appearances, top scorers since 1959–60 and milestones from completed league campaigns since 1893–94.",
  "/looking-back/record-book",
);
export default async function Book({
  searchParams,
}: {
  searchParams: Promise<{ metric?: string }>;
}) {
  const { metric, rows } = careerTable((await searchParams).metric);
  const { scorers, leaders, marks, total: t } = recordBook();
  return (
    <CollectionPage
      league
      title="The record book"
      sub="Liverpool’s completed Football League and Premier League seasons from 1893–94."
    >
      <Figures
        data={{
          Played: t.played,
          Won: t.wins,
          Drawn: t.draws,
          Lost: t.losses,
          Goals: t.scored,
          "Clean sheets": t.clean,
        }}
      />
      <nav>
        <a href="#careers">Career records</a>
        <a href="#goals">Scoring seasons</a>
        <a href="#leaders">Repeat leaders</a>
        <a href="#milestones">Milestones</a>
        <Link href="/looking-back/statistics">Statistics centre →</Link>
      </nav>
      <h2 id="careers">Career records</h2>
      <p>
        Senior competitive matches through 2025–26. Substitute appearances count
        once. Equal totals share a rank.
      </p>
      <nav aria-label="Career tables">
        {Object.entries(metrics).map(([key, label]) => (
          <a
            key={key}
            href={"?metric=" + key + "#careers"}
            aria-current={key === metric ? "page" : undefined}
          >
            {label}
          </a>
        ))}
      </nav>
      {metric.endsWith("Appearances") && (
        <p>One name is under review. Its place in the rankings is reserved.</p>
      )}
      <table className="career-table">
        <caption>{metrics[metric]} · Top 25</caption>
        <thead>
          <tr>
            <th scope="col">Rank</th>
            <th scope="col">Player</th>
            <th scope="col">Total</th>
            <th scope="col">Source</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.source}>
              <td>{r.rank}</td>
              <th scope="row">
                {r.biographySlug ? (
                  <a href={"/looking-back/biographies/" + r.biographySlug}>
                    {r.name}
                  </a>
                ) : (
                  r.name
                )}
              </th>
              <td>
                <strong>{r.value}</strong>
              </td>
              <td>
                <a
                  href={r.source}
                  aria-label={"LFChistory career record for " + r.name}
                >
                  LFChistory ↗
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 id="goals">Leading scoring seasons</h2>
      <p>
        Season top scorers since 1959–60, across all competitions. Tied scorers
        share a rank.
      </p>
      {scorers.map((s) => (
        <a
          className="goal-line"
          href={"/looking-back/seasons/" + s.season + "#record"}
          key={s.season + s.id}
        >
          <span>{scorers.findIndex((c) => s.goals === c.goals) + 1}</span>
          <b>{s.name}</b>
          <span>{seasonName(s.season)}</span>
          <i style={{ width: (s.goals / scorers[0].goals) * 100 + "%" }} />
          <strong>{s.goals}</strong>
        </a>
      ))}
      <h2 id="leaders">Top scorer more than once</h2>
      <div className="reg-grid">
        {leaders
          .filter((p) => p.rows.length > 1)
          .map((p) => (
            <article key={p.id}>
              <small>{p.rows.length} seasons</small>
              <h3>{p.name}</h3>
              <nav>
                {p.rows.map((s) => (
                  <a key={s.season} href={"/looking-back/seasons/" + s.season}>
                    {seasonName(s.season)} · {s.goals}
                  </a>
                ))}
              </nav>
            </article>
          ))}
      </div>
      <h2 id="milestones">League milestones</h2>
      <p>
        Games in which Liverpool reached each total. Scores show Liverpool
        first.
      </p>
      {marks.map(({ game: g, label, season }) => (
        <div className="reg-season" key={label}>
          <h3>{label}</h3>
          <a href={gamePath(season, g[0])}>
            {dateName(g[0])} · {g[3]}–{g[4]} {g[5] || g[1]} ({g[2]}) →
          </a>
        </div>
      ))}
    </CollectionPage>
  );
}
