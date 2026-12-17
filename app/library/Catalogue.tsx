"use client";
import type { SeriesGuide } from "@/lib/series-progress";
import { SeriesShortcut } from "../components/SeriesReader";
import { ReadingShelf } from "./ReadingShelf";
import { usePreference } from "@/app/components/TypeSize";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useReadingList, Save } from "@/app/components/Save";
import { Print } from "@/app/components/Print";
import { findRows, readingRow } from "@/lib/library-search";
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
export function Catalogue({
  rows,
  guides,
}: {
  rows: LibraryRow[];
  guides: SeriesGuide[];
}) {
  const saved = useReadingList().filter((url) =>
    rows.some((r) => r.href === url),
  );
  const [query, setQuery] = useState(""),
    [group, setGroup] = useState("All"),
    [limit, setLimit] = useState(20);
  useEffect(() => {
    function restore() {
      const p = new URLSearchParams(location.search);
      const g = p.get("section") ?? "";
      setQuery(p.get("q") ?? "");
      setGroup(groups.includes(g) ? g : "All");
      setLimit(
        Math.min(rows.length, Math.max(20, Number(p.get("show")) || 20)),
      );
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [rows.length]);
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
  const [raw, store] = usePreference("tlb.topics");
  const topics = raw.split("\n").filter(Boolean);
  const term = query.trim();
  const following = topics.includes(term);
  const recommended = topics.length
    ? rows
        .filter(
          (row) =>
            !saved.includes(row.href) &&
            topics.some((t) => findRows([row], t).length),
        )
        .slice(0, 5)
    : [];
  const collection = group === "Matches" || group === "People";
  const entries = findRows(rows, query);
  const results =
    group === "Saved"
      ? saved
          .flatMap((url) => entries.filter((r) => r.href === url))
          .map(readingRow)
      : entries.filter((r) => group === "All" || group === r.group);
  return (
    <>
      <div className="catalogue-top">
        <div>
          <p className="rubric">The Liverpool Brief · Catalogue</p>
          <h1>The Library</h1>
          <form
            className="book-search"
            action="/library/research"
            onSubmit={(event) => {
              if (!collection) return;
              event.preventDefault();
              document.getElementById("catalogue-count")?.focus();
            }}
          >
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
              name="q"
              maxLength={90}
              aria-label="Search the library"
              placeholder="Search by name, year or subject"
              value={query}
              onChange={(e) => change(e.target.value, group)}
            />
            <button className="tool-link">Search</button>
          </form>
          <a
            className="tool-link"
            href={"/looking-back/explore/finder?q=" + encodeURIComponent(query)}
          >
            Search match results →
          </a>
          <a
            className="tool-link"
            href={"/library/research?q=" + encodeURIComponent(query)}
          >
            Search full text →
          </a>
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
      <div className="shelf-topics">
        {term && (
          <button onClick={() => change("", group)}>Clear search</button>
        )}
        {term && (
          <button
            aria-pressed={following}
            onClick={() =>
              store(
                (following
                  ? topics.filter((t) => t !== term)
                  : [term, ...topics]
                ).join("\n"),
              )
            }
          >
            {following ? "Unfollow" : "Follow"} “{term}” on this browser
          </button>
        )}
        {topics.length > 0 && (
          <>
            <p>
              Following ·{" "}
              {topics.map((t) => (
                <button key={t} onClick={() => change(t, "All")}>
                  {t} →
                </button>
              ))}
            </p>
            {!!recommended.length && (
              <details>
                <summary>From your interests</summary>
                {recommended.map((r) => (
                  <p key={r.href}>
                    <Link href={r.href}>{r.title} →</Link>
                  </p>
                ))}
              </details>
            )}
          </>
        )}
      </div>
      {!term && group === "All" && (
        <>
          <ReadingShelf rows={rows} />
          {guides.map((g) => (
            <SeriesShortcut key={g.href} guide={g} />
          ))}
        </>
      )}
      <nav aria-label="Library sections" className="library-tabs">
        {groups.map((g) => (
          <button
            key={g}
            aria-pressed={group === g}
            onClick={() => change(query, g)}
          >
            {g}
            {g === "Saved" ? " (" + saved.length + ")" : ""}
          </button>
        ))}
      </nav>
      <div className="shelf-body">
        <div>
          <p className="rubric" id="catalogue-count" tabIndex={-1} role="status">
            {results.length} {results.length === 1 ? "entry" : "entries"} ·{" "}
            {group === "Saved" ? "Saved on this browser" : group}
          </p>
          {!results.length && (
            <p className="empty-shelf">
              {group === "Saved" && !saved.length
                ? "Use the bookmark beside a piece to keep it here. Your list stays in this browser."
                : collection && term
                  ? "No results in " + group + ". Try another name or year."
                  : "No catalogue entries here."}{" "}
              {term ? (
                <a
                  className="tool-link"
                  href={"/library/research?q=" + encodeURIComponent(term)}
                >
                  Search the entire site for “{term}” →
                </a>
              ) : (
                <button onClick={() => change("", "All")}>Browse all →</button>
              )}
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
            <button
              className="ink-button"
              onClick={() => {
                const url = new URL(location.href);
                url.searchParams.set("show", String(limit + 20));
                history.replaceState(null, "", url);
                setLimit(limit + 20);
              }}
            >
              Show more ↓
            </button>
          )}
        </div>
        <aside>
          <h2>Explore the collection</h2>
          <Link href="/my-liverpool">My Liverpool →</Link>
          <Link href="/looking-back/managers">Managers →</Link>
          <Link href="/players">Player directory →</Link>
          <Link href="/library/trails">Reading trails →</Link>
          <Link href="/library/annual">The 2026 annual →</Link>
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
