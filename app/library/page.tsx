import { getVisibleSeries } from "@/lib/content/history";
import { seriesGuide } from "@/lib/content/series-guide";
import { SiteHeader } from "@/app/components/SiteHeader";
import { getLibrary } from "@/lib/content/library";
import { socialMetadata } from "@/lib/social-metadata";
import { Catalogue } from "./Catalogue";
export const revalidate = 3600;
export const metadata = socialMetadata(
  "The Library | The Liverpool Brief",
  "Search Liverpool writing, biographies, matches and seasons, or return to your saved pieces.",
  "/library",
);
export default function Library() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="site-width shelves">
        <Catalogue
          guides={getVisibleSeries().map(seriesGuide)}
          rows={getLibrary()}
        />
      </main>
    </>
  );
}
