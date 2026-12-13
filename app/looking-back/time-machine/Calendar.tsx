"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import type { Almanac } from "@/lib/content/time-machine";
import { outcome, gamePath, dateName, seasonName, summary } from "@/lib/league";
const months =
  "January February March April May June July August September October November December".split(" ");
const results = { W: "Won", D: "Drew", L: "Lost" };
export function Calendar({ games, year }: { games: Almanac["games"]; year: number }) {
  const [selected, set] = useState(0);
  const groups = months.map((month, i) => ({
    month,
    rows: games.filter((r) => Number(r.game[0].slice(5, 7)) === i + 1),
  }));
  useEffect(() => {
    function restore() {
      const hash = location.hash.match(/^#games-(\d{1,2})$/);
      const month = hash ? Number(hash[1]) : 0;
      set(
        month >= 1 && month <= 12 && games.some(({ game }) => +game[0].slice(5, 7) === month) ? month : 0,
      );
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, [games]);
  function choose(value: number) {
    set(value);
    history.replaceState(history.state, "", value ? "#games-" + value : "#games");
  }
  const rows = selected ? groups[selected - 1].rows : games;
  const stats = summary(rows.map((r) => r.game));
  return (
    <>
      <div className="tm-months" role="group" aria-label="Filter league results by month">
        {groups.map(({ month, rows }, i) => (
          <button
            key={month}
            disabled={!rows.length}
            aria-pressed={selected === i + 1}
            aria-label={month + ", " + rows.length + " league games"}
            id={"games-" + (i + 1)}
            onClick={() => choose(selected === i + 1 ? 0 : i + 1)}
          >
            <span>{month.slice(0, 3)}</span>
            <span className="tm-bars" aria-hidden="true">
              {rows.map(({ game: g }) => (
                <i key={g[0]} data-result={outcome(g)} />
              ))}
            </span>
          </button>
        ))}
      </div>
      <div className="tm-filter">
        <button aria-pressed={!selected} onClick={() => choose(0)}>
          All games
        </button>
        <p role="status">
          {selected ? months[selected - 1] : year} · {stats.played} played · {stats.wins} won ·{" "}
          {stats.draws} drawn · {stats.losses} lost
        </p>
      </div>
      <ol className="tm-fixtures">
        {rows.map(({ game: g, season }, i) => {
          const opponent = g[5] || g[1];
          return (
            <li key={g[0]}>
              {(!i || rows[i - 1].season !== season) && (
                <h3>
                  {seasonName(season)} <Link href={gamePath(season)}>Full league season ↗</Link>
                </h3>
              )}
              <Link href={gamePath(season, g[0])} prefetch={false} className="tm-match">
                <time dateTime={g[0]}>{dateName(g[0]).replace(/ \d{4}$/, "")}</time>
                <span>{g[2] === "H" ? "Liverpool" : opponent}</span>
                <strong>{g[2] === "H" ? g[3] + "–" + g[4] : g[4] + "–" + g[3]}</strong>
                <span>{g[2] === "H" ? opponent : "Liverpool"}</span>
                <b data-result={outcome(g)} aria-label={results[outcome(g)]}>
                  {outcome(g)}
                </b>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
