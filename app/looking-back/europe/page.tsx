import { CollectionPage } from "../CollectionPage";
import { campaignAnchor, europe } from "@/lib/content/europe";
import { dateName, seasonName } from "@/lib/league";
import { Atlas } from "../explore/Collection";
import { SeasonMapBase } from "@/app/components/SeasonMapBase";
import { project } from "@/lib/season-map/views";
import base from "@/lib/season-map/base.json";
import { socialMetadata } from "@/lib/social-metadata";
import "@/app/components/season-map.css";
import "../explore/explore.css";
export const metadata = socialMetadata(
  "Liverpool in Europe | The Liverpool Brief",
  "Explore European results by competition and open classic match reports on a city map.",
  "/looking-back/europe",
);
export default async function Europe({
  searchParams,
}: {
  searchParams: Promise<{ cup?: string; wins?: string }>;
}) {
  const { cup, wins } = await searchParams;
  const { cities, campaigns } = europe();
  const choices = new Map(campaigns.map((c) => [c.id, c.name]));
  const list = campaigns.filter(
    (c) => (!cup || c.id === cup) && (wins !== "yes" || c.won),
  );
  return (
    <CollectionPage
      title="Liverpool in Europe"
      sub="Choose a city to read a European match report, or follow a competition through the season records."
    >
      <nav>
        <a href="#campaigns">Jump to competitions ↓</a>
      </nav>
      <div className="fieldbook">
        <Atlas
          cities={cities.map((c) => ({
            ...c,
            ...project(base.projection, c.lat, c.lng),
          }))}
        >
          <SeasonMapBase />
        </Atlas>
      </div>
      <h2 id="campaigns">European campaigns</h2>
      <form className="reg-controls" action="#campaigns" key={cup + "-" + wins}>
        <label>
          Competition
          <select name="cup" defaultValue={cup}>
            <option value="">All competitions</option>
            {[...choices].map(([id, name]) => (
              <option value={id} key={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Result
          <select name="wins" defaultValue={wins}>
            <option value="">Every campaign</option>
            <option value="yes">Trophy wins</option>
          </select>
        </label>
        <button>Show seasons →</button>
      </form>
      <p>{list.length} competition records</p>
      {list.map((c) => (
        <section id={campaignAnchor(c.season, c.id)} key={c.season + c.id} className="reg-season">
          <div>
            <small>{c.title}</small>
            <a href={"/looking-back/seasons/" + c.season + "#competitions"}>
              {seasonName(c.season)} →
            </a>
          </div>
          <div>
            {c.won && <small>Winners</small>}
            <p>{c.result}</p>
            {c.ties.length > 0 && (
              <details>
                <summary>Selected two-leg ties ({c.ties.length})</summary>
                <p>Liverpool’s score comes first. Shoot-outs are separate.</p>
                {c.ties.map((t) => (
                  <article key={t.legs[0].date}>
                    <h3>
                      {t.opponent} · {t.aggregate.replace("-", "–")} on
                      aggregate
                    </h3>
                    {t.legs.map((l) => (
                      <div key={l.date}>
                        <time dateTime={l.date}>{dateName(l.date)}</time> ·{" "}
                        <strong>{l.liverpoolFirst.replace("-", "–")}</strong>
                      </div>
                    ))}
                    {t.penalties && (
                      <p>Penalties {t.penalties.replace("-", "–")}</p>
                    )}
                    {t.legs[0].date === "2021-02-16" && (
                      <p>
                        <a href="https://www.uefa.com/uefachampionsleague/news/0292-1c1976529588-e0967a25b795-1000--leipzig-vs-liverpool-facts/">
                          Both legs at the Puskás Aréna, Budapest · UEFA ↗
                        </a>
                      </p>
                    )}
                    <a href={t.source}>LFChistory results ↗</a>
                  </article>
                ))}
              </details>
            )}
            {c.reports.map((r) => (
              <p key={r.href}>
                <small>Match Revisited · {r.detail}</small>
                <a href={r.href}>{r.title} →</a>
              </p>
            ))}
          </div>
        </section>
      ))}
    </CollectionPage>
  );
}
