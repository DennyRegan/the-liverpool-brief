"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { seasonName, gamePath, points } from "@/lib/league";
import type { Campaign } from "@/lib/statistics";
function listen(update: () => void) {
  const media = matchMedia("(max-width:680px)");
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
export function Positions({ seasons }: { seasons: Campaign[] }) {
  const [index, set] = useState(seasons.length - 1);
  const s = seasons[index];
  const compact = useSyncExternalStore(
    listen,
    () => matchMedia("(max-width:680px)").matches,
    () => false,
  );
  const width = compact ? 490 : 1000;
  const x = (i: number) =>
    seasons.length === 1 ? width / 2 : 55 + (i * (width - 85)) / (seasons.length - 1);
  const y = (r: Campaign) => 29 + (r.position - 1) * 9 + (r.division === "Second Division" ? 212 : 0);
  const lower = seasons.some((r) => r.division === "Second Division");
  const height = lower ? 448 : 235;
  const titles = seasons.filter((r) => r.position === 1 && r.division !== "Second Division").length;
  return (
    <>
      <h2>Final league positions</h2>
      <p>
        {titles} top-flight {titles === 1 ? "title" : "titles"} · Gold marks first place in each division.
        Breaks in the line mark gaps in the league record or a change of tier.
      </p>
      <div className="finish-chart">
        <svg
          viewBox={"0 0 " + width + " " + height}
          aria-hidden="true"
          onPointerDown={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            const ratio = (((e.clientX - box.left) / box.width) * width - 55) / (width - 85);
            set(Math.max(0, Math.min(seasons.length - 1, Math.round(ratio * (seasons.length - 1)))));
          }}
        >
          {(lower ? [0, 212] : [0]).map((d) => (
            <g key={d} transform={"translate(0 " + d + ")"}>
              <text x="55" y="17">
                {d ? "Second tier" : "Top flight"}
              </text>
              {[1, 5, 10, 15, 20].map((k) => (
                <g key={k} transform={"translate(0 " + (29 + (k - 1) * 9) + ")"}>
                  <text x="12" y="5">
                    {k}
                  </text>
                  <path d={"M50 0H" + (width - 22)} stroke="#ffffff36" />
                </g>
              ))}
            </g>
          ))}
          {seasons.map((r, i) => {
            const prev = seasons[i - 1];
            return prev &&
              parseInt(prev.id) + 1 === parseInt(r.id) &&
              (prev.division === "Second Division") === (r.division === "Second Division") ? (
              <line
                key={r.id}
                x1={x(i - 1)}
                y1={y(prev)}
                x2={x(i)}
                y2={y(r)}
                stroke="#fff4dd"
                strokeWidth={compact ? 1.3 : 2}
              />
            ) : null;
          })}
          {seasons.map((r, i) => (
            <circle
              key={r.id}
              cx={x(i)}
              cy={y(r)}
              r={(r.position === 1 ? 5 : 3) * (compact ? 0.65 : 1)}
              fill={r.position === 1 ? "#f7bf56" : "#fff4dd"}
            />
          ))}
          <line x1={x(index)} x2={x(index)} y1="22" y2={height - 6} stroke="white" strokeDasharray="4 5" />
          <circle cx={x(index)} cy={y(s)} r="8" fill="#b81927" stroke="white" strokeWidth="3" />
        </svg>
        {seasons.length > 1 && (
          <>
            <input
              style={{ width: 100 - 8500 / width + "%", marginLeft: 5500 / width + "%" }}
              type="range"
              aria-label="Explore final positions"
              aria-valuetext={seasonName(s.id) + ", position " + s.position}
              min={0}
              max={seasons.length - 1}
              value={index}
              onChange={(e) => set(+e.target.value)}
            />
            <div>
              <span>{seasonName(seasons[0].id)}</span>
              <span>{seasonName(seasons.at(-1)!.id)}</span>
            </div>
          </>
        )}
      </div>
      <div className="stats-focus">
        <button aria-label="Previous season" disabled={!index} onClick={() => set(index - 1)}>
          ←
        </button>
        <div aria-live="polite">
          <h3>
            {seasonName(s.id)} · {s.position === 1 ? "Champions" : "Position " + s.position}
          </h3>
          <p>
            {s.division} · {points(s.id, s.games).at(-1)} points · {s.games.length} played
          </p>
          <Link href={gamePath(s.id)}>Results →</Link> {s.href && <Link href={s.href}>Season record →</Link>}
        </div>
        <button
          aria-label="Next season"
          disabled={index === seasons.length - 1}
          onClick={() => set(index + 1)}
        >
          →
        </button>
      </div>
    </>
  );
}
