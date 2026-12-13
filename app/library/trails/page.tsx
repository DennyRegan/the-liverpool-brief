import { SiteHeader } from "@/app/components/SiteHeader";
import { socialMetadata } from "@/lib/social-metadata";
import { trails } from "@/lib/content/trails";
import { Trails } from "./Trails";
import "../../looking-back/register.css";
export const metadata = socialMetadata(
  "Reading trails | The Liverpool Brief",
  "Three linked pieces of Liverpool writing connected by player, season or opponent.",
  "/library/trails",
);
export const revalidate = 3600;
export default function Browse() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="site-width register">
        <a className="rubric" href="/library">
          ← The Library
        </a>
        <h1>
          Reading <em>trails</em>
        </h1>
        <p>
          Choose a starting point. Follow the player, season or opponent that
          connects each piece to the next.
        </p>
        <Trails paths={trails()} />
      </main>
    </>
  );
}
