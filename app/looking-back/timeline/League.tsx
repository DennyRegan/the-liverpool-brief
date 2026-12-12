import Link from "next/link";
import { useState } from "react";
import type { Campaign } from "@/lib/content/timeline";
const seasonName = (s: string) => s.replace("-", "–");
function RecordPanel({
  rows,
  row,
  select,
  label,
}: {
  rows: Campaign[];
  row: Campaign;
  select: (s: string) => void;
  label: string;
}) {
  return (
    <section className="ledger">
      <label>
        {label}
        <select value={row.season} onChange={(e) => select(e.target.value)}>
          {rows.map((r) => (
            <option key={r.season} value={r.season}>
              {seasonName(r.season)}
            </option>
          ))}
        </select>
      </label>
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
      {row.honours?.length ? <div>Honours · {row.honours.join(", ")}</div> : null}
      <footer>
        {row.href && <Link href={row.href}>Full season →</Link>}
        {row.season!=="1892-93"&&<Link href={"/looking-back/results#season/"+row.season}>All results →</Link>}
        <a href={row.source}>Source ↗</a>
      </footer>
    </section>
  );
}
export function League({ rows, initial }: { rows: Campaign[]; initial?: string }) {
  const [left, setLeft] = useState(initial ?? rows[0].season);
  const [right, setRight] = useState(initial === rows.at(-1)!.season ? rows[0].season : rows.at(-1)!.season);
  const [hover, setHover] = useState<Campaign>();
  const a = rows.find((r) => r.season === left)!,
    b = rows.find((r) => r.season === right)!;
  const years = Array.from({ length: Number(rows.at(-1)!.season.slice(0, 4)) - 1891 }, (_, i) => 1892 + i);
  const marker = hover ?? a;
  return (
    <section className="league-strip" aria-labelledby="league-title">
      <h2 id="league-title">The league record</h2>
      <p>
        Compare any two of Liverpool’s {rows.length} completed men’s league campaigns. Taller bars mean a
        higher finish within that division. Gaps mark the two world wars.
      </p>
      <div className="bar-key">
        <span>Top flight</span>
        <span>Second tier</span>
        <span>Lancashire League</span>
      </div>
      <div className="bars" aria-hidden="true" onMouseLeave={() => setHover(undefined)}>
        {years.map((y) => {
          const r = rows.find((x) => x.season.startsWith(String(y)));
          if (!r) return <span key={y} />;
          return (
            <button
              key={y}
              tabIndex={-1}
              type="button"
              onMouseEnter={() => setHover(r)}
              onClick={() => {
                setLeft(r.season);
                setHover(undefined);
              }}
              className={r === a ? "picked" : r === b ? "compared" : ""}
            >
              <i data-level={r.division} style={{ height: ((23 - r.position) / 22) * 100 + "%" }} />
            </button>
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
        <RecordPanel rows={rows} row={a} select={setLeft} label="Season" />
        <RecordPanel rows={rows} row={b} select={setRight} label="Compare with" />
      </div>
    </section>
  );
}
