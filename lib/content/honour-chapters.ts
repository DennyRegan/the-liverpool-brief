import { getLiveSeriesParts, SERIES_PATH } from "./history.ts";

// One editorial choice per honour. Use the precise event, not the chapter's
// principal season (the 1974 Shield closes the chapter on Shankly's departure).
const chapters: Record<string, string> = {
  "league-titles-1963-64": "a-place-in-the-first-division",
  "league-titles-1972-73": "the-men-who-kept-going",
  "league-titles-1975-76": "the-first-triumphs",
  "league-titles-1978-79": "the-art-of-perfection",
  "league-titles-1981-82": "the-master-of-reinvention",
  "second-division-1961-62": "the-cost-of-third-place",
  "charity-community-shield-1974-75": "the-man-to-replace",
  "league-cup-1980-81": "the-cup-on-the-back-seat",
  "league-cup-1981-82": "two-men-for-one-shirt",
  "league-cup-1982-83": "the-two-captains",
  "league-cup-1983-84": "across-the-park",
  "league-cup-2000-01": "the-north-end",
  "league-cup-2021-22": "the-arithmetic-of-almost",
  "league-cup-2023-24": "the-farewell",
  "fa-cup-1964-65": "eleven-days-in-may",
  "fa-cup-1973-74": "the-man-to-replace",
  "fa-cup-1985-86": "the-legacy",
  "fa-cup-2000-01": "the-last-saturday",
  "fa-cup-2021-22": "the-arithmetic-of-almost",
  "european-cup-champions-league-1977-78": "the-king-and-the-crown",
  "european-cup-champions-league-1980-81": "conquering-europe-again",
  "european-cup-champions-league-1983-84": "the-four-of-them",
  "european-cup-champions-league-2004-05": "the-last-kick",
  "european-cup-champions-league-2018-19": "kings-of-europe",
  "european-super-cup-1977-78": "the-king-and-the-crown",
  "european-super-cup-2019-20": "thirty-years-of-waiting",
  "uefa-cup-1972-73": "the-second-evening",
  "uefa-cup-1975-76": "the-first-triumphs",
  "uefa-cup-2000-01": "the-last-saturday",
  "fifa-club-world-cup-2019-20": "thirty-years-of-waiting",
};

export function honourChapters(now = new Date()) {
  // Series part slugs are unique across all series in history.ts.
  const live = new Map(getLiveSeriesParts(now).map(p => [p.slug, p]));
  return (id: string) => {
    const part = live.get(chapters[id]);
    if (part) return {
      title: part.title,
      href: SERIES_PATH + "/" + part.seriesSlug + "/" + part.slug,
    };
  };
}
