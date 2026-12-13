"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { machinePath } from "@/lib/machine-path";
export function Controls({ years, year }: { years: number[]; year: number }) {
  const router = useRouter();
  const [message, set] = useState("");
  const i = years.indexOf(year);
  const decade = Math.floor(year / 10) * 10;
  const decades = [...new Set(years.map((y) => Math.floor(y / 10) * 10))];
  const adjacent = (step: number) =>
    years[i + step] ? (
      <Link aria-label={"Open " + years[i + step]} href={machinePath(years[i + step])}>
        {step < 0 ? "← " : ""}
        {years[i + step]}
        {step > 0 ? " →" : ""}
      </Link>
    ) : (
      <span />
    );
  return (
    <nav className="tm-controls" aria-label="Time machine">
      <div className="tm-wheel">
        {adjacent(-1)}
        <label>
          <span className="sr-only">Choose a year</span>
          <select value={year} onChange={(e) => router.push(machinePath(+e.target.value))}>
            {decades.map((d) => (
              <optgroup key={d} label={d + "s"}>
                {years
                  .filter((y) => y >= d && y < d + 10)
                  .map((y) => (
                    <option value={y} key={y}>
                      {y}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        {adjacent(1)}
      </div>
      <div className="tm-dial">
        {decades.map((d) => (
          <Link
            key={d}
            prefetch={false}
            href={machinePath(years.find((y) => y >= d)!)}
            aria-label={"Explore the " + d + "s"}
            aria-current={d === decade ? "true" : undefined}
          >
            {d}s
          </Link>
        ))}
      </div>
      <div className="tm-years">
        {Array.from({ length: 10 }, (_, n) => decade + n).map((y) =>
          years.includes(y) ? (
            <Link
              key={y}
              prefetch={false}
              href={machinePath(y)}
              aria-current={y === year ? "page" : undefined}
            >
              {y}
            </Link>
          ) : (
            <span key={y} title="Outside available records">
              {y}
            </span>
          ),
        )}
      </div>
      <div className="tm-actions">
        <button
          onClick={() =>
            router.push(
              machinePath(years[(i + 1 + Math.floor(Math.random() * (years.length - 1))) % years.length]),
            )
          }
        >
          Surprise me ↗
        </button>
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.origin + machinePath(year));
              set("Link copied");
            } catch {
              set("Copy the address above");
            }
          }}
          aria-live="polite"
        >
          {message || "Copy year link"}
        </button>
      </div>
    </nav>
  );
}
