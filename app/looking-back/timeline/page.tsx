import { SiteHeader } from "@/app/components/SiteHeader";
import { getTimeline } from "@/lib/content/timeline";
import { socialMetadata } from "@/lib/social-metadata";
import { Timeline } from "./Timeline";
import "./timeline.css";

export const revalidate = 3600;
export const metadata = socialMetadata(
  "Liverpool FC timeline, 1892 to today | The Liverpool Brief",
  "Trace Liverpool’s history from the founding of the club. Explore the people, the changing ground, the matches and the seasons behind the trophies.",
  "/looking-back/timeline",
);

export default function TimelinePage() {
  const data = getTimeline();
  return (
    <>
      <SiteHeader active="looking-back" />
      <main id="main-content" className="chronicle site-width">
        <Timeline {...data} />
        <noscript>
          <h2>Chronological index</h2>
          {data.moments.map((m) => (
            <article key={m.id}>
              <h3>
                {m.date} · {m.title}
              </h3>
              <p>{m.text}</p>
              {m.sources.map((s) => (
                <a key={s.href} href={s.href}>
                  {s.label}{" "}
                </a>
              ))}
            </article>
          ))}
        </noscript>
      </main>
    </>
  );
}
