import fs from "node:fs";
import { getSeason, getSeasonNames } from "../content/seasons.ts";
import { getSeasonMap, SeasonMapGamesSchema } from "../content/season-map.ts";
import { leagueGames } from "../content/league.ts";
import {
  getLiveBiographies,
  getLiveSeriesParts,
  getLiveMatchRevisited,
} from "../content/history.ts";
import { directoryNames } from "../content/directory.ts";
import ties from "../content/europe-ties.json" with { type: "json" };
import { loadPack } from "./pack.ts";
import type { Game, Entry, Pack } from "./model.ts";

export { exhibitionEnabled } from "./published.ts";
export function fixtures(id: string): Game[] {
  const map = getSeasonMap(id, process.cwd(), new Date(), {
    VERCEL_ENV: "production",
  });
  if (!map) throw Error("Missing season map");
  const raw = SeasonMapGamesSchema.parse(
    JSON.parse(
      fs.readFileSync(
        "content/looking-back/season-maps/" + id + "/games.json",
        "utf8",
      ),
    ),
  );
  const schedule = leagueGames(id);
  const league = raw.filter((r) => r.competition === "League");
  if (
    schedule.length !== league.length ||
    league.some((g, i) => {
      const [day, team, venue, gf, ga] = schedule[i];
      return (
        day !== g.date ||
        team !== g.opponent ||
        venue !== g.venue ||
        gf !== g.lfc ||
        ga !== g.opp
      );
    })
  )
    throw Error("Resolve league schedule differences before display");
  return map.games.map((m, i) => {
    const r = raw[i],
      { x, y } = map.stops[m.stop];
    return {
      ...m,
      writeUp: undefined,
      iso: r.date,
      cup: r.competition,
      round: r.round,
      opponent: r.opponent,
      venue: r.venue,
      city: r.city,
      gf: r.lfc,
      ga: r.opp,
      position: r.lfc_league_pos,
      x,
      y,
    };
  });
}
// A chronological request receives no future results or retrospective text, even in page data.
export function through(games: Game[], requested: string) {
  const n = Number(requested);
  return games
    .slice(0, Number.isInteger(n) && n > 0 && n <= games.length ? n : 1)
    .map((g) => ({
      number: g.number,
      date: g.date,
      shortDate: g.shortDate,
      month: g.month,
      competition: g.competition,
      fixture: g.fixture,
      ground: g.ground,
      scorers: g.scorers,
      attendance: g.attendance,
      leaguePosition: g.leaguePosition,
      stop: g.stop,
      iso: g.iso,
      cup: g.cup,
      round: g.round,
      opponent: g.opponent,
      venue: g.venue,
      city: g.city,
      gf: g.gf,
      ga: g.ga,
      position: g.position,
      x: g.x,
      y: g.y,
      key: false,
    }));
}

export function collection(id: string, games: Game[], reading = "", room = "") {
  const season = getSeason(id)!;
  const names = getSeasonNames();
  const pack = loadPack(id);
  const sources = [
    ...pack.sources,
    ...season.sources.map(({ id, label, url }) => ({
      id: "lb-" + id,
      label,
      url,
    })),
  ];
  const chapters: Entry[] = [];
  const base = {
    kind: "chapter" as const,
    related: [],
    images: [],
    sources: [],
    games: [],
    people: [],
  };
  const part = getLiveSeriesParts().find(
    (x) => x.season === id && x.seriesSlug === "the-paisley-era",
  );
  if (part)
    chapters.push({
      ...base,
      id: "lb-" + part.slug,
      title: part.title,
      body: part.body,
      intro: part.excerpt,
      published: part.date,
      people: part.players ?? [],
      games: games
        .filter((g) =>
          ["1977-05-21", "1977-05-25", "1977-03-16", "1977-03-02"].includes(
            g.iso,
          ),
        )
        .map((g) => g.number),
      category: "The Paisley Era",
      canonical: "/looking-back/series/" + part.seriesSlug + "/" + part.slug,
    });
  for (const m of getLiveMatchRevisited().sort((a, b) =>
    a.eventDate.localeCompare(b.eventDate),
  )) {
    const g = games.find((g) => g.iso === m.eventDate);
    if (!g) continue;
    if (g.fixtureSource)
      sources.push({
        id: "lb-game-" + g.number,
        label: "Fixture record · " + g.date,
        url: g.fixtureSource,
      });
    chapters.push({
      ...base,
      id: "lb-" + m.slug,
      title: m.headline ?? m.title,
      body: m.body,
      intro: m.excerpt,
      date: m.eventDate,
      published: m.date,
      people: m.players ?? [],
      games: games
        .filter(
          (row) =>
            row === g ||
            row.article?.href === "/looking-back/match-revisited/" + m.slug,
        )
        .map((row) => row.number),
      sources: g.fixtureSource ? ["lb-game-" + g.number] : [],
      category: "Match Revisited",
      canonical: "/looking-back/match-revisited/" + m.slug,
    });
  }
  // Once supplied, the documentary sets its own order. Existing articles remain linked reading.
  const entries = [
    ...pack.entries,
    ...chapters.map((c) =>
      pack.entries.some((e) => e.kind === "chapter")
        ? { ...c, kind: "perspective" as const }
        : c,
    ),
  ];
  const bios = getLiveBiographies(),
    players = directoryNames().names;
  const people = [
    ...new Set([
      ...season.managerIds,
      ...season.keyPlayerIds,
      ...season.transfers.in.map((t) => t.personId),
      ...season.transfers.out.map((t) => t.personId),
      ...entries.flatMap((e) => e.people),
    ]),
  ].map((key) => {
    const bio = bios.find((b) => b.slug === key),
      player = players.get(key);
    names[key] ??= player ?? bio?.title.split(":")[0] ?? key;
    return {
      squad:
        season.managerIds.includes(key) ||
        season.keyPlayerIds.includes(key) ||
        entries.some((e) => e.kind === "profile" && e.people.includes(key)),
      id: key,
      name: names[key],
      role: season.managerIds.includes(key) ? "Manager" : bio?.role,
      bio: bio ? "/looking-back/biographies/" + key : undefined,
      player: player ? "/players#" + key : undefined,
      goals: season.topScorers.find((t) => t.personId === key)?.goals,
    };
  });
  const rounds = ties
    .filter((t) => t.season === id)
    .map((t) => {
      const legs = t.legs.map((l) =>
        games.find(
          (g) => g.iso === l.date && g.gf + "-" + g.ga === l.liverpoolFirst,
        ),
      );
      if (legs.some((l) => !l)) throw Error("European leg mismatch");
      return {
        opponent: t.opponent,
        games: legs.map((g) => g!.number),
        aggregate: t.aggregate,
        source: t.source,
      };
    });
  const feature = entries.find(
    (e) =>
      e.images.length &&
      ((room === "museum" && e.kind === "object") ||
        (room === "city" && e.kind === "city")),
  );
  const { overview, events, transfers, competitions } = season;
  return {
    id,
    overview,
    events,
    transfers,
    competitions,
    names: Object.fromEntries([
      ...people.map((p) => [p.id, p.name]),
      ...competitions.map((r) => [r.competitionId, names[r.competitionId]]),
    ]),
    people,
    rounds,
    pack: {
      entries: entries.map((e) =>
        e.id === reading
          ? e
          : {
              ...e,
              body: "",
              images: e === feature ? e.images : [],
              audio: undefined,
              intro: e.category === "Guide" ? e.body : undefined,
            },
      ),
      sources: room === "museum" ? sources : sources.filter(s => s.id.startsWith("lb-") || entries.find(e => e.id === reading)?.sources.includes(s.id)),
    } as Pack,
  };
}
export type Collection = ReturnType<typeof collection>;
