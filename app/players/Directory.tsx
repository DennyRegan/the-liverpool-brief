"use client";
import { useEffect, useState } from "react";
import { filterPlayers, type Entry } from "@/lib/content/directory-filter";
export function Directory({ rows }: { rows: Entry[] }) {
  const [q, search] = useState(""),
    [season, choose] = useState(""),
    [kind, select] = useState("");
  // A fragment targets the existing directory entry, including on Back/Forward.
  // Keep the native disclosure interactive afterwards.
  useEffect(() => {
    function reveal() {
      const entry = document.getElementById(window.location.hash.slice(1));
      if (!(entry instanceof HTMLDetailsElement) || !entry.matches(".reg-person")) return;
      entry.open = true;
      entry.querySelector("summary")?.focus({ preventScroll: true });
      entry.scrollIntoView({ block: "start" });
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  const filtered = filterPlayers(rows, q, season, kind);
  return (
    <>
      <div className="reg-controls">
        <label>
          Player name
          <input
            type="search"
            placeholder="Try Dalglish"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label>
          Season
          <select value={season} onChange={(e) => choose(e.target.value)}>
            <option value="">All seasons</option>
            {[...new Set(rows.flatMap((p) => p.rows.map((r) => r.season)))]
              .sort()
              .reverse()
              .map((s) => (
                <option key={s} value={s}>
                  {s.replace("-", "–")}
                </option>
              ))}
          </select>
        </label>
        <label>
          Show
          <select value={kind} onChange={(e) => select(e.target.value)}>
            <option value="">All players</option>
            <option value="bio">With biographies</option>
            <option value="writing">With related reading</option>
            <option value="top">Top scorers</option>
          </select>
        </label>
        <button
          onClick={() => {
            search("");
            choose("");
            select("");
          }}
        >
          Reset
        </button>
      </div>
      <p role="status">
        {filtered.length} {filtered.length === 1 ? "player" : "players"} · A–Z
        by first name
      </p>
      {filtered.map((p) => (
        <details className="reg-person" id={p.id} key={p.id}>
          <summary>
            {p.name}
            <small>
              {[
                p.role,
                p.bio && "Biography",
                p.rows.length > 0 &&
                  p.rows.length +
                    " season " +
                    (p.rows.length === 1 ? "record" : "records"),
              ]
                .filter(Boolean)
                .join(" · ")}
            </small>
          </summary>
          {p.bio && (
            <a href={"/looking-back/biographies/" + p.id}>
              Read the biography →
            </a>
          )}
          {p.page && <a href={"/players/" + p.id}>Article collection →</a>}
          {p.rows.length > 0 && (
            <nav aria-label={p.name + " seasons"}>
              {p.rows.map((r) => (
                <a key={r.season} href={"/looking-back/seasons/" + r.season}>
                  {r.season.replace("-", "–")}
                  {r.goals !== undefined
                    ? " · Top scorer, " + r.goals + " goals"
                    : ""}
                </a>
              ))}
            </nav>
          )}
          {p.writing.map((w) => (
            <a key={w.href} href={w.href}>
              {w.title} →
            </a>
          ))}
        </details>
      ))}
    </>
  );
}
