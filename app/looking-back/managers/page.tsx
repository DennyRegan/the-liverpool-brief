import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { managers, managersPath } from "@/lib/content/managers";
import { socialMetadata } from "@/lib/social-metadata";
import "../register.css";
export const metadata = socialMetadata(
  "Liverpool managers | The Liverpool Brief",
  "Managers and caretakers in Liverpool’s season records since 1959–60.",
  managersPath,
);
export default function Managers() {
  return (
    <>
      <SiteHeader active="looking-back" />
      <main id="main-content" className="site-width register">
        <Link className="rubric" href="/looking-back">
          ← Looking Back
        </Link>
        <h1>
          Liverpool <em>managers</em>
        </h1>
        <p>
          Managers and caretakers in the season records since 1959–60. Shared
          seasons appear under everyone involved.
        </p>
        <div className="reg-grid">
          {managers().map((m) => (
            <a key={m.id} href={managersPath + "/" + m.id}>
              <small>First listed · {m.campaigns[0].label}</small>
              <h2>{m.name} →</h2>
              {m.campaigns.length}{" "}
              {m.campaigns.length === 1 ? "season" : "seasons"} listed
              <div className="reg-strip" aria-hidden="true">
                {m.campaigns.map((y) => (
                  <span key={y.id} data-win={!!y.honours.length}>
                    {y.id.slice(2, 4)}
                  </span>
                ))}
              </div>
            </a>
          ))}
        </div>
        <p>
          Red marks a season with silverware for Liverpool. Numbers show the
          season’s starting year.
        </p>
      </main>
    </>
  );
}
