import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { HistoryHeader, plural, ScheduledNote } from "@/app/components/HistoryHeader";
import { BIOGRAPHIES_PATH, getVisibleBiographies, biographyLabel } from "@/lib/content/history";
import { formatDayDate } from "@/lib/content/go-live";
import { socialMetadata } from "@/lib/social-metadata";
import "../history.css";
import { CollectionBrowser } from "../CollectionBrowser";
import { biographyRoles, biographySurname, surnameInitial } from "@/lib/content/collection-discovery";
import { managerIds } from "@/lib/content/managers";
import { getSeasonNames } from "@/lib/content/seasons";

// Regenerated at most hourly, so dated pieces appear without a new deploy.
export const revalidate = 3600;

export const metadata = socialMetadata("Biographies | Looking Back | The Liverpool Brief", "The people who made Liverpool, by decade.", BIOGRAPHIES_PATH);

export default function BiographiesPage() {
  const people = getVisibleBiographies();
  const names = getSeasonNames();
  const firstTeamManagers = new Set(managerIds());
  return <>
    <SiteHeader active="looking-back" />
    <main id="main-content" className="site-width collection history-index">
      <HistoryHeader plate="shirts" title="Biographies" standfirst="The people who made Liverpool, by decade." count={plural(people.filter(p => !p.scheduled).length, "biography", "biographies")} />
      <Link className="collection-search" href="/library?section=People">Search biographies →</Link>
      <CollectionBrowser kind="people" entries={people.map(person=>{
        const name = names[person.slug] ?? biographyLabel(person,names);
        const surname = biographySurname(name);
        return {id:person.slug,decade:person.decade,facet:biographyRoles(person.role,person.slug,firstTeamManagers.has(person.slug)),name,surname,initial:surnameInitial(surname),
          card:<>{person.scheduled && <ScheduledNote date={formatDayDate(person.liveFrom)} />}
            <p className="history-list-meta">{person.historicalPeriod}</p>
            <h3><Link href={`${BIOGRAPHIES_PATH}/${person.slug}`}>{person.title}</Link></h3>
            <p className="history-list-excerpt">{person.excerpt}</p></>};
      })} />
    </main>
  </>;
}
