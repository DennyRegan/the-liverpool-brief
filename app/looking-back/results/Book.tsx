"use client";
import Link from "next/link";
import { useEffect, useState, useMemo, useSyncExternalStore } from "react";
import { Save } from "@/app/components/Save";
import {
  dateName,
  gamePath,
  nearestGame,
  outcome,
  points,
  rivalPath,
  seasonName,
  summary,
  type Game,
  type Fixture,
  type SeasonGames,
} from "@/lib/league";

const modes = {
  season: "Season by season",
  club: "Head to head",
  compare: "Compare seasons",
  day: "Find a date",
};
type Mode = keyof typeof modes;
type Data = ReturnType<typeof import("@/lib/content/league").getResultArchive>;
const full = (s: SeasonGames) => s.games.map((game) => ({ season: s.id, game }));
const score = (g: Game) => (g[2] === "H" ? g[3] + "–" + g[4] : g[4] + "–" + g[3]);
const opponent = (g: Game) => g[5] || g[1];
const result = { W: "Win", D: "Draw", L: "Loss" };
function FixtureLine({ g }: { g: Game }) {
  return (
    <span className="fixture-line">
      <span>{g[2] === "H" ? "Liverpool" : opponent(g)}</span>
      <b>{score(g)}</b>
      <span>{g[2] === "H" ? opponent(g) : "Liverpool"}</span>
    </span>
  );
}
function Totals({ games }: { games: Game[] }) {
  const t = summary(games);
  return (
    <div className="book-totals">
      <dl>
        {Object.entries({
          Played: t.played,
          Won: t.wins,
          Drawn: t.draws,
          Lost: t.losses,
          "Goals for": t.scored,
          Against: t.against,
        }).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v.toLocaleString("en-GB")}</dd>
          </div>
        ))}
      </dl>
      {!!t.played && (
        <div className="share-line" aria-hidden="true">
          {[t.wins, t.draws, t.losses].map((n, i) => (
            <span key={i} style={{ width: (100 * n) / t.played + "%" }} />
          ))}
        </div>
      )}
    </div>
  );
}
function Choose({
  rows,
  value,
  label,
  onSelect,
}: {
  rows: SeasonGames[];
  value: string;
  label: string;
  onSelect: (id: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => onSelect(e.target.value)}>
        {rows.map((s) => (
          <option key={s.id} value={s.id}>
            {seasonName(s.id)}
          </option>
        ))}
      </select>
    </label>
  );
}
function focusFixture(day: string) {
  const row=document.getElementById("row-" + day);
  row?.querySelector("button")?.focus({preventScroll:true});
  row?.scrollIntoView({block:"center"});
}

function Games({
  items,
  reports,
  selected,
  club = false,
}: {
  items: Fixture[];
  reports: Data["reports"];
  selected?: string;
  club?: boolean;
}) {
  const [venue, setVenue] = useState(""),
    [res, setRes] = useState(""),
    [open, setOpen] = useState(selected);
  const [limit, setLimit] = useState(() => Math.max(42, items.findIndex(x=>x.game[0]===selected)+1));
  useEffect(() => {
    if(!selected)return;
    const frame=requestAnimationFrame(()=>focusFixture(selected));
    return ()=>cancelAnimationFrame(frame);
  }, [selected]);
  const rows = items.filter(({ game: g }) => (!venue || g[2] === venue) && (!res || outcome(g) === res));
  const filter = (
    <div className="game-filters">
      <select
        aria-label="Venue"
        value={venue}
        onChange={(e) => {
          setVenue(e.target.value);
          setLimit(42);
        }}
      >
        <option value="">Home &amp; away</option>
        <option value="H">Home</option>
        <option value="A">Away</option>
      </select>
      <select
        aria-label="Result"
        value={res}
        onChange={(e) => {
          setRes(e.target.value);
          setLimit(42);
        }}
      >
        <option value="">All results</option>
        <option value="W">Wins</option>
        <option value="D">Draws</option>
        <option value="L">Losses</option>
      </select>
    </div>
  );
  const active = rows.find((x) => x.game[0] === open);
  function reveal(day: string) {
    setOpen(day);
    setRes("");
    setVenue("");
    setLimit(Math.max(42, items.findIndex((x) => x.game[0] === day) + 1));
    requestAnimationFrame(() => focusFixture(day));
  }
  return (
    <>
      <div className="form-heading">
        <h2>{club ? "Meetings, latest first" : "The campaign"}</h2>
        {filter}
      </div>
      <Totals games={rows.map((x) => x.game)} />
      {!club && (
        <>
          <div className="season-strip" aria-label="Jump to a match">
            {items.map(({ game: g }, i) => (
              <button
                key={g[0]}
                className={"mark-" + outcome(g)}
                aria-pressed={open === g[0]}
                onClick={() => reveal(g[0])}
                title={dateName(g[0]) + " · " + opponent(g) + " · " + result[outcome(g)]}
                aria-label={
                  "Game " +
                  (i + 1) +
                  " · " +
                  dateName(g[0]) +
                  " · " +
                  opponent(g) +
                  " · " +
                  result[outcome(g)]
                }
              >
                {outcome(g)}
              </button>
            ))}
          </div>
          <div className="strip-key">
            <span>All {items.length} games · Select a result</span>
            <span>W win　 D draw　 L loss</span>
          </div>
        </>
      )}
      {active && selected === open && (
        <p className="book-notice">
          Selected match · {dateName(active.game[0])} ·{" "}
          <button onClick={() => reveal(active.game[0])}>Jump to game ↓</button>
        </p>
      )}
      {!rows.length && (
        <p className="book-notice">
          No matches for those filters.{" "}
          <button
            onClick={() => {
              setVenue("");
              setRes("");
            }}
          >
            Show all games
          </button>
        </p>
      )}
      <ol className="game-lines">
        {rows.slice(0, limit).map(({ game: g, season }) => {
          const expanded = open === g[0],
            report = reports[g[0]];
          return (
            <li key={g[0]} id={"row-" + g[0]}>
              <button onClick={() => setOpen(expanded ? undefined : g[0])} aria-expanded={expanded}>
                <time dateTime={g[0]}>{dateName(g[0])}</time>
                <FixtureLine g={g} />
                <span className={"book-result mark-" + outcome(g)}>{outcome(g)}</span>
                <span aria-hidden="true">{expanded ? "−" : "+"}</span>
              </button>
              {report && (
                <div className="game-notes">
                  <Link href={report.href}>{report.kind} · {report.title} →</Link>
                </div>
              )}
              {expanded && (
                <div className="game-notes">
                  <span>
                    {g[2] === "H" ? "Home" : "Away"} · {result[outcome(g)]}{" "}
                    {g[5] && " · Listed under " + g[1]}
                  </span>
                  {club ? (
                    <a href={gamePath(season, g[0])}>See {seasonName(season)} →</a>
                  ) : (
                    <a href={rivalPath(g[1])}>All meetings with {g[1]} →</a>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {limit < rows.length && (
        <button className="ink-button" onClick={() => setLimit(limit + 42)}>
          Earlier meetings ↓
        </button>
      )}
    </>
  );
}
function Compare({ a, b }: { a: SeasonGames; b: SeasonGames }) {
  const [modern, setModern] = useState(false),
    [round, setRound] = useState(Math.min(a.games.length, b.games.length));
  const max = Math.max(a.games.length, b.games.length);
  const lines = [points(a.id, a.games, modern), points(b.id, b.games, modern)];
  const scale = Math.ceil(Math.max(...lines.map((x) => x.at(-1)!)) / 10) * 10;
  const x = (i: number) => (100 * i) / max,
    y = (v: number) => 100 - (100 * v) / scale;
  return (
    <div className="compare-book">
      <div className="form-heading">
        <h2>Points after each game</h2>
        <label>
          <input type="checkbox" checked={modern} onChange={(e) => setModern(e.target.checked)} /> Three
          points for every win
        </label>
      </div>
      <div className="plot">
        {[0, 0.25, 0.5, 0.75, 1].map((n) => (
          <span key={n} style={{ bottom: n * 100 + "%" }}>
            {scale * n}
          </span>
        ))}
        <svg
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
          aria-label="Cumulative points by league game"
          role="img"
        >
          {lines.map((line, i) => (
            <polyline
              key={i}
              fill="none"
              stroke={i ? "#161c26" : "#aa1e24"}
              strokeWidth="3"
              strokeDasharray={i ? "7 4" : undefined}
              vectorEffect="non-scaling-stroke"
              points={"0,100 " + line.map((p, k) => x(k + 1) + "," + y(p)).join(" ")}
            />
          ))}
        </svg>
        <i style={{ left: x(round) + "%" }} />
        {lines.map(
          (line, i) =>
            line[round - 1] !== undefined && (
              <b
                key={i}
                style={{
                  left: x(round) + "%",
                  top: y(line[round - 1]) + "%",
                  background: i ? "#161c26" : "#aa1e24",
                }}
              />
            ),
        )}
        <input
          type="range"
          aria-label="Game number"
          min={0}
          max={max}
          value={round}
          onChange={(e) => setRound(+e.target.value)}
        />
      </div>
      <p className="round">
        Game {round} of {max} · Move the marker to compare
      </p>
      <div className="comparison-cards">
        {[a, b].map((s, i) => {
          const g = s.games[round - 1],
            totals = summary(s.games);
          return (
            <section key={i}>
              <h3>{seasonName(s.id)}</h3>
              <p>
                {s.division} · Position {s.position}
              </p>
              <div aria-live="polite">
                <strong>{lines[i][Math.min(round, s.games.length) - 1] ?? 0} pts</strong>
                {g ? (
                  <>
                    <p>{dateName(g[0])}</p>
                    <FixtureLine g={g} />
                  </>
                ) : (
                  <p>{round ? "Season complete" : "Before the first game"}</p>
                )}
              </div>
              <dl>
                {Object.entries({
                  "Final points": lines[i].at(-1),
                  Played: totals.played,
                  Won: totals.wins,
                  Drawn: totals.draws,
                  Lost: totals.losses,
                  Goals: totals.scored,
                  "Goals conceded": totals.against,
                  "Clean sheets": totals.clean,
                  "Longest unbeaten run": totals.best,
                  "Longest winning run": totals.bestWins,
                }).map(([label, n]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{n}</dd>
                  </div>
                ))}
              </dl>
              <a href={gamePath(s.id)}>See results →</a>
            </section>
          );
        })}
      </div>
      <p className="book-notice">
        {modern
          ? "Recalculated with three points per win. League positions remain historical."
          : "Two points per win before 1981–82, three from then on."}{" "}
        Campaigns may have different numbers of games.
      </p>
    </div>
  );
}
function DayFinder({ fixtures, reports, cupReading }: Pick<Data, "reports" | "cupReading"> & { fixtures: Fixture[] }) {
  const [day, setDay] = useState("");
  const first = [fixtures[0].game[0], ...Object.keys(cupReading)].sort()[0],
    last = fixtures.at(-1)!.game[0];
  const nearest = day >= first && day <= last ? nearestGame(fixtures, day) : undefined;
  const matches = nearest ? fixtures.filter((f) => f.game[0].slice(5) === day.slice(5)).reverse() : [];
  const index = nearest ? fixtures.indexOf(nearest) : -1;
  return (
    <div className="day-finder">
      <div className="book-controls">
        <label>
          Choose a date
          <input type="date" min={first} max={last} value={day} onChange={(e) => setDay(e.target.value)} />
        </label>
        <p>
          {dateName(first)} to {dateName(last)}
          <br />
          Your date stays in this tab.
        </p>
      </div>
      {!day ? (
        <div className="sample-dates">
          <h2>Try a date</h2>
          {["1893-09-02", "1988-04-13", "2019-11-10"].map((d) => (
            <button key={d} onClick={() => setDay(d)}>
              {dateName(d)} →
            </button>
          ))}
        </div>
      ) : !nearest ? (
        <p role="alert">Choose a date within the archive.</p>
      ) : (
        <>
          {cupReading[day] && (
            <p className="game-notes">
              <Link href={cupReading[day].href}>Match Revisited · {dateName(day)} · {cupReading[day].title} →</Link>
            </p>
          )}
          <div className="day-ticket" aria-live="polite">
            <div>
              <small>{day === nearest.game[0] ? "On your date" : "Closest league game"}</small>
              <h2>{dateName(nearest.game[0])}</h2>
              {day !== nearest.game[0] && (
                <p>
                  {Math.abs(Date.parse(day) - Date.parse(nearest.game[0])) / 86400000}{" "}
                  {Math.abs(Date.parse(day) - Date.parse(nearest.game[0])) === 86400000 ? "day" : "days"}{" "}
                  {nearest.game[0] > day ? "later" : "earlier"}
                </p>
              )}
            </div>
            <div>
              <FixtureLine g={nearest.game} />
              <a href={gamePath(nearest.season, nearest.game[0])}>View the campaign →</a>
            </div>
          </div>
          <div className="date-adjacent">
            {[index - 1, index + 1].map((i) => {
              const f = fixtures[i];
              return f ? (
                <a key={i} href={gamePath(f.season, f.game[0])}>
                  {i < index ? "Previous" : "Next"} · {dateName(f.game[0])} · {opponent(f.game)} →
                </a>
              ) : (
                <span key={i} />
              );
            })}
          </div>
          <h2>
            Every{" "}
            {new Date(day + "T12:00Z").toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              timeZone: "UTC",
            })}
          </h2>
          {matches.length ? (
            <Games key={day} items={matches} reports={reports} club />
          ) : (
            <p>No league games on this calendar date.</p>
          )}
        </>
      )}
    </div>
  );
}
function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
export function Book({ seasons, reports, cupReading }: Data) {
  const hash = useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1),
    () => "",
  );
  useEffect(() => {
    function read() {
      document.querySelector(".results-book nav")?.scrollIntoView({ block: "start" });
    }
    return subscribe(read);
  }, []);
  const all = useMemo(() => seasons.flatMap(full), [seasons]);
  const clubs = useMemo(() => Array.from(new Set(all.map((r) => r.game[1]))).sort(), [all]);
  const [tab, choice, extra] = hash.split("/");
  const mode: Mode = Object.hasOwn(modes, tab) ? (tab as Mode) : "season";
  const reverse = [...seasons].reverse();
  const a =
    seasons.find((s) => s.id === choice) ??
    seasons.find((s) => s.id === (mode === "compare" ? "2018-19" : "1987-88")) ??
    reverse[0];
  const b = seasons.find((s) => s.id === extra) ?? seasons.find((s) => s.id === "2019-20") ?? reverse[1];
  const opponentName = clubs.find((c) => encodeURIComponent(c) === choice) ?? "Everton";
  const meetings = all.filter((f) => f.game[1] === opponentName).reverse();
  const highlighted = a.games.find((g) => g[0] === extra)?.[0];
  function navigate(target: string) {
    location.hash = target;
  }
  const i = seasons.indexOf(a);
  return (
    <>
      <nav aria-label="Explore league results">
        {Object.entries(modes).map(([k, label]) => (
          <a key={k} aria-current={mode === k ? "page" : undefined} href={"#" + k}>
            {label}
          </a>
        ))}
      </nav>
      {mode === "season" && (
        <>
          <div className="book-controls">
            <Choose label="Season" rows={reverse} value={a.id} onSelect={(id) => navigate("season/" + id)} />
            <div className="arrow-set">
              <button
                disabled={!i}
                onClick={() => navigate("season/" + seasons[i - 1].id)}
                aria-label="Earlier season"
              >
                ←
              </button>
              <button
                disabled={i === seasons.length - 1}
                onClick={() => navigate("season/" + seasons[i + 1].id)}
                aria-label="Later season"
              >
                →
              </button>
            </div>
            <div className="edition-id">
              <small>{a.division}</small>
              <strong>
                {a.position === 1 ? "Champions" : "Position " + a.position} · {points(a.id, a.games).at(-1)}{" "}
                pts
              </strong>
            </div>
          </div>
          <div className="edition-links">
            {a.href && <Link href={a.href}>Read the season →</Link>}
            <a href={"#compare/" + a.id + "/" + (a.id === "2019-20" ? "2018-19" : "2019-20")}>
              Compare seasons →
            </a>
            <Save title={seasonName(a.id) + " results"} href={gamePath(a.id)} />
          </div>
          <Games key={a.id + highlighted} items={full(a)} selected={highlighted} reports={reports} />
        </>
      )}
      {mode === "club" && (
        <>
          <div className="book-controls">
            <label>
              Opponent
              <select
                value={opponentName}
                onChange={(e) => navigate("club/" + encodeURIComponent(e.target.value))}
              >
                {clubs.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="edition-id">
              <small>League meetings</small>
              <strong>
                {meetings.at(-1)?.game[0].slice(0, 4)}–{meetings[0].game[0].slice(0, 4)}
              </strong>
            </div>
          </div>
          <div className="edition-links">
            {["Everton", "Manchester United", "Arsenal"].map((c) => (
              <a key={c} href={rivalPath(c)}>
                {c}
              </a>
            ))}
            <Save href={rivalPath(opponentName)} title={opponentName} />
          </div>
          <Games key={opponentName} items={meetings} club reports={reports} />
        </>
      )}
      {mode === "compare" && (
        <>
          <div className="book-controls">
            <Choose
              label="First season · red"
              rows={reverse}
              value={a.id}
              onSelect={(id) => navigate("compare/" + id + "/" + b.id)}
            />
            <Choose
              label="Second season · navy"
              rows={reverse}
              value={b.id}
              onSelect={(id) => navigate("compare/" + a.id + "/" + id)}
            />
          </div>
          <Compare key={a.id + b.id} a={a} b={b} />
        </>
      )}
      {mode === "day" && <DayFinder cupReading={cupReading} fixtures={all} reports={reports} />}
    </>
  );
}
