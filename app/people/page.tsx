import Link from "next/link";
import { SiteHeader } from "../components/SiteHeader";
import { Heading, Pages, Plate } from "../components/Edition";
import {
  getLiveBiographies,
  BIOGRAPHIES_PATH as path,
} from "@/lib/content/history";
import { socialMetadata } from "@/lib/social-metadata";
import { managers } from "@/lib/content/managers";
export const metadata = socialMetadata(
  "The People | The Liverpool Brief",
  "Liverpool players, managers and the lives behind the club’s records.",
  "/people",
);
export const revalidate = 3600;
export default function People() {
  const people = getLiveBiographies(),
    lead = people.find((p) => p.slug === "bill-shankly") ?? people[0];
  return (
    <>
      <SiteHeader />
      <main className="site-width edition people-edition" id="main-content">
        <div className="edition-title">
          <h1>
            The <em>People</em>
          </h1>
          <Link className="ink-link" href="/players">
            Player directory →
          </Link>
        </div>
        <section className="portrait">
          <div>
            <small>
              From the biographies &nbsp; / &nbsp; {lead.historicalPeriod}
            </small>
            <h2>
              <Link href={path + "/" + lead.slug}>{lead.title}</Link>
            </h2>
            <p>{lead.excerpt}</p>
            <Link className="ink-link" href={path + "/" + lead.slug}>
              Read the biography →
            </Link>
          </div>
          <Plate name="manager" />
        </section>
        <div className="edition-pair">
          <section>
            <Heading
              title="Liverpool lives"
              href={path}
              more={"All " + people.length + " biographies"}
            />
            {[
              "billy-liddell",
              "ian-callaghan",
              "kenny-dalglish",
              "robbie-fowler",
              "mohamed-salah",
            ].map((slug) => {
              const b = people.find((x) => x.slug === slug);
              return (
                b && (
                  <Link
                    key={slug}
                    href={path + "/" + slug}
                    className="feature-row"
                  >
                    <small>
                      {b.historicalPeriod}
                      {b.role && " · " + b.role}
                    </small>
                    <h3>{b.title}</h3>
                  </Link>
                )
              );
            })}
          </section>
          <aside>
            <Heading
              title="Managers"
              href="/looking-back/managers"
              more="All eras"
            />
            <Pages
              label="Managerial eras"
              items={managers()
                .filter((m) =>
                  [
                    "bill-shankly",
                    "bob-paisley",
                    "kenny-dalglish",
                    "jurgen-klopp",
                  ].includes(m.id),
                )
                .map((m) => ["/looking-back/managers/" + m.id, m.name])}
            />
            <Heading
              title="Player records"
              href="/looking-back/record-book#careers"
              more="Career tables"
            />
            <Pages
              label="Explore players"
              items={[
                ["/looking-back/explore/connections", "Liverpool connections"],
                ["/looking-back/transfers", "Transfers"],
                ["/looking-back/explore/xi", "My greatest XI"],
              ]}
            />
          </aside>
        </div>
      </main>
    </>
  );
}
