"use client";
import { useEffect, useState } from "react";
import { filterPlayers, seasonRows, type DirectoryEntry } from "@/lib/content/directory-filter";
export function Directory({ rows }: { rows: DirectoryEntry[] }) {
  const [q, search] = useState(""),
    [season, choose] = useState(""),
    [kind, select] = useState("");
  // Keep the search private to this history entry. Restore it before
  // returning focus to the link the reader followed.
  useEffect(() => {
    const saved = history.state?.playerDirectory;
    if (!saved || saved.hash !== location.hash) return;
    queueMicrotask(() => {
      search(saved.q);
      choose(saved.season);
      select(saved.kind);
    });
    const frame = requestAnimationFrame(() => {
      const entry = document.getElementById(saved.id);
      if (!(entry instanceof HTMLDetailsElement)) return;
      entry.open = true;
      const link = Array.from(entry.querySelectorAll("a")).find(a => a.href === saved.href);
      link?.focus({ preventScroll: true });
      link?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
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
            {[...new Set(rows.flatMap((p) => seasonRows(p).map((r) => r.season)))]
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
        <details
          className="reg-person"
          id={p.id}
          key={p.id}
          onClick={(event) => {
            const link = event.target instanceof Element && event.target.closest("a");
            if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
            history.replaceState({
              ...history.state,
              playerDirectory: { q, season, kind, id: p.id, href: link.href, hash: location.hash },
            }, "");
          }}
        >
          <summary>
            {p.name}
            <small>
              {[
                p.role,
                p.bio && "Biography",
                seasonRows(p).length > 0 &&
                  seasonRows(p).length +
                    " season " +
                    (seasonRows(p).length === 1 ? "record" : "records"),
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
          {p.early.length > 0 && (
            <>
              <p><strong>Early season records</strong></p>
              <nav className="early-records" aria-label={p.name + " before 1959–60"}>
                {p.early.map((r) => (
                  <a key={r.season} href={"/looking-back/seasons/" + r.season}>
                    {r.season.replace("-", "–")} · {r.label}
                  </a>
                ))}
              </nav>
            </>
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
