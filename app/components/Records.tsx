import { campaignTitle } from "@/lib/season-display";
import { earlySeasonReferences } from "@/lib/content/season-archive";
import { directoryNames } from "@/lib/content/directory";
import { getResultArchive } from "@/lib/content/league";
import { campaignAnchor, europeanCompetition } from "@/lib/content/europe";
import { gamePath } from "@/lib/league";
import { seasonOf } from "@/lib/content/related";
import Link from "next/link";
import {
  biographyNames,
  BIOGRAPHIES_PATH,
  getLiveMatchRevisited,
  MATCH_REVISITED_PATH,
} from "@/lib/content/history";
import {
  getSeasons,
  seasonLabel,
  SEASONS_PATH,
  getSeasonNames,
  leagueFinish,
  type LookingBackSeason,
} from "@/lib/content/seasons";
import { getTimeline } from "@/lib/content/timeline";

export function Career({ id, recommended = [] }: { id: string; recommended?: string[] }) {
  const modern = getSeasons()
    .reverse()
    .flatMap((s) => {
      const scorer = s.topScorers.find((p) => p.personId === id);
      const roles = [
        s.managerIds.includes(id) && "Manager",
        scorer && "Top scorer · " + scorer.goals + " goals",
        !scorer && s.keyPlayerIds.includes(id) && "Key player",
        s.transfers.in.some((t) => t.personId === id) && "Joined",
        s.transfers.out.some((t) => t.personId === id) && "Left",
      ].filter(Boolean);
      return roles.length ? [{ label: roles.join(" · "), season: s.season }] : [];
    });
  const rows = [...earlySeasonReferences(id), ...modern];
  const reports = getLiveMatchRevisited()
    .filter((m) => m.players?.includes(id) && !recommended.includes(MATCH_REVISITED_PATH + "/" + m.slug))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  const events = getTimeline().moments.filter(
    (m) => m.topic !== "Season" && !m.id.startsWith("story-") && m.reading.some((r) => r.href === BIOGRAPHIES_PATH + "/" + id),
  );
  if (!rows.length && !reports.length && !events.length) return null;
  // Preserve shared timeline links for early careers. Only pair biographies
  // credited together in more than one sourced timeline entry.
  const peers = new Map<string, string>();
  if (!modern.length && !reports.length) {
    const seen = new Set<string>();
    for (const event of events) {
      for (const { href, label } of event.reading) {
        if (!href.startsWith(BIOGRAPHIES_PATH + "/") || href === BIOGRAPHIES_PATH + "/" + id || recommended.includes(href)) continue;
        if (seen.has(href)) peers.set(href, label);
        seen.add(href);
      }
    }
  }
  return (
    <details className="career">
      <summary>
        In the Liverpool records{" "}
        <span>
          {rows.length ? rows.length + " " + (rows.length === 1 ? "season linked" : "seasons linked") : events.length ? "Timeline" : "Match Revisited"}
        </span>
      </summary>
      <p>Selected references in the archive.</p>
      {rows.map((r) => (
        <Link key={r.season} href={SEASONS_PATH + "/" + r.season}>
          <strong>{r.season < "1959-60" ? campaignTitle(r.season) : seasonLabel(r.season)}</strong>
          {r.label} →
        </Link>
      ))}
      {reports.map((r) => (
        <Link key={r.slug} href={MATCH_REVISITED_PATH + "/" + r.slug}>
          <strong>{r.eventDate.slice(0, 4)}</strong>
          {r.title} →
        </Link>
      ))}
      {[...peers].map(([href, label]) => (
        <Link key={href} href={href}><strong>Shared timeline</strong>{label} · Biography →</Link>
      ))}
      {events.map((r) => (
        <Link key={r.id} href={"/looking-back/timeline#" + r.id}>
          <strong>{r.date}</strong>
          {r.title} →
        </Link>
      ))}
    </details>
  );
}

export function Fixture({
  score,
  slug,
  competition,
  eventDate,
  opponent,
  day,
  profileIds,
  season,
}: {
  score: string;
  slug: string;
  competition: string;
  eventDate: string;
  opponent: string;
  day: string;
  profileIds: string[];
  season?: LookingBackSeason;
}) {
  const biographies = biographyNames();
  const { names } = directoryNames();
  const profiles = [...new Set(profileIds)].filter(
    id => biographies.has(id) || names.has(id),
  );
  const id = seasonOf(eventDate);
  const { seasons, reports } = getResultArchive();
  const fixture = reports[eventDate]?.href === MATCH_REVISITED_PATH + "/" + slug
    ? seasons.find(s => s.id === id)?.games.find(game => game[0] === eventDate)
    : undefined;
  const cup = europeanCompetition(competition);
  const campaign = cup && season?.competitions.some(c => c.kind === "europe" && c.competitionId === cup)
    ? "/looking-back/europe#" + campaignAnchor(id, cup) : undefined;
  const [result, ...rest] = score.split(" ");
  return (
    <aside className="scorecard">
      <small>{day}{fixture && (fixture[2] === "A" ? " · Away" : " · Home")}</small>
      <div>
        <span>Liverpool</span>
        <strong>{result}</strong>
        <span>{opponent}</span>
      </div>
      {rest.length > 0 && <p>{rest.join(" ")}</p>}
      <footer>
        {season && <Link href={SEASONS_PATH + "/" + season.season}>{seasonLabel(season.season)} season</Link>}
        {/* Use native navigation so a previous results fragment cannot be restored over the new target. */}
        {fixture && <a href={gamePath(id, eventDate)}>League result</a>}
        {campaign && <a href={campaign}>European campaign</a>}
        {profiles.map((id) => (
          <Link
            key={id}
            href={biographies.has(id) ? BIOGRAPHIES_PATH + "/" + id : "/players#" + id}
            aria-label={biographies.has(id) ? biographies.get(id) + " biography" : names.get(id) + " in the player directory"}
          >
            {biographies.get(id) ?? names.get(id)}
          </Link>
        ))}
      </footer>
    </aside>
  );
}
export function RecordStrip({ rows, index }: { rows: LookingBackSeason[]; index: number }) {
  const season = rows[index],
    names = getSeasonNames();
  const start = Math.min(Math.max(index - 5, 0), Math.max(0, rows.length - 11));
  const range = rows.slice(start, start + 11).reverse();
  return (
    <div className="form-strip">
      <p>
        League finishes <span>Position in each division</span>
      </p>
      <div>
        {range.map((s) => (
          <Link
            key={s.season}
            aria-current={s === season ? "page" : undefined}
            href={SEASONS_PATH + "/" + s.season}
            title={
              seasonLabel(s.season) +
              " · " +
              names[s.league.competitionId] +
              " · " +
              leagueFinish(s.league.position)
            }
          >
            <span style={{ height: 14 + (22 - s.league.position) * 3 }}>
              <b>{s.league.position}</b>
            </span>
            <small>{s.season.slice(2, 4)}</small>
            <span className="sr-only">
              {seasonLabel(s.season)} · {names[s.league.competitionId]}
            </span>
          </Link>
        ))}
      </div>
      <footer>
        {seasonLabel(range[0].season)} to {seasonLabel(range.at(-1)!.season)}
      </footer>
    </div>
  );
}
