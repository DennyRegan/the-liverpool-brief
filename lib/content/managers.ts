import { managerSeries } from "./series-subject.ts";
import { getSeasons, getSeasonNames } from "./seasons.ts";
import { getYears } from "./years.ts";
import { getLiveBiographies } from "./history.ts";
import { hubBooks } from "./hub.ts";
import { leagueGames } from "./league.ts";
import { summary } from "../league.ts";
export const managersPath = "/looking-back/managers";
export function managerIds(root = process.cwd()) {
  return [...new Set(getSeasons(root).flatMap((s) => s.managerIds))];
}
export function managers() {
  const seasons = getSeasons(),
    years = getYears(),
    names = getSeasonNames(),
    bios = getLiveBiographies(),
    books = hubBooks();
  return managerIds().map((id) => {
    const campaigns = years
      .filter((y) => y.managers.some((m) => m.id === id))
      .map((y) => ({
        ...y,
        note: seasons.find((s) => s.season === y.id)?.managerNote,
      }));
    const solo = campaigns.filter((y) => y.managers.length === 1);
    const series = [managerSeries[id]];
    if (id === "gerard-houllier") {
      series.unshift(managerSeries["roy-evans"]);
      series.push("houllier-after-the-treble");
    }
    if (id === "kenny-dalglish") series.push(managerSeries["brendan-rodgers"]);
    if (id === "rafael-benitez") series.push("benitez-after-istanbul");
    return {
      id,
      name: names[id],
      campaigns,
      record: summary(solo.flatMap((y) => leagueGames(y.id))),
      bio: bios.find((b) => b.slug === id),
      guides: series.flatMap((slug) => {
        const book = books.find((b) => b.guide.href.endsWith("/" + slug));
        return book ? [book.guide] : [];
      }),
      titles: solo.filter((y) =>
        y.honours.some((h) =>
          ["first-division", "premier-league"].includes(h.id),
        ),
      ).length,
    };
  });
}
