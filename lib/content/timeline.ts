import { z } from "zod";
import titles from "../../content/timeline/headlines.json" with { type: "json" };
import archive from "../../content/timeline/milestones.json" with { type: "json" };
import references from "../../content/timeline/sources.json" with { type: "json" };
import results from "../../content/timeline/results.json" with { type: "json" };
import early from "../../content/timeline/early-league.json" with { type: "json" };
import {
  getLiveMatchRevisited,
  biographyNames,
  MATCH_REVISITED_PATH,
  BIOGRAPHIES_PATH,
} from "./history.ts";
import { getLiveLookingBack, LOOKING_BACK_PATH } from "./looking-back.ts";
import { coversSeason, getConnectedPieces, seasonOf } from "./related.ts";
import { getSeasonNames, getSeasons, leagueFinish, SeasonIdSchema, SEASONS_PATH } from "./seasons.ts";
import { getSeasonMapSeasons, seasonMapPath } from "./season-map.ts";
import { getLondonToday } from "./homepage.ts";

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const headlines = z.record(SeasonIdSchema, z.string().min(1)).parse(titles);
const sources = z.record(id, z.url({ protocol: /^https$/ })).parse(references);
const matchSources = z.record(z.iso.date(), z.url({ protocol: /^https$/ })).parse(results);
const milestone = z
  .object({
    id,
    topic: z.enum(["People", "League", "Anfield", "Women", "Club", "Cup", "Europe", "Remembrance", "Match"]),
    title: z.string().min(1),
    text: z.string().min(1),
    sources: z.array(id).min(1),
    people: z.array(id).optional(),
    season: SeasonIdSchema.optional(),
    when: z.union([z.iso.date(), z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/)]).optional(),
  })
  .strict()
  .refine((x) => Boolean(x.season) !== Boolean(x.when), "Use either a season or an event date");

type Destination = { label: string; href: string };
export type Moment = {
  id: string;
  year: number;
  date: string;
  title: string;
  text: string;
  topic: string;
  season?: string;
  reading: Destination[];
  sources: Destination[];
  match?: string;
};
export type Campaign = {
  season: string;
  division: string;
  position: number;
  source: string;
  manager?: string;
  scorer?: string;
  honours?: string[];
  href?: string;
};
const yearOf = (season: string) => Number(season.slice(0, 4)) + 1;
const label = (season: string) => season.replace("-", "–");
function calendar(date: string) {
  if (date.length === 4) return date;
  return new Date((date.length === 7 ? date + "-01" : date) + "T12:00Z").toLocaleDateString("en-GB", {
    day: date.length === 10 ? "numeric" : undefined,
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
function cite(href: string): Destination {
  const host = new URL(href).hostname.replace(/^www\./, "");
  return {
    href,
    label:
      (
        {
          "liverpoolfc.com": "Liverpool FC",
          "lfchistory.net": "LFChistory",
          "fchd.info": "Football Club History Database",
          "theguardian.com": "The Guardian",
        } as Record<string, string>
      )[host] ?? host,
  };
}

export function getTimeline(now = new Date()) {
  const today = getLondonToday(now);
  const records = getSeasons().filter((s) => yearOf(s.season) + "-06-01" <= today);
  const names = getSeasonNames();
  const biographies = biographyNames(now);
  const people = (ids: string[]) =>
    Array.from(new Set(ids))
      .filter((p) => biographies.has(p))
      .map((p) => ({
        label: biographies.get(p)!,
        href: BIOGRAPHIES_PATH + "/" + p,
      }));
  const pieces = getConnectedPieces(now).filter((p) => p.history);
  const maps = new Set(getSeasonMapSeasons());
  const league: Campaign[] = z
    .array(
      z
        .object({
          season: SeasonIdSchema,
          division: z.enum(["Lancashire League", "First Division", "Second Division"]),
          position: z.number().int().min(1).max(22),
        })
        .strict(),
    )
    .parse(early)
    // A published full season supersedes its earlier summary.
    .filter(row => !records.some(s => s.season === row.season))
    .map((row) => ({ ...row, source: sources.record }));
  const entries: { item: Moment; order: string }[] = [];
  // Ordering keys never double as event dates. Season recaps close their campaign.
  function insert(item: Moment, order: string) {
    entries.push({ item, order });
  }
  for (const m of z.array(milestone).parse(archive)) {
    if (m.season && yearOf(m.season) + "-06-01" > today) continue;
    if (m.when && (m.when.length === 4 ? m.when + "-07" : m.when) > today) continue;
    const year = m.season ? yearOf(m.season) : Number(m.when!.slice(0, 4));
    const season =
      m.season ??
      (m.when?.length === 10 && m.when >= "1892-07-01" && !["Women", "Remembrance"].includes(m.topic)
        ? seasonOf(m.when)
        : undefined);
    insert(
      {
        id: m.id,
        year,
        season,
        date: m.season ? label(m.season) : calendar(m.when!),
        title: m.title,
        text: m.text,
        topic: m.topic,
        reading: people(m.people ?? []),
        sources: m.sources.map((key) => {
          if (!sources[key]) throw Error("Unknown timeline reference " + key);
          return cite(sources[key]);
        }),
      },
      m.season ? year + "-06~" : m.when!.length === 4 ? year + "-07" : m.when!,
    );
  }
  for (const s of records) {
    const season = s.season,
      year = yearOf(season),
      href = SEASONS_PATH + "/" + season;
    const division = names[s.league.competitionId];
    const manager = s.managerIds.map((i) => names[i]).join(" / ");
    const scorer = s.topScorers.map((p) => names[p.personId] + " (" + p.goals + ")").join(", ");
    const honours = s.trophyIds.map((i) => names[i]);
    league.push({
      season,
      href,
      division,
      manager,
      scorer,
      honours,
      position: s.league.position,
      source: href + "#sources",
    });
    const reading = pieces.filter((p) => coversSeason(p, season)).map((p) => ({ label: p.title, href: p.href }));
    if (maps.has(season))
      reading.unshift({ label: "Travel the season on the map", href: seasonMapPath(season) });
    reading.push(...people([...s.managerIds, ...s.topScorers.map((p) => p.personId)]));
    const recap = s.overview[["1984-85", "1988-89", "2025-26"].includes(season) ? 1 : 0] ?? s.overview[0];
    insert(
      {
        id: season,
        season,
        year,
        date: label(season),
        topic: "Season",
        title:
          headlines[season] ??
          (honours.length ? honours.join(" · ") : leagueFinish(s.league.position) + " in the " + division),
        text: recap,
        reading,
        sources: [{ label: "Season record and sources", href: href + "#sources" }],
      },
      year + "-06~",
    );
    for (const event of s.events) {
      if (event.date && event.date > today) continue;
      const links = event.sourceIds.map((sourceId) => s.sources.find((r) => r.id === sourceId)!);
      const topic = event.competitionIds?.some((c) =>
        s.competitions.some((k) => k.kind === "europe" && k.competitionId === c),
      )
        ? "Europe"
        : event.personIds?.length
          ? "People"
          : "Club";
      insert(
        {
          id: season + "-" + event.id,
          year: event.date ? Number(event.date.slice(0, 4)) : year,
          season,
          date: event.date ? calendar(event.date) : label(season) + " · date uncertain",
          title: event.title,
          text: event.detail,
          topic,
          reading: people(event.personIds ?? []),
          sources: links.map((r) => ({ label: r.label, href: r.url })),
        },
        event.date ?? year + "-06-30~",
      );
    }
  }
  // A report and a recorded fixture share a stop. A date alone never joins a non-match milestone.
  const overlaps: Record<string, string> = {
    "what-stubbins-asked-of-priday": "wolves",
    "the-point-shankly-still-needed": "1972-73-title-clinched-1973",
    "liverpools-first-fa-cup-and-gerry-byrnes-broken-collarbone": "1964-65-first-fa-cup",
    "the-night-shankly-sent-the-cup-out-first": "1964-65-inter-anfield",
    "liverpool-tsv-munich-8-0-1967": "1967-68-tsv-munich-eight-1967",
    "shanklys-last-final": "1973-74-fa-cup-final-1974",
    "supersubs-night-against-saint-etienne": "1976-77-saint-etienne-1977",
    "four-days-from-wembley-to-rome": "1976-77-rome-1977",
    "dalglish-keeps-the-european-cup": "1977-78-wembley-1978",
    "rush-scores-four-everton-1982": "1982-83-everton-away",
  };
  const matches = getLiveMatchRevisited(now).map((m) => ({
    ...m,
    href: MATCH_REVISITED_PATH + "/" + m.slug,
  }));
  const days = getLiveLookingBack(now).map((m) => ({ ...m, href: LOOKING_BACK_PATH + "/" + m.slug }));
  for (const piece of [...matches, ...days]) {
    if (piece.eventDate > today) continue;
    const date = piece.eventDate,
      season = seasonOf(date),
      match = "competition" in piece;
    const existing = entries.find(
      (e) => e.order === date && e.item.id === overlaps[piece.slug] && e.item.season === season,
    );
    const link = { href: piece.href, label: piece.title };
    const score = match ? "Liverpool " + piece.scoreline + " " + piece.opponent : undefined;
    if (existing) {
      existing.item.reading.unshift(link);
      for (const person of people(piece.players ?? [])) {
        if (!existing.item.reading.some((r) => r.href === person.href)) existing.item.reading.push(person);
      }
      if (score) {
        existing.item.match = score;
        if (matchSources[date] && !existing.item.sources.some((s) => s.href === matchSources[date]))
          existing.item.sources.push(cite(matchSources[date]));
      }
      continue;
    }
    insert(
      {
        id: "story-" + piece.slug,
        season,
        year: Number(date.slice(0, 4)),
        date: calendar(date),
        title: piece.title,
        text: piece.excerpt,
        topic: match
          ? /European|Champions League|UEFA|Europa/.test(piece.competition)
            ? "Europe"
            : "Match"
          : "On This Day",
        match: score,
        reading: [link, ...people(piece.players ?? [])],
        sources:
          match && matchSources[date]
            ? [cite(matchSources[date])]
            : [{ label: "The Liverpool Brief", href: piece.href }],
      },
      date,
    );
  }
  league.sort((a, b) => a.season.localeCompare(b.season));
  const moments = entries.sort((a, b) => a.order.localeCompare(b.order)).map((e) => e.item);
  if (
    new Set(moments.map((m) => m.id)).size !== moments.length ||
    new Set(league.map((s) => s.season)).size !== league.length
  )
    throw Error("Duplicate timeline entry or season");
  return { moments, league };
}
