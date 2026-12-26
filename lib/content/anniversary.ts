import links from "../../content/looking-back/anniversary-links.json" with { type: "json" };
import { getArticles } from "./articles.ts";
import { gamePath } from "../league.ts";
import { getArchiveFeatures } from "./archive.ts";
import cards from "../../content/looking-back/anniversary-cards.json" with { type: "json" };
import milestones from "../../content/timeline/milestones.json" with { type: "json" };
import { BIOGRAPHIES_PATH, getLiveBiographies, getLiveMatchRevisited, getLiveSeriesPartItem, MATCH_REVISITED_PATH, SERIES_PATH } from "./history.ts";
import { getLondonToday } from "./homepage.ts";
import { getResultArchive } from "./league.ts";
import { getLiveLookingBack, LOOKING_BACK_PATH } from "./looking-back.ts";
import { getSeasonRecords, SEASONS_PATH, seasonLabel } from "./seasons.ts";

type Reading = {
  event: string;
  title: string;
  href: string;
  excerpt: string;
  label: string;
};

// Only exact calendar dates warrant an automatic anniversary or a reserved day.
const reserved = new Set(milestones.flatMap(m =>
  m.topic === "Remembrance" && m.when?.length === 10 ? [m.when.slice(5)] : [],
));

function editorialChoice(today: string, now: Date): Reading[] {
  const card = cards.find(item => item.eventDate.slice(5) === today.slice(5));
  if (card && getLiveBiographies(now).some(person => person.slug === card.slug)) {
    return [{ event: card.eventDate, title: card.title, excerpt: card.excerpt,
      href: BIOGRAPHIES_PATH + "/" + card.slug, label: "Biography" }];
  }
  const foundation = milestones.find(m => m.id === "foundation");
  if (foundation?.when === "1892-06-03" && today.endsWith("-06-03")) {
    return [{ event: foundation.when, title: foundation.title, excerpt: foundation.text,
      href: "/looking-back/timeline#foundation", label: "Club history" }];
  }
  if (today.endsWith("-06-14")) {
    const chapter = getLiveSeriesPartItem(
      SERIES_PATH + "/george-kays-liverpool-the-1946-47-championship/keep-off-the-grass", now,
    );
    if (chapter) return [{ event: "1947-06-14", title: chapter.title, excerpt: chapter.excerpt,
      href: chapter.href, label: chapter.label }];
  }
  return [];
}

// An anniversary can refer to one passage rather than the subject of the
// whole piece. Use the published title and require the destination to be live.
export function datedReading(today: string, now: Date): Reading[] {
  const link = links.find(item => item.eventDate.slice(5) === today.slice(5));
  if (!link) return [];
  const { eventDate: event, href, context } = link;
  const excerpt = link.hook ?? link.excerpt;
  const title = (name: string) => context ? context + " · " + name : name;
  if (href.startsWith(MATCH_REVISITED_PATH + "/")) {
    const match = getLiveMatchRevisited(now).find(p => MATCH_REVISITED_PATH + "/" + p.slug === href);
    return match && link.hook ? [{ event, href, excerpt: link.hook, title: match.headline ?? match.title, label: "Match Revisited" }] : [];
  }
  if (href.startsWith(BIOGRAPHIES_PATH + "/")) {
    const person = getLiveBiographies(now).find(p => BIOGRAPHIES_PATH + "/" + p.slug === href);
    return person && excerpt ? [{ event, href, excerpt, title: title(person.title), label: "Biography" }] : [];
  }
  if (href.startsWith(SERIES_PATH + "/")) {
    const part = getLiveSeriesPartItem(href, now);
    return part && excerpt ? [{ event, href, excerpt, title: title(part.title), label: part.label }] : [];
  }
  const article = getArticles(process.cwd(), now).find(p => "/articles/" + p.slug === href);
  return article?.matchType === "Report" && article.excerpt ? [{
    event, href, excerpt: article.excerpt, title: article.title, label: "Match report",
  }] : [];
}

// Input order is editorial priority. Do not feature two accounts of one match.
export function selectAnniversary(today: string, candidates: Reading[]) {
  const day = today.slice(5);
  if (reserved.has(day)) return [];
  const events = new Set<string>(), links = new Set<string>();
  return candidates.filter(({ event, href, title, excerpt }) => {
    if (event >= today || event.slice(5) !== day || events.has(event) || links.has(href)) return false;
    if (/Hillsborough|Heysel/i.test([title, excerpt, href].join(" "))) return false;
    events.add(event);
    links.add(href);
    return true;
  });
}

export function dailyReading(now = new Date()) {
  const today = getLondonToday(now);
  const reports = getLiveMatchRevisited(now);
  // Keep the two approved March 10 readings in order before the Bayern addition.
  if (today.endsWith("-03-10")) {
    reports.sort((a, b) => Number(a.eventDate === "1971-03-10") - Number(b.eventDate === "1971-03-10"));
  }
  // Preserve the title match and derby leads when adding later reports.
  const preferred = today.endsWith("-04-29") ? "1901-04-29" : today.endsWith("-09-25") ? "1965-09-25" : undefined;
  if (preferred) reports.sort((a, b) => Number(b.eventDate === preferred) - Number(a.eventDate === preferred));
  const articles = selectAnniversary(today, [
    ...editorialChoice(today, now),
    ...getArchiveFeatures().flatMap(p => p.historicalEventDate && p.date <= today ? [{
      event: p.historicalEventDate, title: p.title, excerpt: p.excerpt,
      href: "/archive/" + p.slug, label: "From the archive",
    }] : []),
    ...getLiveLookingBack(now).map(p => ({
      event: p.eventDate, title: p.title, excerpt: p.excerpt,
      href: LOOKING_BACK_PATH + "/" + p.slug, label: "Anniversary story",
    })),
    ...reports.map(p => ({
      event: p.eventDate, title: p.headline ?? p.title, excerpt: p.excerpt,
      href: MATCH_REVISITED_PATH + "/" + p.slug, label: "Match Revisited",
    })),
  ]);
  // Keep full stories first. Retain the existing season or result as an alternative.
  const dated = datedReading(today, now);
  // Keep Tommy Smith’s selected May 23 reading ahead of the Athens final.
  if (today.endsWith("-05-23")) return selectAnniversary(today, [...dated, ...articles]);
  if (articles.length) return selectAnniversary(today, [...articles, ...dated]);
  const moments = selectAnniversary(today, getSeasonRecords().flatMap(s =>
    s.events.flatMap(e => e.date ? [{
      event: e.date, title: e.title, excerpt: e.detail,
      href: SEASONS_PATH + "/" + s.season + "#events", label: seasonLabel(s.season) + " season",
    }] : [])));
  if (moments.length) return selectAnniversary(today, [...dated, moments[0]]);

  // The History and On This Day pages already have their own league results list.
  const games = getResultArchive(now).seasons.flatMap(s => s.games
    .filter(g => g[0].slice(5) === today.slice(5))
    .map(([event, team, venue, scored, conceded, old]) => {
      const opponent = old || team;
      return {
        event, href: gamePath(s.id, event), label: "League record",
        title: venue === "H" ? `Liverpool ${scored}–${conceded} ${opponent}` : `${opponent} ${conceded}–${scored} Liverpool`,
        excerpt: s.division + " · " + seasonLabel(s.id),
      };
    }));
  const result = selectAnniversary(today, games.reverse()).slice(0, 1);
  return selectAnniversary(today, [...dated, ...result]);
}
