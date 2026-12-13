"use client";
import { useSyncExternalStore } from "react";
import type { trails } from "@/lib/content/trails";
import { Save } from "@/app/components/Save";
function subscribe(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
export function Trails({ paths }: { paths: ReturnType<typeof trails> }) {
  const hash = useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1),
    () => "",
  );
  const index = Math.max(
    0,
    paths.findIndex((t) => t[0].href === hash),
  );
  const path = paths[index];
  if (!path) return <p>No trails available.</p>;
  return (
    <>
      <div className="reg-controls">
        <label>
          Start with
          <select
            value={path[0].href}
            onChange={(e) => (location.hash = e.target.value)}
          >
            {paths.map(([p]) => (
              <option value={p.href} key={p.href}>
                {p.title}
              </option>
            ))}
          </select>
        </label>
        <button
          onClick={() =>
            (location.hash = paths[(index + 1) % paths.length][0].href)
          }
        >
          Another trail →
        </button>
      </div>
      <ol aria-live="polite">
        {path.map((p, i) => (
          <li key={p.href} className="reg-season">
            <div>
              <small>
                0{i + 1} / 03 · {p.kind}
              </small>
              {p.reasons.length > 0 && <p>Linked by {p.reasons.join(" · ")}</p>}
            </div>
            <div>
              <h2>
                <a href={p.href}>{p.title} →</a>
              </h2>
              <Save href={p.href} title={p.title} />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
