"use client";
import { SeasonNight } from "./SeasonNight";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { campaignTitle as seasonName } from "@/lib/season-display";

export function SeasonJump({ ids }: { ids: string[] }) {
  const router = useRouter();
  const [id, setId] = useState(ids[0]);
  return (
    <form className="season-jump" aria-label="Find a season" onSubmit={event => {
      event.preventDefault();
      router.push("/looking-back/seasons/" + id);
    }}>
      <label htmlFor="campaign">Find a season</label>
      <select id="campaign" value={id} onChange={e => setId(e.target.value)}>
        {ids.map(year => <option key={year} value={year}>{seasonName(year)}</option>)}
      </select>
      <button type="submit">Open season →</button>
      <a href="#season-tools">Browse by decade or filter ↓</a>
      <SeasonNight />
    </form>
  );
}

type Person = { name: string; slug: string; profile: boolean };
export type IndexRow = {
  id: string;
  museum?: string;
  secretary: boolean;
  conventional: boolean;
  scoring: string;
  managers: Person[];
  note?: string;
  division: string;
  position: number;
  finish: string;
  honours: string[];
  scorers: (Person & { goals: number })[];
};
function people(rows: Person[]) {
  return [...new Map(rows.map((p) => [p.slug, p])).values()].sort((a, b) => a.name.localeCompare(b.name));
}
export function Index({ rows }: { rows: IndexRow[] }) {
  const [manager, setManager] = useState(""),
    [scorer, setScorer] = useState(""),
    [honour, setHonour] = useState("");
  const [sort, setSort] = useState("Newest");
  const managers = people(rows.filter(r => !r.secretary).flatMap((r) => r.managers)),
    scorers = people(rows.flatMap((r) => r.scorers));
  const honours = [...new Set(rows.flatMap((r) => r.honours))].sort();
  useEffect(() => {
    let pending = 0;
    function restore() {
      const q = new URLSearchParams(location.search);
      setManager(q.get("manager") ?? "");
      setScorer(q.get("scorer") ?? "");
      setHonour(q.get("honour") ?? "");
      setSort(q.get("sort") ?? "Newest");
      // Browser history can restore the scroll before filtered rows are laid out.
      const id = location.hash.slice(1);
      cancelAnimationFrame(pending);
      if (/^\d{4}-\d{2}$/.test(id)) {
        pending = requestAnimationFrame(() => {
          pending = requestAnimationFrame(() => {
            const row = document.getElementById(id);
            if (!row) return;
            const box = row.getBoundingClientRect();
            if (box.top < 0 || box.bottom > innerHeight) row.scrollIntoView({ block: "center" });
          });
        });
      }
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => {
      cancelAnimationFrame(pending);
      window.removeEventListener("popstate", restore);
    };
  }, []);
  function update(filters: Record<string, string>) {
    const url = new URL(location.href);
    url.hash = "";
    for (const [k, v] of Object.entries(filters))
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    history.replaceState(null, "", url.href);
  }
  const matches = rows.filter(
    (y) =>
      (!manager || (!y.secretary && y.managers.some((p) => p.slug === manager))) &&
      (!scorer || y.scorers.some((p) => p.slug === scorer)) &&
      (!honour || y.honours.includes(honour)),
  );
  const active = !!(manager || scorer || honour);
  const ids = new Set(matches.map((m) => m.id));
  if (sort === "Oldest") matches.reverse();
  if (sort === "Most goals") matches.sort((a, b) =>
    a.conventional && b.conventional ? b.scorers[0].goals - a.scorers[0].goals
      : Number(b.conventional) - Number(a.conventional));
  function reset() {
    update({ manager: "", scorer: "", honour: "", sort: "" });
    setManager("");
    setScorer("");
    setHonour("");
    setSort("Newest");
  }
  const profiles = people([
    ...managers.filter((p) => p.slug === manager),
    ...scorers.filter((p) => p.slug === scorer),
  ]).filter((p) => p.profile);
  return (
    <>
      <div className="season-filters" id="season-tools" tabIndex={-1}>
        <label>
          Manager
          <select
            value={manager}
            onChange={(e) => {
              setManager(e.target.value);
              update({ manager: e.target.value });
            }}
          >
            <option value="">All managers</option>
            {managers.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Top scorer
          <select
            value={scorer}
            onChange={(e) => {
              setScorer(e.target.value);
              update({ scorer: e.target.value });
            }}
          >
            <option value="">All top scorers</option>
            {scorers.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Honour
          <span className="honour-choice">
          <span aria-hidden="true">{honour || "All campaigns"}</span>
          <select
            value={honour}
            onChange={(e) => {
              setHonour(e.target.value);
              update({ honour: e.target.value });
            }}
          >
            <option value="">All campaigns</option>
            {honours.map((h) => (
              <option key={h}>{h}</option>
            ))}
          </select>
          </span>
        </label>
        <label>
          Sort seasons
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              update({ sort: e.target.value });
            }}
          >
            {["Newest", "Oldest", "Most goals"].map((v) => (
              <option value={v} key={v}>
                {v === "Most goals" ? "Top scorer goals" : v}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="season-filter-meta">
        <strong role="status">
          {matches.length} of {rows.length} seasons
          {[managers.find(p => p.slug === manager)?.name, scorers.find(p => p.slug === scorer)?.name, honour, sort !== "Newest" && sort].filter(Boolean).map((label,i) => <span key={i}> · {label}</span>)}
        </strong>
        {profiles.map((p) => (
          <Link key={p.slug} href={"/looking-back/biographies/" + p.slug}>
            {p.name} →
          </Link>
        ))}
        {(sort !== "Newest" || active) && <button onClick={reset}>Clear filters</button>}
      </div>
      {active && (
        <>
          <div className="season-marks" aria-hidden="true">
            {[...rows].reverse().map((y) => (
              <span key={y.id} data-hit={ids.has(y.id)} />
            ))}
          </div>
          <div className="strip-years">
            <span>{seasonName(rows.at(-1)!.id)}</span>
            <span>{seasonName(rows[0].id)}</span>
          </div>
        </>
      )}
      {sort === "Most goals" && matches.some(m => !m.conventional) && (
        <p className="roles-note">Regional seasons follow in date order. Their scoring totals cover different competitions.</p>
      )}
      {manager && (
        <p className="roles-note">
          Includes joint and temporary roles. Honours belong to the team for the whole season.
        </p>
      )}
      {!matches.length ? (
        <p className="empty-shelf">
          No seasons match these filters. <button onClick={reset}>Show all seasons →</button>
        </p>
      ) : (
        <>
          {sort !== "Most goals" && (
            <nav className="era-links" aria-label="Jump to decade">
              {Array.from(new Set(matches.map((s) => s.id.slice(0, 3)))).map((prefix) => (
                <a key={prefix} href={"#" + matches.find((s) => s.id.startsWith(prefix))!.id}>
                  {prefix}0s
                </a>
              ))}
            </nav>
          )}
          <ol className="campaigns">
            {matches.map((row) => (
              <li key={row.id} id={row.id}>
                <Link href={"/looking-back/seasons/" + row.id} prefetch={false}
                  onNavigate={() => history.replaceState(history.state, "", location.pathname + location.search + "#" + row.id)}>
                  <h2>{seasonName(row.id)}</h2>
                  <span>
                    <small>{row.division}</small>
                    {row.finish}
                  </span>
                  <span>
                    <small>{row.secretary ? "Club official / secretary" : "Manager"}</small>
                    {row.managers.map((p) => p.name).join(" / ")}
                  </span>
                  <span>
                    <small>{row.scorers.length > 1 ? "Top scorers" : "Top scorer"}{row.scoring && " · " + row.scoring}</small>
                    {row.scorers.map((p) => p.name + " · " + p.goals).join(" / ")}
                  </span>
                  <span aria-hidden="true">→</span>
                </Link>
                {row.museum && (
                  <Link className="campaign-museum" href={row.museum}>
                    Enter the {seasonName(row.id)} Museum <span aria-hidden="true">→</span>
                  </Link>
                )}
                {manager && row.note && <p className="roles-note">{row.note}</p>}
              </li>
            ))}
          </ol>
        </>
      )}
    </>
  );
}
