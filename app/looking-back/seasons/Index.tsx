"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { seasonName } from "@/lib/league";

type Person = { name: string; slug: string; profile: boolean };
export type IndexRow = {
  id: string;
  museum?: string;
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
  const managers = people(rows.flatMap((r) => r.managers)),
    scorers = people(rows.flatMap((r) => r.scorers));
  const honours = [...new Set(rows.flatMap((r) => r.honours))].sort();
  useEffect(() => {
    function restore() {
      const q = new URLSearchParams(location.search);
      setManager(q.get("manager") ?? "");
      setScorer(q.get("scorer") ?? "");
      setHonour(q.get("honour") ?? "");
      setSort(q.get("sort") ?? "Newest");
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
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
      (!manager || y.managers.some((p) => p.slug === manager)) &&
      (!scorer || y.scorers.some((p) => p.slug === scorer)) &&
      (!honour || y.honours.includes(honour)),
  );
  const active = !!(manager || scorer || honour);
  const ids = new Set(matches.map((m) => m.id));
  if (sort === "Oldest") matches.reverse();
  if (sort === "Most goals") matches.sort((a, b) => b.scorers[0].goals - a.scorers[0].goals);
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
      <div className="season-filters">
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
                <Link href={"/looking-back/seasons/" + row.id}>
                  <h2>{seasonName(row.id)}</h2>
                  <span>
                    <small>{row.division}</small>
                    {row.finish}
                  </span>
                  <span>
                    <small>Manager</small>
                    {row.managers.map((p) => p.name).join(" / ")}
                  </span>
                  <span>
                    <small>{row.scorers.length > 1 ? "Top scorers" : "Top scorer"}</small>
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
