import Link from "next/link";
import { useEffect, useState } from "react";
import type { Campaign } from "@/lib/content/timeline";

const seasonName = (s: string) => s.replace("-", "–");

// Keep comparisons with this visit, including Back from a result or season.
// A selection never overwrites the moment or theme in the URL fragment.
function RecordPanel({ row }: { row: Campaign }) {
  const season = seasonName(row.season);
  return (
    <section className="ledger" aria-label={season}>
      <h3>{season}</h3>
      <p>
        <strong>{row.position}</strong>{" "}
        <span>
          {row.division}
          <br />
          League position
        </span>
      </p>
      {row.manager && <div>Manager · {row.manager}</div>}
      {row.scorer && <div>Top scorer · {row.scorer}</div>}
      {row.honours?.length ? (
        <div>Honours · {row.honours.join(", ")}</div>
      ) : null}
      <footer>
        {row.href && (
          <Link href={row.href} aria-label={"Full season " + season}>
            Full season →
          </Link>
        )}
        {row.season !== "1892-93" && (
          <Link
            href={"/looking-back/results#season/" + row.season}
            aria-label={"All results " + season}
          >
            All results →
          </Link>
        )}
        <a href={row.source} aria-label={"Source for " + season}>
          Source ↗
        </a>
      </footer>
    </section>
  );
}

export function League({
  rows,
  initial,
}: {
  rows: Campaign[];
  initial?: string;
}) {
  const [query, setQuery] = useState("");
  useEffect(() => {
    const restore = () => setQuery(window.location.search);
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function compare(first: string, second: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("compare", first + "," + second);
    setQuery(url.search);
    window.history.replaceState(window.history.state, "", url.href);
  }
  const [left, right] =
    new URLSearchParams(query).get("compare")?.split(",") ?? [];
  const [hover, setHover] = useState<Campaign>();
  const a =
      rows.find((r) => r.season === left) ??
      rows.find((r) => r.season === initial) ??
      rows[0],
    b =
      rows.find((r) => r.season === right) ??
      (a === rows.at(-1) ? rows[0] : rows.at(-1)!);
  const years = Array.from(
    { length: Number(rows.at(-1)!.season.slice(0, 4)) - 1891 },
    (_, i) => 1892 + i,
  );
  const marker = hover ?? a;
  return (
    <section className="league-strip" aria-labelledby="league-title">
      <h2 id="league-title" tabIndex={-1}>
        The league record
      </h2>
      <p>
        Compare any two of Liverpool’s {rows.length} completed men’s league
        campaigns. Taller bars mean a higher finish within that division. Gaps
        mark the two world wars.
      </p>
      <div className="league-selectors">
        {[a, b].map((row, i) => (
          <label key={i}>
            {i === 0 ? "Season" : "Compare with"}
            <select
              value={row.season}
              onChange={(e) =>
                i === 0
                  ? compare(e.target.value, b.season)
                  : compare(a.season, e.target.value)
              }
            >
              {rows.map((r) => (
                <option key={r.season} value={r.season}>
                  {seasonName(r.season)}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="sr-only" role="status">
        {[a, b]
          .map((r) =>
            [
              seasonName(r.season),
              r.division,
              "League position " + r.position,
            ].join(", "),
          )
          .join(". ")}
      </div>
      <div className="bar-key">
        <span>Top flight</span>
        <span>Second tier</span>
        <span>Lancashire League</span>
      </div>
      {/* Equivalent pointer shortcuts, not 123 extra stops in the accessibility tree. */}
      <div
        className="bars"
        aria-hidden="true"
        onMouseLeave={() => setHover(undefined)}
      >
        {years.map((y) => {
          const r = rows.find((x) => x.season.startsWith(String(y)));
          if (!r) return <span key={y} />;
          return (
            <span
              key={y}
              onMouseEnter={() => setHover(r)}
              onPointerUp={(event) => {
                if (event.button !== 0) return;
                compare(r.season, b.season);
                setHover(undefined);
              }}
              className={r === a ? "picked" : r === b ? "compared" : ""}
            >
              <i
                data-level={r.division}
                style={{ height: ((23 - r.position) / 22) * 100 + "%" }}
              />
            </span>
          );
        })}
      </div>
      <div className="bar-caption">
        <span>1892</span>
        <b>
          {seasonName(marker.season)} · {marker.division} · {marker.position}
        </b>
        <span>{years.at(-1)}</span>
      </div>
      <div className="compare">
        <RecordPanel row={a} />
        <RecordPanel row={b} />
      </div>
    </section>
  );
}
