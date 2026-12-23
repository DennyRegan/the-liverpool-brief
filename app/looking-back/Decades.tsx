"use client";
import { useSyncExternalStore } from "react";
import type { Decade } from "@/lib/content/hub";
import { machinePath } from "@/lib/machine-path";
import { seasonName } from "@/lib/league";

function code(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("");
}
function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}
export function Decades({ items }: { items: Decade[] }) {
  const hash = useSyncExternalStore(
    subscribe,
    () => location.hash,
    () => null,
  );
  const d =
    items.find((i) => hash === "#" + i.start + "s") ??
    items.find((i) => i.start === 1970) ??
    items[0];
  const divisions = [...new Set(d.seasons.map((s) => s.division))];
  const mixed = divisions.length > 1;
  return (
    <div className="hub-era">
      <nav aria-label="Choose a decade">
        {items.map((i) => (
          <a
            key={i.start}
            id={i.start + "s"}
            href={hash === null && i.histories.length
              ? "/looking-back/seasons#" + i.histories[0]
              : "#" + i.start + "s"}
            aria-current={i === d ? "true" : undefined}
          >
            {i.start}s
          </a>
        ))}
      </nav>
      <div className="hub-spread" aria-live="polite">
        <div>
          <h3>League finishes · {d.start}s</h3>
          <p>
            By season starting year ·{" "}
            {divisions
              .map((name) => (mixed ? code(name) + " " + name : name))
              .join(" / ")}
          </p>
          <div className="hub-plot">
            {Array.from({ length: 10 }, (_, n) => {
              const y = d.start + n;
              const s = d.seasons.find((c) => c.year === y);
              const history = d.histories.find(id => id.startsWith(String(y)));
              const caption =
                s && [seasonName(s.id), s.division, s.finish].join(" · ");
              return s ? (
                <a
                  key={y}
                  href={s.href}
                  aria-label={[
                    s.position,
                    String(y).slice(-2),
                    mixed ? code(s.division) : "",
                    "·",
                    caption,
                  ].filter(Boolean).join(" ")}
                  title={caption}
                  data-title={s.position === 1}
                >
                  <b>{s.position}</b>{" "}
                  <span
                    style={{
                      height: (24 - s.position) * (mixed ? 2.76 : 3.15) + "%",
                    }}
                  />
                  <small>{String(y).slice(-2)}</small>{" "}
                  {mixed && (
                    <em className="hub-division">{code(s.division)}</em>
                  )}
                </a>
              ) : history ? (
                <a
                  key={y}
                  className="hub-history-gap"
                  href={"/looking-back/seasons/" + history}
                  aria-label={seasonName(history) + " season history · no League finish"}
                >
                  –<small>{String(y).slice(-2)}</small>
                  {mixed && <em className="hub-division">–</em>}
                </a>
              ) : (
                <span
                  key={y}
                  aria-label={y + " · No completed season in the records"}
                >
                  –<small>{String(y).slice(-2)}</small>
                  {mixed && <em className="hub-division">–</em>}
                </span>
              );
            })}
          </div>
          <p>
            Select a bar to open its record.
            {d.seasons.length < 10
              ? " A dash means no League finish is shown. Select a linked year to read its season history."
              : ""}
          </p>
        </div>
        <aside>
          {d.story && (
            <a className="hub-event" href={d.story.href}>
              <small>From the timeline · {d.story.date}</small>
              <strong>{d.story.title} →</strong>
            </a>
          )}
          <h3>Open a year</h3>
          <div className="hub-years">
            {d.years.map((y) => (
              <a key={y} href={machinePath(y)}>
                {y}
              </a>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
