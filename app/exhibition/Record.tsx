"use client";
import { useState } from "react";
import { dateName } from "@/lib/league";
import type { Game, Entry } from "@/lib/exhibition/model";
import type { Collection } from "@/lib/exhibition/season";
import { target, mapUrl, numberLabel } from "./links";

export function Evidence({ ids }: { ids: string[] }) {
  return (
    <>
      {ids.map((id, i) => (
        <a
          className="ex-source-link"
          key={id}
          href={target("museum") + "#ref-lb-" + id}
        >
          Source{ids.length > 1 ? " " + (i + 1) : ""} ↗
        </a>
      ))}
    </>
  );
}
export function ReadingLinks({ entries }: { entries: Entry[] }) {
  return (
    <>
      {entries.map((e) => (
        <a className="folio-link" key={e.id} href={target("read", e.id)}>
          <span>{e.category ?? e.kind}</span>
          {e.title} →
        </a>
      ))}
    </>
  );
}
export function Line({ g, sequence = false }: { g: Game; sequence?: boolean }) {
  return (
    <a
      className="fixture-line"
      href={target(sequence ? "sequence" : "match", String(g.number))}
    >
      <span className="ex-no">{numberLabel(g.number)}</span>
      <time dateTime={g.iso}>{g.shortDate}</time>
      <span>
        {g.opponent} <small>({g.venue})</small>
      </span>
      <strong aria-label={`Liverpool ${g.gf}, ${g.opponent} ${g.ga}`}>
        {g.gf}–{g.ga}
      </strong>
      <span>{g.competition}</span>
      <span>{g.attendance ?? "—"}</span>
    </a>
  );
}
export function RecordBook({
  games,
  c,
  filters,
}: {
  games: Game[];
  c: Collection;
  filters: string;
}) {
  const [expanded, toggle] = useState(false);
  const [query, set] = useState(() => new URLSearchParams(filters));
  const club = query.get("find") ?? "",
    cup = query.get("cup") ?? "",
    month = query.get("month") ?? "",
    sort = query.get("order") ?? "";
  function update(key: string, value: string) {
    const url = new URL(location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    history.replaceState(history.state, "", url);
    set(url.searchParams);
  }
  const normal = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const matches = games.filter(
    (g) =>
      (!cup || cup === g.cup) &&
      (!month || month === g.month) &&
      normal(
        [
          g.opponent,
          g.city,
          g.ground,
          g.date,
          g.iso,
          ...g.scorers.map((s) => s.text),
        ].join(" "),
      ).includes(normal(club.trim())),
  );
  if (sort === "crowd")
    matches.sort(
      (a, b) =>
        Number(b.attendance?.replaceAll(",", "") ?? 0) -
        Number(a.attendance?.replaceAll(",", "") ?? 0),
    );
  if (sort === "club")
    matches.sort((a, b) => a.opponent.localeCompare(b.opponent));
  if (sort === "latest") matches.reverse();
  const showDates = !sort && !club && !cup;
  const monthName = (iso: string) =>
    new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  const dated = showDates
    ? [
        ...c.events
          .filter((e) => e.date && !games.some((g) => g.iso === e.date))
          .map((e) => ({
            iso: e.date!,
            item: (
              <p>
                {e.title} · {e.detail} <Evidence ids={e.sourceIds} />
              </p>
            ),
          })),
        ...c.pack.entries
          .filter(
            (e) =>
              e.date &&
              e.date >= c.id.slice(0, 4) + "-07-01" &&
              e.date <= games.at(-1)!.iso &&
              !e.games.length &&
              ["event", "press", "object", "perspective"].includes(e.kind),
          )
          .map((e) => ({ iso: e.date!, item: <ReadingLinks entries={[e]} /> })),
      ].filter((e) => !month || monthName(e.iso) === month)
    : [];
  const transfers = showDates
    ? [...c.transfers.in, ...c.transfers.out].flatMap((t) => {
        const name = t.note?.match(/[A-Z][a-z]+ \d{4}/)?.[0];
        return name && (!month || name === month) ? [{ name, t }] : [];
      })
    : [];
  const months = [
    ...new Set([
      ...matches.map((g) => g.month),
      ...dated.map((e) => monthName(e.iso)),
      ...transfers.map((e) => e.name),
    ]),
  ].sort((a, b) => Date.parse("1 " + a) - Date.parse("1 " + b));
  const options = (field: "month" | "cup") =>
    [...new Set(games.map((g) => g[field]))].map((v) => (
      <option key={v}>{v}</option>
    ));
  const groups = sort
    ? [{ name: "Results", rows: matches }]
    : months.map((name) => ({
        name,
        rows: matches.filter((g) => g.month === name),
      }));
  return (
    <>
      <h1 className="ex-title">The season record</h1>
      <button
        type="button"
        className="ex-filter-button"
        aria-expanded={expanded}
        aria-controls="fixture-filters"
        onClick={() => toggle(!expanded)}
      >
        Filter and sort {[cup, month, sort].filter(Boolean).join(" · ")}{" "}
        {expanded ? "−" : "+"}
      </button>
      <div className="ex-fields" data-expanded={expanded} id="fixture-filters">
        <label>
          Club, ground, scorer or date
          <input
            type="search"
            value={club}
            onChange={(e) => update("find", e.target.value)}
          />
        </label>
        <label>
          Competition
          <select value={cup} onChange={(e) => update("cup", e.target.value)}>
            <option value="">All competitions</option>
            {options("cup")}
          </select>
        </label>
        <label>
          Month
          <select
            value={month}
            onChange={(e) => update("month", e.target.value)}
          >
            <option value="">All months</option>
            {options("month")}
          </select>
        </label>
        <label>
          Order
          <select
            value={sort}
            onChange={(e) => update("order", e.target.value)}
          >
            <option value="">Chronological</option>
            <option value="latest">Latest first</option>
            <option value="club">Opponent</option>
            <option value="crowd">Attendance</option>
          </select>
        </label>
      </div>
      <div className="ex-strip">
        <span role="status">
          {matches.length} of {games.length} fixtures · Liverpool score first
        </span>
        <a href={target("record")}>Reset filters</a>
        <a href={target("sequence", "1")}>Hide later results →</a>
      </div>
      {!sort && (
        <nav
          data-expanded={expanded}
          className="month-index"
          aria-label="Jump to month"
        >
          {months.map((m) => (
            <a key={m} href={"#month-" + m.slice(0, 3)}>
              {m.slice(0, 3)}
            </a>
          ))}
        </nav>
      )}
      {groups.map((group) => (
        <section
          key={group.name}
          id={"month-" + group.name.slice(0, 3)}
          className="ledger-month"
        >
          <h2>
            {group.name}
            {group.rows.length > 0 && <small>Attendance</small>}
          </h2>
          {transfers
            .filter((x) => x.name === group.name)
            .map(({ t }) => (
              <p key={t.personId}>
                <a href={target("person", t.personId)}>{c.names[t.personId]}</a>{" "}
                · {t.note} <Evidence ids={t.sourceIds} />
              </p>
            ))}
          {(sort
            ? group.rows
            : [
                ...group.rows,
                ...dated.filter((e) => monthName(e.iso) === group.name),
              ].sort((a, b) => a.iso.localeCompare(b.iso))
          ).map((g, i) =>
            "item" in g ? (
              <div key={"event-" + i}>
                <time dateTime={g.iso}>{dateName(g.iso)}</time>
                {g.item}
              </div>
            ) : (
              <div key={g.number}>
                <Line g={g} />
                {c.events
                  .filter((e) => e.date === g.iso)
                  .map((e) => (
                    <a
                      className="ex-event"
                      href={target("match", String(g.number))}
                      key={e.id}
                    >
                      {e.title} →
                    </a>
                  ))}
                <ReadingLinks
                  entries={c.pack.entries.filter(
                    (e) => e.games.includes(g.number) && e.kind !== "chapter",
                  )}
                />
              </div>
            ),
          )}
        </section>
      ))}
      {!matches.length && <p>{/^197[67]-\d\d-\d\d$/.test(club) &&
        club > games[0].iso && club < games[games.length-1].iso &&
        new Date(club + "T12:00Z").toJSON()?.slice(0,10) === club &&
        !games.some(g => g.iso === club) ? c.pack.entries.find(e => e.id === "u18")?.intro : "No fixtures match those filters."}</p>}
      <h2 className="ex-section">Competitions</h2>
      {c.competitions.map((r) => (
        <p key={r.competitionId}>
          {c.names[r.competitionId]} · {r.result} <Evidence ids={r.sourceIds} />
        </p>
      ))}
      <p className="ex-strip">
        <a href={target("people") + "#transfers"}>Transfers</a>
        <a href={target("race")}>League record</a>
        <a href={target("museum")}>Sources</a>
      </p>
    </>
  );
}

export function Fixture({ g, c }: { g: Game; c?: Collection }) {
  return (
    <section className="ex-fixture">
      <p className="ex-tag">{g.competition}</p>
      <h2>{g.fixture}</h2>
      <p>
        {g.ground} ·{" "}
        {g.venue === "H" ? "Home" : g.venue === "A" ? "Away" : "Neutral"}
      </p>
      <dl>
        {g.scorers.map((s) => (
          <div key={s.team}>
            <dt>{s.team}</dt>
            <dd>{s.text}</dd>
          </div>
        ))}
        {g.attendance && (
          <div>
            <dt>Attendance</dt>
            <dd>{g.attendance}</dd>
          </div>
        )}
        {g.leaguePosition && (
          <div>
            <dt>League position</dt>
            <dd>{g.leaguePosition}</dd>
          </div>
        )}
      </dl>
      {c && (
        <>
          {c.events
            .filter((e) => e.date === g.iso)
            .map((e) => (
              <p key={e.id}>
                {e.detail} <Evidence ids={e.sourceIds} />
              </p>
            ))}
          <div className="ex-strip">
            <a href={mapUrl(c.id, g.number)}>Map · game {g.number} ↗</a>
            {(g.fixtureSource || g.campaignSource) && (
              <a href={g.fixtureSource ?? g.campaignSource}>
                {g.fixtureSource ? "Fixture record" : "Season results"} ↗
              </a>
            )}
            <a href={target("record") + "&find=" + encodeURIComponent(g.city)}>
              All games in {g.city} →
            </a>
          </div>
          <ReadingLinks
            entries={c.pack.entries.filter(
              (e) => e.games.includes(g.number) || e.date === g.iso,
            )}
          />
        </>
      )}
    </section>
  );
}
export function Match({
  games,
  n,
  count,
  c,
}: {
  games: Game[];
  n: number;
  count: number;
  c?: Collection;
}) {
  const g = games[n - 1],
    mode = c ? "match" : "sequence";
  if (!g) return <h1 className="ex-title">Fixture unavailable</h1>;
  return (
    <>
      <div className="ex-strip">
        {n > 1 ? (
          <a href={target(mode, String(n - 1))}>← Previous</a>
        ) : (
          <span />
        )}
        <span>
          Game {n} of {count}
        </span>
        {n < count ? (
          <a href={target(mode, String(n + 1))}>
            {c ? "Next" : "Reveal next"} →
          </a>
        ) : (
          <a href={target("contents")}>Finish →</a>
        )}
      </div>
      <div className="ex-spread">
        <div>
          <h1 className="ex-date">{dateName(g.iso)}</h1>
          {c ? (
            <a
              href={target("record") + "&month=" + encodeURIComponent(g.month)}
            >
              All of {g.month} →
            </a>
          ) : (
            <p>Later results hidden</p>
          )}
        </div>
        <Fixture g={g} c={c} />
      </div>
      {!c && (
        <>
          <div className="ex-strip">
            <a href={target("sequence", String(n), "race")}>
              League race to date →
            </a>
            <a href={target("match", String(n))}>
              Leave chronological mode · show all results
            </a>
          </div>
          <details>
            <summary>Results so far</summary>
            {games.map((row) => (
              <Line key={row.number} g={row} sequence />
            ))}
          </details>
        </>
      )}
    </>
  );
}
