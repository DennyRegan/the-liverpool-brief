import { rivals } from "@/lib/content/rivals";
import { CollectionPage } from "../CollectionPage";
import { socialMetadata } from "@/lib/social-metadata";
export const metadata = socialMetadata(
  "Liverpool rivalries | The Liverpool Brief",
  "League head-to-head records and selected European match reports.",
  "/looking-back/rivalries",
);
export default function Rivalries() {
  return (
    <CollectionPage
      title="Great rivalries"
      sub="Explore the head-to-head league records or return to a European night through the match reports."
    >
      {["English league opponents", "European encounters"].map((group, i) => (
        <section key={group}>
          <h2>{group}</h2>
          <div className="reg-grid">
            {[...rivals]
              .slice(i ? 5 : 0, i ? undefined : 5)
              .map(([slug, name]) => (
                <a key={slug} href={"/looking-back/rivalries/" + slug}>
                  <small>Liverpool v</small>
                  <h3>{name} →</h3>
                </a>
              ))}
          </div>
        </section>
      ))}
    </CollectionPage>
  );
}
