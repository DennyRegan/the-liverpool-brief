"use client";
import { useState, useEffect, useMemo } from "react";
import { competitionOptions, matchesCompetition } from "@/lib/finder-competition";
import Link from "next/link";
import { dateName, gamePath, summary, type SeasonGames } from "@/lib/league";
import { emptyFilters, finderFilters, fold } from "@/lib/library-search";
import type { finderMatches } from "@/lib/content/finder";
import { ReturnToReading } from "@/app/components/ReturnToReading";
function selectItems(values: string[]) {
  return [...new Set(values)].sort().map((v) => <option key={v}>{v}</option>);
}
export function Finder({ rows, reports, campaign }: ReturnType<typeof finderMatches>) {
  const [restored, ready] = useState(false);
  const [q, set] = useState(emptyFilters);
  const [limit, more] = useState(25);
  const [back, setBack] = useState("");
  useEffect(() => {
    function restore() {
      const params = new URLSearchParams(location.search);
      const filters = finderFilters(params);
      if (
        filters.score &&
        !rows.some((m) => m.score.split(" ")[0] === filters.score)
      ) {
        filters.club = [filters.club, filters.score].filter(Boolean).join(" ");
        filters.score = "";
      }
      set(filters);
      more(
        Math.min(rows.length, Math.max(25, Number(params.get("count")) || 25)),
      );
      const previous = new URLSearchParams();
      for (const key of ["q", "kind", "exact", "show"]) {
        const value = params.get(key);
        if (value) previous.set(key, value);
      }
      setBack(previous.toString());
      ready(true);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [rows]);

  function update(filters: typeof q, count = 25) {
    const url = new URL(location.href);
    url.searchParams.set("filters", "1");
    for (const [key, value] of Object.entries(filters)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (count > 25) url.searchParams.set("count", String(count));
    else url.searchParams.delete("count");
    history.replaceState(null, "", url);
    set(filters);
    more(count);
  }
  const names = useMemo(
    () => rows.map((m) => fold(m.club + " " + m.alias)),
    [rows],
  );
  const opponent = fold(q.club);
  const field = (k: keyof typeof q) => ({
    value: q[k],
    onChange: (e: { target: { value: string } }) => {
      update({ ...q, [k]: e.target.value });
    },
  });
  const found = rows.filter(
    (m, i) =>
      (!q.club || names[i].includes(opponent)) &&
      (!q.score || m.score.split(" ")[0] === q.score) &&
      matchesCompetition(q.competition, m.competition) &&
      (!q.venue || q.venue === m.venue) &&
      (!q.from || m.date >= q.from) &&
      (!q.until || m.date <= q.until),
  );
  return (
    <>
      {restored && <ReturnToReading />}
      {campaign && (
        <div className="finder-season">
          <p>The {campaign.year} museum covers all {campaign.count} competitive matches, including individual legs and replays.</p>
          <button type="button" onClick={() => {
            update({ ...emptyFilters, from: campaign.from, until: campaign.until }, campaign.count);
            requestAnimationFrame(() => document.getElementById("finder-count")?.focus());
          }}>Browse {campaign.year} →</button>
        </div>
      )}
      {back && (
        <p>
          <a href={"/library/research?" + back}>← Back to site search</a>
        </p>
      )}
      <form className="filters" onSubmit={(e) => e.preventDefault()}>
        <label className="finder-opponent">
          Opponent
          <input type="search" placeholder="e.g. Everton" {...field("club")} />
        </label>
        <label>
          Score
          <select {...field("score")}>
            <option value="">All scores</option>
            {selectItems(rows.map((m) => m.score.split(" ")[0]))}
          </select>
        </label>
        <label>
          Venue
          <select {...field("venue")}>
            <option value="">Anywhere</option>
            <option value="H">Home</option>
            <option value="A">Away</option>
            <option value="N">Neutral</option>
          </select>
        </label>
        <label className="finder-competition">
          Competition
          <select {...field("competition")}>
            <option value="">All competitions</option>
            {competitionOptions(rows.map((m) => m.competition)).map(label => (
              <option key={label}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          From
          <input type="date" {...field("from")} />
        </label>
        <label>
          Through
          <input type="date" {...field("until")} />
        </label>
      </form>
      <div className="toolbar">
        <strong id="finder-count" role="status" tabIndex={-1}>
          {q.until && q.from > q.until
            ? "Check the date range"
            : found.length + " " + (found.length === 1 ? "match" : "matches")}
        </strong>
        <button onClick={() => update(emptyFilters)}>Clear filters</button>
      </div>
      {!found.length && !(q.until && q.from > q.until) && (
        <p>
          No matches in the available records with these
          filters.{" "}
          {q.club && (
            <a href={"/library/research?q=" + encodeURIComponent(q.club)}>
              Search all collections for “{q.club}” →
            </a>
          )}
        </p>
      )}
      {found.slice(0, limit).map((m) => (
        <div className="ledger" key={m.date}>
          <span>
            {dateName(m.date)} · {m.reportCompetition ?? m.museumStage ?? m.competition}
          </span>
          <a data-reading-link="" id={`match-${m.date}`} href={m.href}>
            {m.museumStage && <small>Museum · </small>}{m.reportCompetition && <small>Match Revisited · </small>}Liverpool {m.score} {m.alias || m.club}{" "}
            {m.venue && "(" + m.venue + ")"} →
          </a>
          {reports[m.date] && (
            <a data-reading-link="" id={`reading-${m.date}`} href={reports[m.date].href}>{reports[m.date].kind} · {reports[m.date].title} →</a>
          )}
          {m.museum && (
            <a data-reading-link="" id={`museum-${m.date}`} href={m.museum} aria-label={`Museum match record, ${dateName(m.date)}, ${m.club}`}>Museum match record →</a>
          )}
        </div>
      ))}
      {found.length > limit && (
        <button onClick={() => {
          const next = found[limit];
          update(q, limit + 25);
          requestAnimationFrame(() => document.getElementById("match-"+next.date)?.focus());
        }}>More matches ↓</button>
      )}
    </>
  );
}
export function Lifetime({
  seasons,
  today,
}: {
  seasons: SeasonGames[];
  today: string;
}) {
  const [day, set] = useState("");
  const all = seasons.flatMap((s) => s.games.map((g) => ({ id: s.id, g })));
  const valid = day && day <= today;
  const games = valid ? all.filter((f) => f.g[0] >= day) : [];
  const first = games[0],
    last = all.at(-1)!;
  const stats = summary(games.map((f) => f.g));
  function downloadRecord() {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 900;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#811725";
    ctx.fillRect(0, 0, 1200, 900);
    ctx.strokeStyle = "#e7c796";
    ctx.lineWidth = 3;
    ctx.strokeRect(35, 35, 1130, 830);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff6e1";
    ctx.font = "bold 72px Georgia";
    ctx.fillText("My Liverpool lifetime", 600, 165);
    ctx.font = "30px Arial";
    ctx.fillText(
      "LEAGUE RECORD   /   THROUGH " + dateName(last.g[0]).toUpperCase(),
      600,
      235,
    );
    ctx.font = "bold 145px Georgia";
    ctx.fillText(stats.played.toLocaleString("en-GB"), 600, 410);
    ctx.font = "italic 50px Georgia";
    ctx.fillText("league matches", 600, 480);
    ctx.font = "bold 42px Georgia";
    ctx.fillText(
      stats.wins +
        " wins   ·   " +
        stats.draws +
        " draws   ·   " +
        stats.losses +
        " defeats",
      600,
      600,
    );
    ctx.font = "36px Georgia";
    ctx.fillText(
      stats.scored + " goals scored   ·   " + stats.clean + " clean sheets",
      600,
      672,
    );
    ctx.font = "24px Arial";
    ctx.fillText("THE LIVERPOOL BRIEF    /    theliverpoolbrief.com", 600, 776);
    ctx.font = "19px Arial";
    ctx.fillText(
      "Calculated from Sean Elvidge’s English Football League Data · CC BY 4.0 · theliverpoolbrief.com/league-credits.txt",
      600,
      826,
      1080,
    );
    const a = document.createElement("a");
    a.href = canvas.toDataURL();
    a.download = "my-liverpool-record.png";
    a.click();
  }
  const birthdays = games.filter((f) => f.g[0].slice(5) === day.slice(5));
  function row({ id, g }: typeof last) {
    return (
      <Link className="ledger" key={g[0]} href={gamePath(id, g[0])}>
        <span>
          {dateName(g[0])} · {g[2] === "H" ? "Home" : "Away"}
        </span>
        Liverpool {g[3]}–{g[4]} {g[5] || g[1]} →
      </Link>
    );
  }
  return (
    <>
      <div className="lifetime-form">
        <div>
          <label>
            Date of birth
            <input
              type="date"
              max={today}
              value={day}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <p>
            Your date stays in this tab. Results cover {dateName(all[0].g[0])}{" "}
            to {dateName(last.g[0])}.
          </p>
          {day && !first && (
            <p role="alert">
              {valid
                ? "No completed league season in the book since that date."
                : "Choose today or earlier."}
            </p>
          )}
          {first && (
            <>
              <h2>{stats.played.toLocaleString("en-GB")} league games</h2>
              <p role="status">
                {stats.wins} wins · {stats.draws} draws · {stats.losses} defeats
              </p>
              <p>
                {stats.scored} goals scored · {stats.clean} clean sheets
              </p>
              <p>Longest unbeaten run · {stats.best} games</p>
              <button onClick={downloadRecord}>
                Download record without birth date ↓
              </button>
            </>
          )}
        </div>
      </div>
      {first && (
        <>
          <h2>First recorded game on or after your date</h2>
          {row(first)}
          <Link
            className="ledger"
            href={
              "/looking-back/your-years#" +
              (first.id < "1959-60" ? "1959-60" : first.id)
            }
          >
            Managers and honours from{" "}
            {(first.id < "1959-60" ? "1959-60" : first.id).replace("-", "–")} ·
            whole seasons →
          </Link>
          <h2>On your birthday</h2>
          {birthdays.length ? (
            birthdays.map(row)
          ) : (
            <p>No league games on this date in your range.</p>
          )}
        </>
      )}
    </>
  );
}
