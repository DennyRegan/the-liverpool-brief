import { readMinutes } from "./history-article.ts";
import { SERIES_PATH, type getVisibleSeries } from "./history.ts";
import type { SeriesGuide } from "../series-progress.ts";

export function seriesGuide(
  series: ReturnType<typeof getVisibleSeries>[number],
): SeriesGuide {
  const href = SERIES_PATH + "/" + series.slug;
  return {
    title: series.title,
    href,
    total: series.totalParts,
    chapters: series.parts
      .filter((p) => !p.scheduled)
      .map((p) => ({
        href: href + "/" + p.slug,
        title: p.title,
        number: p.partNumber,
        minutes: readMinutes(p.body),
      })),
  };
}

// Coverage of the book, independent of publication and the featured shelf.
export const coverage: Record<string, { start: number; period?: string; description: string }> = {
  "how-liverpool-came-to-anfield": { start: 1878, description: "How the split at Anfield gave Liverpool a ground and a team." },
  "from-relegation-to-champions": { start: 1904, description: "The return to the First Division and a league title at the first attempt." },
  "liverpools-first-back-to-back-championships": { start: 1921, description: "How Liverpool won the league and kept it." },
  "george-kays-liverpool-the-1946-47-championship": { start: 1946, description: "The first league championship after the war." },
  "from-kay-to-shankly": { start: 1947, description: "The fall into the Second Division and the struggle to return." },
  "the-shankly-revolution": { start: 1959, period: "1959–74", description: "From the Second Division to Shankly’s last FA Cup final." },
  "liverpools-double-1972-73": { start: 1972, description: "The league title at home and the UEFA Cup in Europe." },
  "the-paisley-era": { start: 1974, period: "1974–83", description: "Paisley succeeds Shankly and takes Liverpool to the European Cup." },
  "four-in-a-row": { start: 1981, description: "Four successive League Cup wins." },
  "joe-fagans-liverpool-1983-84": { start: 1983, description: "Fagan’s first season in charge and the final in Rome." },
  "kenny-dalglish-the-player-manager": { start: 1986, description: "Dalglish picks the side and plays in it." },
  "liverpool-1987-88-the-making-of-a-masterpiece": { start: 1987, description: "The attack built around Barnes, Beardsley and Aldridge." },
  "evans-to-houllier": { start: 1994, description: "From the Boot Room to joint management." },
  "gerard-houlliers-liverpool-three-cups-and-third-place": { start: 2000, period: "2000–01", description: "The League Cup, FA Cup and UEFA Cup in a single season." },
  "houllier-after-the-treble": { start: 2001, description: "The seasons between the three cups and the arrival of Benítez." },
  "benitezs-first-season-the-road-to-istanbul": { start: 2004, period: "2004–05", description: "The season Liverpool won the European Cup in Istanbul." },
  "benitez-after-istanbul": { start: 2005, description: "The five seasons after Istanbul, from the FA Cup to the title challenge." },
  "dalglish-rodgers-and-the-nearly-men": { start: 2010, period: "2010–15", description: "Dalglish returns and Rodgers takes Liverpool close to the title." },
  "klopps-liverpool": { start: 2015, period: "2015–24", description: "The side Klopp inherited and the road to the league title." },
};
