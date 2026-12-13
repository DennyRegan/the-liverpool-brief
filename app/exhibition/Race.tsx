"use client";

import { useState, useSyncExternalStore } from "react";
import { LeagueCredit } from "@/app/components/LeagueCredit";
import { dateName, seasonName } from "@/lib/league";
import type { Game, Go } from "@/lib/exhibition/model";
import {
  progression,
  checkedTable,
  type Snapshot,
} from "@/lib/exhibition/race";
import "./race.css";

function subscribe(fn: () => void) {
  window.addEventListener("hashchange", fn);
  window.addEventListener("race-date", fn);
  return () => {
    window.removeEventListener("hashchange", fn);
    window.removeEventListener("race-date", fn);
  };
}

type Rows = ReturnType<typeof progression>;

function Plot({ rows, rank = false }: { rows: Rows; rank?: boolean }) {
  const values = rows.map(({ game, points }) =>
    rank ? game.position : points,
  );
  const max = rank
    ? Math.max(2, ...values.map((v) => v ?? 0))
    : Math.max(5, Math.ceil((rows.at(-1)?.points ?? 0) / 5) * 5);
  const y = (n: number) =>
    rank ? ((n - 1) / (max - 1)) * 100 : (1 - n / max) * 100;
  const x = (i: number) =>
    rows.length === 1 ? 50 : (100 * i) / (rows.length - 1);
  const path = values
    .map((v, i) =>
      v == null ? "" : (values[i - 1] == null ? "M" : "L") + x(i) + "," + y(v),
    )
    .join(" ");
  return (
    <div className="race-plot">
      <p>{rank ? "League position" : "Points"}</p>
      <div className="race-sheet">
        {[rank ? 1 : max, Math.ceil(max / 2), rank ? max : 0]
          .filter((v, i, a) => a.indexOf(v) === i)
          .map((t) => (
            <div key={t} className="race-grid" style={{ top: y(t) + "%" }}>
              <span>{t}</span>
            </div>
          ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {values.map((v, i) => (
          <span
            key={i}
            className={v == null ? "race-gap" : "race-mark"}
            style={{ left: x(i) + "%", top: v == null ? "50%" : y(v) + "%" }}
          >
            {v == null ? "?" : null}
          </span>
        ))}
      </div>
    </div>
  );
}

function Standings({
  table,
}: {
  table: NonNullable<ReturnType<typeof checkedTable>>;
}) {
  const rivals = table.clubs.filter((c) => c.club !== "Liverpool");
  const [club, choose] = useState(rivals[0].club);
  const rival = rivals.find((c) => c.club === club) ?? rivals[0];
  return (
    <div className="race-standings">
      <h2>League table</h2>
      <label>
        Compare with Liverpool{" "}
        <select value={rival.club} onChange={(e) => choose(e.target.value)}>
          {rivals.map((c) => (
            <option key={c.club}>{c.club}</option>
          ))}
        </select>
      </label>
      <p role="status">
        {rival.inHand === 0
          ? "Level on games played"
          : (rival.inHand > 0 ? rival.club : "Liverpool") +
            " · " +
            Math.abs(rival.inHand) +
            " " +
            (Math.abs(rival.inHand) === 1 ? "game" : "games") +
            " in hand"}
      </p>
      <table className="race-clubs">
        <caption>{dateName(table.date)}</caption>
        <thead>
          <tr>
            <th scope="col">Club</th>
            <th scope="col">Played</th>
            <th scope="col">Left</th>
            <th scope="col">Points</th>
          </tr>
        </thead>
        <tbody>
          {table.clubs.map((c, i) => (
            <tr
              data-compare={c.club === "Liverpool" || c.club === rival.club}
              key={c.club}
            >
              <th scope="row">
                {i + 1}. {c.club}
              </th>
              <td>{c.played}</td>
              <td>{c.remaining}</td>
              <td>{c.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        <a href={table.source}>Table source</a> ·{" "}
        <a href={table.rulesSource}>Competition rules</a>
      </p>
      {table.permutations?.length ? (
        <>
          <h2>Championship permutations</h2>
          {table.permutations.map((p, i) => (
            <p key={i}>
              {p.text} <a href={p.source}>Source</a>
            </p>
          ))}
        </>
      ) : null}
    </div>
  );
}

export function Race({
  games,
  season,
  go,
  totalGames,
  standings = [],
}: {
  games: Game[];
  season: string;
  go: Go;
  totalGames: number;
  standings?: Snapshot[];
}) {
  const date = useSyncExternalStore(
    subscribe,
    () => /^#league-(\d{4}-\d{2}-\d{2})$/.exec(location.hash)?.[1] ?? "",
    () => "",
  );
  const all = progression(games, season);
  const index = all.findIndex((r) => r.game.iso === date);
  const rows = index === -1 ? all : all.slice(0, index + 1);
  const current = rows.at(-1);
  if (!current)
    return (
      <div className="race">
        <h1 className="ex-title">The championship race</h1>
        <p>No league results available at this date.</p>
      </div>
    );
  const { played, game, points } = current;
  const snapshots = standings.filter((t) => t?.date === game.iso);
  const table =
    snapshots.length === 1
      ? checkedTable(
          snapshots[0],
          season,
          rows.map((r) => r.game),
          totalGames,
        )
      : undefined;
  function select(played: number) {
    const item = all[played - 1];
    if (!item) return;
    history.replaceState(history.state, "", "#league-" + item.game.iso);
    window.dispatchEvent(new Event("race-date"));
  }
  return (
    <div className="race">
      <h1 className="ex-title">The championship race</h1>
      <div className="race-work">
        <div className="race-summary">
          <label>
            Liverpool · {seasonName(season)}
            <select
              value={played}
              aria-label={`Liverpool · ${seasonName(season)} · League match date`}
              onChange={(e) => select(+e.target.value)}
            >
              {all.map((r) => (
                <option value={r.played} key={r.game.iso}>
                  {dateName(r.game.iso)}
                </option>
              ))}
            </select>
          </label>
          <div aria-live="polite" aria-atomic="true">
            <button
              type="button"
              className="race-game"
              onClick={() => go("match", String(game.number))}
            >
              {game.fixture} →
            </button>
            <dl>
              <div>
                <dt>Points</dt>
                <dd>{points}</dd>
              </div>
              <div>
                <dt>Position</dt>
                <dd
                  className={game.leaguePosition ? undefined : "race-unknown"}
                >
                  {game.leaguePosition ?? "Unknown"}
                </dd>
              </div>
              <div>
                <dt>Played</dt>
                <dd>{played}</dd>
              </div>
              <div>
                <dt>Remaining</dt>
                <dd>{totalGames - played}</dd>
              </div>
            </dl>
          </div>
          <div className="race-track">
            <button
              disabled={played === 1}
              aria-label="Previous league match"
              onClick={() => select(played - 1)}
            >
              ←
            </button>
            <input
              type="range"
              aria-label="Move through league matches"
              aria-valuetext={dateName(game.iso)}
              min="1"
              max={all.length}
              value={played}
              disabled={all.length < 2}
              onChange={(e) => select(+e.target.value)}
            />
            <button
              disabled={played === all.length}
              aria-label="Next league match"
              onClick={() => select(played + 1)}
            >
              →
            </button>
          </div>
        </div>
        <figure aria-hidden="true">
          <Plot rows={rows} rank />
          <Plot rows={rows} />
          <figcaption>
            <span>{played === 1 ? "" : "Match 1"}</span>
            <span>Match {played}</span>
          </figcaption>
        </figure>
      </div>
      {rows.some((r) => r.game.position == null) && (
        <p className="race-note">? &nbsp; Position not recorded</p>
      )}
      {table && <Standings table={table} />}
      <table>
        <caption>League results to {dateName(game.iso)}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Result</th>
            <th scope="col">
              <span className="race-full">Position</span>
              <span aria-hidden="true" className="race-compact">
                Pos.
              </span>
            </th>
            <th scope="col">Points</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ game: g, points }) => (
            <tr key={g.iso}>
              <th scope="row">
                <button
                  aria-label={dateName(g.iso) + " · " + g.fixture}
                  onClick={() => go("match", String(g.number))}
                >
                  {g.shortDate}
                </button>
              </th>
              <td>{g.fixture}</td>
              <td>
                {g.leaguePosition ?? (
                  <span aria-label="Unknown" role="img">
                    ?
                  </span>
                )}
              </td>
              <td>{points}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <LeagueCredit />
    </div>
  );
}
