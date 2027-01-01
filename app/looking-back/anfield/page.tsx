import { ReturnToReading } from "@/app/components/ReturnToReading";
import { CollectionPage } from "../CollectionPage";
import stands from "@/lib/content/stands.json";
import { ground } from "@/lib/content/ground";
import { dateName } from "@/lib/league";
import { socialMetadata } from "@/lib/social-metadata";
export const revalidate = 3600;
export const metadata = socialMetadata(
  "Anfield | The Liverpool Brief",
  "Explore the ground through Liverpool’s timeline and match reports.",
  "/looking-back/anfield",
);
export default function Ground() {
  const { events, games } = ground();
  const decades = new Map<string, typeof games>();
  for (const game of games.toSorted((a, b) => b.date.localeCompare(a.date))) {
    const decade = game.date.slice(0, 3) + "0s";
    if (!decades.has(decade)) decades.set(decade, []);
    decades.get(decade)?.push(game);
  }
  return (
    <CollectionPage
      title="Anfield"
      sub="The ground, the stands and the matches that shaped them."
    >
      <nav aria-label="Anfield chapters">
        {events.map((e) => (
          <a href={"#" + e.id} key={e.id}>
            {e.date}
          </a>
        ))}
        <a href="#stands">Stand by stand ↓</a>
        <a href="#games">Match reports ↓</a>
      </nav>
      {events.map((e) => (
        <section className="reg-season" id={e.id} key={e.id}>
          <div>
            <h2>{e.date}</h2>
            <a href={"/looking-back/time-machine/" + e.year}>
              Explore {e.year} →
            </a>
          </div>
          <div>
            <h3>{e.title}</h3>
            <p>{e.text}</p>
            <a href={"/looking-back/timeline#" + e.id}>
              Timeline and sources →
            </a>
          </div>
        </section>
      ))}
      <h2 id="stands">Stand by stand</h2>
      {stands.map((s) => (
        <section className="reg-season" key={s.date}>
          <time dateTime={s.date}>{dateName(s.date)}</time>
          <div>
            <h3>{s.title}</h3>
            <nav aria-label={`Sources for ${s.title}`}>
              {s.sources.map((url) => (
                <a key={url} href={url}>
                  {url.includes("skysports")
                    ? "Sky Sports"
                    : url.includes("media-watch")
                      ? "Press coverage"
                      : url.includes("goalless")
                        ? "Match report"
                        : url.includes("record-set")
                          ? "Attendance"
                          : "Liverpool FC"}{" "}
                  ↗
                </a>
              ))}
            </nav>
          </div>
        </section>
      ))}
      <h2 id="games">At Anfield</h2>
      <ReturnToReading />
      {[...decades].map(([decade, reports]) => (
        <details key={decade}>
          <summary>{decade} · {reports.length} {reports.length === 1 ? "report" : "reports"}</summary>
          <div className="reg-grid">
            {reports.map((g) => (
              <a data-reading-link id={`game-${g.date}`} href={g.href} key={g.href}>
                <small>{dateName(g.date)}</small>
                <h3>{g.title}</h3>
                {g.detail} →
              </a>
            ))}
          </div>
        </details>
      ))}
    </CollectionPage>
  );
}
