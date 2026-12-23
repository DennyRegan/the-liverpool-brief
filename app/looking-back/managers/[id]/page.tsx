import { SiteHeader } from "@/app/components/SiteHeader";
import { LeagueCredit } from "@/app/components/LeagueCredit";
import { managers, managerIds, managersPath } from "@/lib/content/managers";
import { gamePath } from "@/lib/league";
import { socialMetadata } from "@/lib/social-metadata";
import { notFound } from "next/navigation";
import "../../register.css";
export const dynamicParams = false;
export const revalidate = 3600;
export const generateStaticParams = () => managerIds().map((id) => ({ id }));
type Props = { params: Promise<{ id: string }> };
async function load({ params }: Props) {
  const { id } = await params;
  return managers().find((m) => m.id === id) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const m = await load(props);
  return socialMetadata(
    m.name + " at Liverpool | The Liverpool Brief",
    "Explore Liverpool’s seasons, honours and league results under " +
      m.name +
      ".",
    managersPath + "/" + m.id,
  );
}
export default async function Manager(props: Props) {
  const {
    name,
    id,
    bio,
    guides,
    record: r,
    campaigns,
    titles,
  } = await load(props);
  return (
    <>
      <SiteHeader active="looking-back" />
      <main id="main-content" className="site-width register">
        <a href={managersPath} className="rubric">
          ← Managers &amp; caretakers
        </a>
        <h1>{name}</h1>
        {bio && <p>{bio.excerpt}</p>}
        <nav>
          {bio && (
            <a href={"/looking-back/biographies/" + id}>Read the biography →</a>
          )}
          {guides.map((guide) => (
            <a key={guide.href} href={guide.href}>
              {guide.title} · {guide.chapters.length} parts →
            </a>
          ))}
          <a href="#campaigns">Season record ↓</a>
        </nav>
        {r.played > 0 ? (
          <>
            <dl>
              {Object.entries({
                "League games": r.played,
                Won: r.wins,
                Drawn: r.draws,
                Lost: r.losses,
                "Win rate": ((100 * r.wins) / r.played).toFixed(1) + "%",
                "Top-flight titles": titles,
              }).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p>
              Totals cover only seasons with {name} as the sole listed manager.
              Seasons with shared responsibility are labelled below.
            </p>
          </>
        ) : (
          <p>
            Only shared seasons are recorded for {name}. Individual totals are
            unavailable.
          </p>
        )}
        <h2 id="campaigns">Season by season</h2>
        {campaigns.map((y) => (
          <section key={y.id} className="reg-season">
            <div>
              <small>
                {y.division} · {y.finish}
              </small>
              <h3>
                <a href={"/looking-back/seasons/" + y.id}>{y.label} →</a>
              </h3>
              <a href={gamePath(y.id)}>League results →</a>
            </div>
            <div>
              <h3>{y.title}</h3>
              {y.managers.length > 1 && (
                <strong>
                  Shared season · {y.managers.map((p) => p.name).join(", ")}
                </strong>
              )}
              {y.note && <p>{y.note}</p>}
              {y.honours.length > 0 && (
                <p>
                  <b>Club honours</b> ·{" "}
                  {y.honours.map((h) => h.name).join(" · ")}
                </p>
              )}
              {y.matches.map((m) => (
                <a key={m.href} href={m.href}>
                  {m.title} →
                </a>
              ))}
            </div>
          </section>
        ))}
        <LeagueCredit />
      </main>
    </>
  );
}
