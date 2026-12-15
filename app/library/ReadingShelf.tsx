"use client";
import { useState, useEffect } from "react";
import {
  pauseKey,
  positionPrefix,
  readingShelf,
  type Place,
} from "@/lib/reading-progress";
import { readingRow } from "@/lib/library-search";
import { readPreference } from "../components/preferences";
import type { LibraryRow } from "@/lib/content/library";

export function ReadingShelf({ rows }: { rows: LibraryRow[] }) {
  const [items, setItems] = useState<{ row: LibraryRow; place: Place }[]>([]);
  const [paused, setPaused] = useState(false);
  const [expanded, expand] = useState(false);
  const [message, say] = useState("");
  useEffect(() => {
    function refresh() {
      const shelf = readingShelf(rows, readPreference);
      setItems(shelf.map(({ row, place }) => ({ row: readingRow(row), place })));
      setPaused(!!readPreference(pauseKey));
    }
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [rows]);
  function remove(row: LibraryRow) {
    try {
      localStorage.removeItem(positionPrefix + row.href);
      setItems(items.filter((i) => i.row.href !== row.href));
      say("Removed “" + row.title + "” from unfinished reading.");
    } catch {
      say("This browser couldn’t remove the position.");
    }
  }
  return (
    <section className="reading-shelf" aria-label="Reading progress">
      {items.length > 0 && !paused && (
        <>
          <h2>Pick up where you left off</h2>
          <ol>
            {items
              .slice(0, expanded ? items.length : 3)
              .map(({ row, place }) => (
                <li key={row.href}>
                  <a href={row.href + "#resume"}>
                    <span>
                      <small>
                        {row.group} · {row.detail}
                      </small>
                      <strong>{row.title}</strong>
                    </span>
                    <span className="reading-meter">
                      Resume at {place.pct}% →
                      <span aria-hidden="true">
                        <i style={{ width: place.pct + "%" }} />
                      </span>
                    </span>
                  </a>
                  <button
                    aria-label={"Remove reading position for " + row.title}
                    title="Remove position"
                    onClick={() => remove(row)}
                  >
                    ×
                  </button>
                </li>
              ))}
          </ol>
          {items.length > 3 && (
            <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
              {expanded
                ? "Show fewer"
                : "All unfinished pieces (" + items.length + ")"}
            </button>
          )}
        </>
      )}
      <details>
        <summary>
          Reading progress · {paused ? "Paused" : "On this browser"}
        </summary>
        <p>
          Positions stay in this browser. Pausing hides your list and stops
          recording new positions. Series checkmarks are managed on each series
          page. Your saved bookmarks stay separate.
        </p>
        <button
          onClick={() => {
            try {
              if (paused) localStorage.removeItem(pauseKey);
              else localStorage.setItem(pauseKey, "1");
              setPaused(!paused);
              window.dispatchEvent(new Event("tlb-settings"));
              say("");
            } catch {
              say("Your browser blocked this setting.");
            }
          }}
        >
          {paused ? "Turn reading progress on" : "Pause reading progress"}
        </button>
        {!!items.length && (
          <button
            onClick={() => {
              if (
                !confirm(
                  "Remove all reading positions from this browser? Your bookmarks will stay saved.",
                )
              )
                return;
              try {
                for (const k of Object.keys(localStorage))
                  if (k.startsWith(positionPrefix)) localStorage.removeItem(k);
                setItems([]);
                say("Reading positions cleared.");
              } catch {
                say("This browser couldn’t clear every position.");
              }
            }}
          >
            Clear all positions
          </button>
        )}
      </details>
      <p role="status">{message}</p>
    </section>
  );
}
