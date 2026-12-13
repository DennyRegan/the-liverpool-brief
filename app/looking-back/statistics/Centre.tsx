"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { gamePath, rivalPath, seasonName, dateName, outcome, type Fixture } from "@/lib/league";
import { fixtures, grouped, records, starts, totals, type Campaign, type Venue } from "@/lib/statistics";
import { Positions } from "./Positions";
const views = {
  records: "Records",
  positions: "League finishes",
  starts: "Season starts",
  club: "Opponents",
  decade: "Decades",
  manager: "Managers",
};
type View = keyof typeof views;
const number = (n: number) => n.toLocaleString("en-GB");
const percent = (v: number) => (100 * v).toFixed(1) + "%";
const diff = (n: number) => (n > 0 ? "+" + number(n) : number(n));
function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}
export function Centre({ seasons }: { seasons: Campaign[] }) {
  const hash = useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1),
    () => "",
  );
  const [key, a, b, v, count, order] = hash.split("/");
  const view: View = Object.hasOwn(views, key) ? (key as View) : "records";
  const first = seasons[0].id,
    last = seasons.at(-1)!.id;
  const from = seasons.find((s) => s.id === a)?.id ?? first;
  const to = seasons.find((s) => s.id === b && s.id >= from)?.id ?? last;
  const venue: Venue = v === "A" || v === "H" ? v : "";
  const n = [3, 5, 10, 15, 20, 25, 30, 38].includes(+count) ? +count : 10;
  const worst = order === "worst";
  const range = seasons.filter((s) => s.id >= from && s.id <= to);
  const comparison =
    range.length === 1
      ? [from, from === "2019-20" ? "2018-19" : "2019-20"]
      : from === first && to === last
        ? ["1987-88", "2019-20"]
        : [from, to];
  const [notice, announce] = useState("");
  function url(section = view, start = from, end = to, ground = venue, length = n, asc = worst) {
    return "#" + [section, start, end, ground, length, asc ? "worst" : "best"].join("/");
  }
  function pick(target: string) {
    announce("");
    window.location.assign(target);
  }
  const options = seasons.map((s) => (
    <option key={s.id} value={s.id}>
      {seasonName(s.id)}
    </option>
  ));
  return (
    <>
      <nav aria-label="Statistics sections">
        {Object.entries(views).map(([k, label]) => (
          <a
            key={k}
            href={url(k as View)}
            aria-current={view === k ? "page" : undefined}
            onClick={() => announce("")}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="stats-select">
        <label>
          From
          <select
            value={from}
            onChange={(e) => pick(url(view, e.target.value, e.target.value > to ? e.target.value : to))}
          >
            {options}
          </select>
        </label>
        <label>
          Through
          <select
            value={to}
            onChange={(e) => pick(url(view, e.target.value < from ? e.target.value : from, e.target.value))}
          >
            {options}
          </select>
        </label>
        {view !== "positions" && (
          <label>
            Venue
            <select
              aria-label="Venue"
              value={venue}
              onChange={(e) => pick(url(view, from, to, e.target.value as Venue))}
            >
              <option value="">Home &amp; away</option>
              <option value="H">Home</option>
              <option value="A">Away</option>
            </select>
          </label>
        )}
        <div className="stats-shortcuts">
          <button onClick={() => pick(url(view, first, last, "", 10, false))}>All seasons</button>
          <button onClick={() => pick(url(view, "1992-93", last))}>Premier League</button>
          <button onClick={() => pick(url(view, seasons.at(-10)!.id, last))}>Last 10</button>
        </div>
      </div>
      <div className="stats-caption">
        <span role="status">
          {range.length} {range.length === 1 ? "season" : "seasons"} · {seasonName(from)}
          {from !== to && " to " + seasonName(to)}
        </span>
        <button
          onClick={async () => {
            const href = location.href.split("#")[0] + url();
            try {
              await navigator.clipboard.writeText(href);
              announce(href);
            } catch {
              pick(url());
              announce("address");
            }
          }}
          aria-live="polite"
        >
          {notice === "address"
            ? "Copy the address above"
            : notice.endsWith(url())
              ? "Link copied"
              : "Copy range"}
        </button>
      </div>
      {view === "records" ? (
        <RecordBook seasons={range} venue={venue} />
      ) : view === "positions" ? (
        <Positions key={from + to} seasons={range} />
      ) : view === "starts" ? (
        <Openings
          seasons={range}
          venue={venue}
          n={n}
          worst={worst}
          change={(length, asc) => pick(url(view, from, to, venue, length, asc))}
        />
      ) : (
        <Groups key={view + from + to + venue} seasons={range} venue={venue} by={view} />
      )}
      <div className="stats-more">
        <Link href={"/looking-back/results#compare/" + comparison.join("/")}>
          Compare {seasonName(comparison[0])} and {seasonName(comparison[1])} →
        </Link>
        <Link href="/looking-back/explore/finder">Match finder →</Link>
        <Link href="/looking-back/results">Full results book →</Link>
      </div>
    </>
  );
}
function FixtureLine({ row: { game: g, season } }: { row: Fixture }) {
  return (
    <Link prefetch={false} className="stats-game" href={gamePath(season, g[0])}>
      <time>{dateName(g[0])}</time>
      <span>
        Liverpool{" "}
        <strong>
          {g[3]}–{g[4]}
        </strong>{" "}
        {g[5] || g[1]} ({g[2]}) ↗
      </span>
    </Link>
  );
}
function RecordBook({ seasons, venue }: { seasons: Campaign[]; venue: Venue }) {
  const rows = fixtures(seasons, venue);
  const total = totals(rows.map((f) => f.game));
  const { wins, losses, streaks } = records(rows);
  return (
    <>
      <section className="stats-score" aria-label="League record">
        {[
          [total.played, "Played"],
          [total.wins, "Won"],
          [total.draws, "Drawn"],
          [total.losses, "Lost"],
          [total.scored, "Goals for"],
          [total.against, "Against"],
          [diff(total.difference), "Goal diff."],
          [percent(total.rate), "Win rate"],
        ].map(([v, k]) => (
          <div key={k}>
            <strong>{typeof v === "number" ? number(v) : v}</strong>
            <span>{k}</span>
          </div>
        ))}
      </section>
      <section className="stats-split">
        <div>
          <h2>Home and away</h2>
          <p>Both venues over the selected seasons</p>
        </div>
        <div>
          {(["H", "A"] as const).map((side) => {
            const t = totals(fixtures(seasons, side).map((f) => f.game));
            return (
              <div className="stats-band" key={side}>
                <strong>{side === "H" ? "Home" : "Away"}</strong>
                <div>
                  <div className="stats-track" aria-hidden="true">
                    <i style={{ flex: t.wins }} />
                    <i style={{ flex: t.draws }} />
                    <i style={{ flex: t.losses }} />
                  </div>
                  <p>
                    {number(t.wins)} won · {number(t.draws)} drawn · {number(t.losses)} lost
                  </p>
                </div>
                <b>{percent(t.rate)} won</b>
              </div>
            );
          })}
        </div>
      </section>
      <div className="stats-pair">
        {[wins, losses].map((items, i) => (
          <section key={i}>
            <h2>{i ? "Heaviest defeats" : "Biggest wins"}</h2>
            <p>By goal margin · Liverpool score first</p>
            {!items.length && <p>None in this selection.</p>}
            {items.map((f) => (
              <FixtureLine key={f.game[0]} row={f} />
            ))}
          </section>
        ))}
      </div>
      <h2>Longest runs</h2>
      <p>Open a run to see every game. Runs stop at the boundaries of your selection.</p>
      <div className="stats-runs">
        {streaks.map(({ label, spans }) => (
          <section key={label}>
            <h3>{label}</h3>
            {!spans.length && <p>No qualifying games</p>}
            {spans.map((span) => (
              <details key={span[0].game[0] + span.at(-1)!.game[0]}>
                <summary>
                  <strong>{span.length}</strong> {dateName(span[0].game[0])}
                  {span.length > 1 && " – " + dateName(span.at(-1)!.game[0])}
                </summary>
                {span.map((f) => (
                  <FixtureLine key={f.game[0]} row={f} />
                ))}
              </details>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}
function Openings({
  seasons,
  venue,
  n,
  worst,
  change,
}: {
  seasons: Campaign[];
  venue: Venue;
  n: number;
  worst: boolean;
  change: (n: number, w: boolean) => void;
}) {
  const ranked = starts(seasons, venue, n, worst);
  return (
    <>
      <h2>Opening form</h2>
      <p>
        First {n} {venue === "H" ? "home " : venue === "A" ? "away " : ""}league games. Three points for a win
        throughout, then goal difference and goals scored. Equal records share a rank.
      </p>
      <div className="stats-tools">
        <label>
          Games
          <select aria-label="Games" value={n} onChange={(e) => change(+e.target.value, worst)}>
            {[3, 5, 10, 15, 20, 25, 30, 38].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          Order
          <select
            aria-label="Order"
            value={worst ? "worst" : "best"}
            onChange={(e) => change(n, e.target.value === "worst")}
          >
            <option value="best">Best first</option>
            <option value="worst">Worst first</option>
          </select>
        </label>
      </div>
      {ranked.length !== seasons.length && (
        <p role="status">
          {seasons.length - ranked.length} campaigns have fewer qualifying games. Choose a shorter run.
        </p>
      )}
      {!!ranked.length && (
        <table className="stats-table">
          <thead>
            <tr>
              {["Rank", "Season", "W", "D", "L", "GD", "Pts", "Finish"].map((v) => (
                <th key={v}>{v}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ranked.map((r) => {
              const rank =
                ranked.findIndex(
                  (t) => r.modern === t.modern && r.difference === t.difference && r.scored === t.scored,
                ) + 1;
              return (
                <tr key={r.id}>
                  <td>{rank}</td>
                  <th scope="row">
                    <Link prefetch={false} href={gamePath(r.id, r.games.at(-1)![0])}>
                      {seasonName(r.id)} ↗
                    </Link>
                    <span className="stats-form" aria-label={"Form " + r.games.map(outcome).join(" ")}>
                      {r.games.map((g) => (
                        <i
                          key={g[0]}
                          data-outcome={outcome(g)}
                          title={dateName(g[0]) + " · " + (g[5] || g[1]) + " · " + outcome(g)}
                        />
                      ))}
                    </span>
                  </th>
                  <td>{r.wins}</td>
                  <td>{r.draws}</td>
                  <td>{r.losses}</td>
                  <td>{diff(r.difference)}</td>
                  <td>
                    <b>{r.modern}</b>
                  </td>
                  <td>
                    {r.position}
                    {r.division === "Second Division" ? "*" : ""}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <p>* Second Division. Select a season to see the last game in its opening run.</p>
    </>
  );
}
function Groups({
  seasons,
  venue,
  by,
}: {
  seasons: Campaign[];
  venue: Venue;
  by: "club" | "manager" | "decade";
}) {
  const [sort, order] = useState<"played" | "wins" | "rate" | "difference" | "date">(
    by === "club" ? "played" : "date",
  );
  const [query, search] = useState("");
  const [minimum, set] = useState(1);
  const groups = grouped(seasons, venue, by)
    .filter((r) => r.played >= minimum && r.name.toLowerCase().includes(query.toLowerCase().trim()))
    .sort((a, b) =>
      sort === "date"
        ? b.games.at(-1)![0].localeCompare(a.games.at(-1)![0])
        : b[sort] - a[sort] || b.played - a.played || a.name.localeCompare(b.name),
    );
  return (
    <>
      <h2>{by === "club" ? "Head to head" : by === "manager" ? "Management teams" : "By decade"}</h2>
      <p>
        {by === "club"
          ? "Open a club for the full head-to-head record across all seasons. Historical names are grouped under the club used in the results book."
          : by === "manager"
            ? "Grouped by the managers listed for each whole season in the season register. Shared and caretaker campaigns have separate rows. These are season totals, not personal match records."
            : "Decades use the season’s starting year. For example, 1989–90 belongs to the 1980s."}
      </p>
      <div className="stats-tools">
        {by === "club" && (
          <>
            <label>
              Opponent
              <input
                type="search"
                placeholder="Find a club"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <label>
              Minimum games
              <select value={minimum} onChange={(e) => set(+e.target.value)}>
                {[1, 5, 10, 25, 50, 100].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </>
        )}
        <label>
          Sort by
          <select value={sort} onChange={(e) => order(e.target.value as typeof sort)}>
            <option value="date">Most recent</option>
            <option value="played">Games</option>
            <option value="wins">Wins</option>
            <option value="rate">Win rate</option>
            <option value="difference">Goal difference</option>
          </select>
        </label>
      </div>
      {!groups.length ? (
        <p role="status">No matches. Try a wider range or a lower minimum.</p>
      ) : (
        <table className="stats-table">
          <thead>
            <tr>
              {[
                by === "club" ? "Opponent" : by === "manager" ? "Managers" : "Decade",
                "P",
                "W",
                "D",
                "L",
                "GD",
                "Win %",
              ].map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((r) => (
              <tr key={r.name}>
                <th scope="row">
                  {by === "club" ? (
                    <Link prefetch={false} href={rivalPath(r.name)}>
                      {r.name} ↗
                    </Link>
                  ) : (
                    r.name
                  )}
                </th>
                <td>{r.played}</td>
                <td>{r.wins}</td>
                <td>{r.draws}</td>
                <td>{r.losses}</td>
                <td>{diff(r.difference)}</td>
                <td>
                  <b>{percent(r.rate)}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
