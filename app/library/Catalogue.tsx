"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useReadingList, Save } from "@/app/components/Save";
import { Print } from "@/app/components/Print";
import { findRows } from "@/lib/library-search";
import type { LibraryRow } from "@/lib/content/library";

const groups = [
  "All",
  "Writing",
  "People",
  "Seasons",
  "Matches",
  "Results",
  "Series",
  "On This Day",
  "Timeline",
  "Saved",
];
export function Catalogue({ rows }: { rows: LibraryRow[] }) {
  const saved = useReadingList().filter((url) => rows.some((r) => r.href === url));
  const [query, setQuery] = useState(""),
    [group, setGroup] = useState("All"),
    [limit, setLimit] = useState(20);
  useEffect(() => {
    function restore() {
      const p = new URLSearchParams(location.search);
      const g = p.get("section") ?? "";
      setQuery(p.get("q") ?? "");
      setGroup(groups.includes(g) ? g : "All");
      setLimit(20);
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function change(q: string, g: string) {
    setQuery(q);
    setGroup(g);
    setLimit(20);
    const url = new URL(location.href);
    url.search = "";
    if (q) url.searchParams.set("q", q);
    if (g !== "All") url.searchParams.set("section", g);
    history.replaceState(null, "", url.href);
  }
  const entries = findRows(rows, query);
  const results =
    group === "Saved"
      ? saved.flatMap((url) => entries.filter((r) => r.href === url))
      : entries.filter((r) => group === "All" || group === r.group);
  return (
    <>
      <div className="catalogue-top">
        <div>
          <p className="rubric">The Liverpool Brief · Catalogue</p>
          <h1>The Library</h1>
          <label className="book-search">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="8" />
              <path d="m16 16 6 6" />
            </svg>
            <input
              type="search"
              aria-label="Search the library"
              placeholder="Search by name, year or subject"
              value={query}
              onChange={(e) => change(e.target.value, group)}
            />
          </label>
          <div className="subjects">
            Try{" "}
            {["Dalglish", "Istanbul", "1976–77"].map((q) => (
              <button key={q} onClick={() => change(q, "All")}>
                {q}
              </button>
            ))}
          </div>
        </div>
        <Print plate="annuals" />
      </div>
      <nav aria-label="Library sections" className="library-tabs">
        {groups.map((g) => (
          <button key={g} aria-pressed={group === g} onClick={() => change(query, g)}>
            {g}
            {g === "Saved" ? " (" + saved.length + ")" : ""}
          </button>
        ))}
      </nav>
      <div className="shelf-body">
        <div>
          <p className="rubric" role="status">
            {results.length} {results.length === 1 ? "entry" : "entries"} ·{" "}
            {group === "Saved" ? "Saved on this browser" : group}
          </p>
          {!results.length && (
            <p className="empty-shelf">
              {group === "Saved" && !saved.length
                ? "Use the bookmark beside a piece to keep it here. Your list stays in this browser."
                : "No entries found."}{" "}
              <button onClick={() => change("", "All")}>Browse all →</button>
            </p>
          )}
          {results.slice(0, limit).map((r) => (
            <article key={r.href}>
              <Link prefetch={false} href={r.href}>
                <small>
                  {r.group} · {r.detail}
                </small>
                <h2>{r.title}</h2>
              </Link>
              <Save href={r.href} title={r.title} />
            </article>
          ))}
          {limit < results.length && (
            <button className="ink-button" onClick={() => setLimit(limit + 20)}>
              Show more ↓
            </button>
          )}
        </div>
        <aside>
          <h2>Ways into the archive</h2>
          <Link href="/looking-back/your-years">
            <Print plate="family" small />
            Your Liverpool years →
          </Link>
          <Link href="/looking-back/results">The results book →</Link>
          <Link href="/looking-back/timeline">The club timeline →</Link>
          <Link href="/looking-back/series">Read a series →</Link>
          <Link href="/regan-on-football">Football Observed →</Link>
        </aside>
      </div>
    </>
  );
}
