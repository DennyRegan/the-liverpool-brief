"use client";

import { Save } from "@/app/components/Save";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Campaign, Moment } from "@/lib/content/timeline";
import {
  chapters,
  chapterIndex,
  nearest,
  onRoute,
  routes,
  searchTimeline,
  type Route,
} from "@/lib/timeline-view";
import { League } from "./League";

type Data = { moments: Moment[]; league: Campaign[] };

const path = "/looking-back/timeline";
function picture(item: Moment) {
  if (item.topic === "Anfield" && item.year > 1990) return "kop";
  if (item.topic === "Women") return "shirts";
  if (item.topic === "League" && item.year < 1959) return item.year < 1939 ? "terrace" : "boots";
  if (item.topic === "Europe" && !item.match) return "lights";
  if (item.match) return item.topic === "Europe" ? "lights" : "boots";
  return chapters[chapterIndex(item)][2];
}

export function Timeline({ moments, league }: Data) {
  const [selection, setSelection] = useState({ id: moments[0].id, route: "All history" as Route });
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState<number>();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { route, id } = selection;
  const list = moments.filter((m) => onRoute(m, route, league));
  const index = Math.max(
    0,
    list.findIndex((m) => m.id === id),
  );
  const item = list[index],
    previous = list[index - 1],
    next = list[index + 1];
  const record = league.find((r) => r.season === item.season);
  const chapter = chapterIndex(item);
  const useRecord =
    !!record &&
    (item.topic === "Season" ||
      !!item.match ||
      item.topic === "League" ||
      item.id.startsWith(record.season + "-"));
  const memory = item.topic === "Remembrance";
  const start = list[0].year,
    end = list.at(-1)!.year;
  const percent = (y: number) => (100 * (y - start)) / Math.max(1, end - start);
  const results = searchTimeline(list, league, query);
  const ticks = Array.from(
    { length: Math.floor(end / 10) - Math.floor(start / 10) },
    (_, i) => (Math.floor(start / 10) + i + 1) * 10,
  ).filter((y) => percent(y) > 7 && percent(y) < 93);
  useEffect(() => {
    function restore() {
      const [slug, theme] = location.hash.slice(1).split("/");
      const current = moments.find((m) => m.id === slug) ?? moments[0];
      const lane = routes.find((r) => r.replaceAll(" ", "-").toLowerCase() === theme);
      setSelection({ id: current.id, route: lane && onRoute(current, lane, league) ? lane : "All history" });
      setCopied(false);
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, [moments, league]);

  function show(to: Moment, lane = route, replace = false) {
    setSelection({ id: to.id, route: lane });
    setCopied(false);
    const hash = to.id + (lane === "All history" ? "" : "/" + lane.replaceAll(" ", "-").toLowerCase());
    if (location.hash !== "#" + hash)
      window.history[replace ? "replaceState" : "pushState"](null, "", path + location.search + "#" + hash);
  }
  function choose(to: Moment, lane = route) {
    dialog.current?.close();
    show(to, lane);
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest(".reader")?.scrollIntoView({ block: "start" });
  }
  function changeRoute(to: Route) {
    const subset = moments.filter((m) => onRoute(m, to, league));
    show(subset.find((m) => m === item) ?? subset[0], to);
  }
  function openIndex() {
    setQuery("");
    dialog.current?.showModal();
  }

  return (
    <>
      <div className="time-title">
        <div>
          <Link href="/looking-back">← The History</Link>
          <h1>
            Liverpool FC <em>Timeline</em>
          </h1>
        </div>
        <div className="timeline-shortcuts">
          <button onClick={() => {
            const title = document.getElementById("league-title");
            title?.focus({ preventScroll: true });
            title?.scrollIntoView({ block: "start" });
          }}>Compare seasons ↓</button>
          <button className="find-year" aria-haspopup="dialog" onClick={openIndex}>
            <svg
              width="19"
              height="19"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <circle cx="8" cy="8" r="6" />
              <path d="M13 13l6 6" />
            </svg>
            Find a moment
          </button>
        </div>
      </div>
      <nav className="time-routes" aria-label="Follow a theme">
        {routes.map((r) => (
          <button key={r} aria-pressed={r === route} onClick={() => changeRoute(r)}>
            {r}
          </button>
        ))}
      </nav>
      <section aria-label="Timeline reader" className="reader">
        <div className="stepping">
          <button onClick={() => show(previous)} disabled={!previous} aria-label="Previous moment">
            ←
          </button>
          <span>
            {route === "All history"
              ? "Chapter " + String(chapter + 1).padStart(2, "0") + "  ·  " + chapters[chapter][1]
              : route}
          </span>
          <small>
            {index + 1} / {list.length}
          </small>
          <button onClick={() => show(next)} disabled={!next} aria-label="Next moment">
            →
          </button>
        </div>
        <div className="ruler">
          <div className="marks" aria-hidden="true">
            {Array.from(new Set(list.map((m) => m.year))).map((y) => (
              <i key={y} style={{ left: percent(y) + "%" }} />
            ))}
          </div>
          <input
            type="range"
            min={start}
            max={end}
            value={draft ?? item.year}
            aria-label="Explore by year"
            aria-valuetext={item.date + " · " + item.title}
            onChange={(e) => {
              const year = Number(e.target.value);
              setDraft(year);
              show(nearest(list, year), route, true);
            }}
            onKeyDown={(e) => {
              if (e.key === "End" || e.key === "Home") {
                e.preventDefault();
                setDraft(undefined);
                show(e.key === "Home" ? list[0] : list.at(-1)!, route, true);
                return;
              }
              if (["ArrowRight", "ArrowUp", "ArrowDown", "ArrowLeft"].includes(e.key)) {
                e.preventDefault();
                setDraft(undefined);
                const target = ["ArrowRight", "ArrowUp"].includes(e.key) ? next : previous;
                if (target) show(target, route, true);
              }
            }}
            onPointerUp={() => setDraft(undefined)}
            onPointerCancel={() => setDraft(undefined)}
            onBlur={() => setDraft(undefined)}
            onKeyUp={() => setDraft(undefined)}
          />
          <div className="tick-labels">
            {[start, ...ticks, end].map((y) => (
              <button
                key={y}
                className={
                  y === start || y === end
                    ? "edge"
                    : y % 30 === 0 && percent(y) > 18 && percent(y) < 82
                      ? "major"
                      : y % 20 === 0 && percent(y) > 12 && percent(y) < 88
                        ? "mid"
                        : ""
                }
                style={{ left: percent(y) + "%" }}
                onClick={() => show(y === start ? list[0] : nearest(list, y))}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
        <article className={memory ? "moment memory" : "moment"} aria-label="Selected moment">
          <div className="moment-copy">
            <div aria-live="polite" aria-atomic="true">
              <p className="when">{item.date}</p>
              <h2 ref={heading} tabIndex={-1}>
                {item.title}
              </h2>
            </div>
            {item.match && !useRecord && <p className="fixture-score">{item.match}</p>}
            <p className="account">{item.text}</p>
            <div className="time-tools">
              <details key={item.id}>
                <summary>Sources ({item.sources.length})</summary>
                {item.sources.map((s, i) => (
                  <a key={s.href} href={s.href} target="_blank" rel="noreferrer">
                    {item.sources.length > 1 ? i + 1 + ". " : ""}
                    {s.label} ↗
                  </a>
                ))}
              </details>
              <Save
                href={
                  item.topic === "Season"
                    ? record?.href
                    : item.match || item.id.startsWith("story-")
                      ? item.reading[0]?.href
                      : path + "#" + item.id
                }
                title={item.title}
              />
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      location.hash ? location.href : location.href + "#" + id,
                    );
                    setCopied(true);
                  } catch {
                    window.prompt("Copy this link", location.href);
                  }
                }}
              >
                {copied ? "Link copied" : "Copy link"}
              </button>
            </div>
          </div>
          {useRecord && record ? (
            <aside className="record-print">
              <p>
                {item.match ? "Match Revisited" : "Season record"} · {record.season.replace("-", "–")}
              </p>
              <h3>{item.match ?? (record.position === 1 ? "Champions" : "Position " + record.position)}</h3>
              {item.match && <Link href={item.reading[0].href}>Read the match report →</Link>}
              <dl>
                <div>
                  <dt>League</dt>
                  <dd>
                    {record.division}
                    {item.match ? " · " + record.position : ""}
                  </dd>
                </div>
                {record.manager && (
                  <div>
                    <dt>Manager</dt>
                    <dd>{record.manager}</dd>
                  </div>
                )}
                {record.scorer && (
                  <div>
                    <dt>Top scorer</dt>
                    <dd>{record.scorer}</dd>
                  </div>
                )}
                {!!record.honours?.length && (
                  <div>
                    <dt>Honours</dt>
                    <dd>{record.honours.join(", ")}</dd>
                  </div>
                )}
              </dl>
              {record.href ? (
                <Link href={record.href}>Explore the season →</Link>
              ) : (
                <a href={record.source}>View league record ↗</a>
              )}
            </aside>
          ) : (
            !memory && (
              <figure>
                <Image
                  alt=""
                  width={760}
                  height={504}
                  loading="eager"
                  sizes="(max-width: 720px) 94vw, 48vw"
                  src={"/prints/" + picture(item) + ".webp"}
                />
                <figcaption>Artist’s impression · AI illustration</figcaption>
              </figure>
            )
          )}
        </article>
        <nav className="turn-page" aria-label="Adjacent moments">
          {previous ? (
            <button onClick={() => choose(previous)}>
              <small>← {previous.date}</small>
              {previous.title}
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button onClick={() => choose(next)}>
              <small>{next.date} →</small>
              {next.title}
            </button>
          ) : (
            <button onClick={() => choose(list[0])}>
              <small>Return to the beginning ↗</small>
              {list[0].title}
            </button>
          )}
        </nav>
      </section>
      {!memory && ((!useRecord && record) || item.reading.length > 0) && (
        <aside className={useRecord ? "connections reading-only" : "connections"}>
          {!useRecord && record && (
            <div>
              <h2>{record.season.replace("-", "–")}</h2>
              <p>
                {record.division} · {record.position === 1 ? "Champions" : "Position " + record.position}
              </p>
              {record.manager && <p>Managed by {record.manager}</p>}
              {record.scorer && <p>Top scorer · {record.scorer}</p>}
              {record.href ? (
                <Link href={record.href}>Explore the season →</Link>
              ) : (
                <a href={record.source}>League record ↗</a>
              )}
            </div>
          )}
          {item.reading.length > 0 && (
            <div>
              <h2>Further reading</h2>
              {item.reading.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label} →
                </Link>
              ))}
            </div>
          )}
        </aside>
      )}
      <section className="chapter-guide">
        <h2>Explore an era</h2>
        <div>
          {chapters.map(([year, name], i) => {
            const first = moments.find((m) => chapterIndex(m) === i);
            return (
              first && (
                <button
                  key={year}
                  aria-current={chapter === i ? "true" : undefined}
                  onClick={() => choose(first, "All history")}
                >
                  <span>
                    {year}–{chapters[i + 1]?.[0] ?? moments.at(-1)!.year}
                  </span>
                  {name}
                </button>
              )
            );
          })}
        </div>
      </section>
      <League key={record?.season ?? "all"} rows={league} initial={record?.season} />
      <details className="method">
        <summary>About the timeline and its sources</summary>
        <p>
          This is a selection from the club’s history. Each entry links to its evidence or to the full record
          in Looking Back. Years without a day or month reflect the precision of the source. Season summaries
          appear at the end of a campaign, with no invented match date. The year control finds the nearest
          entry in your chosen theme.
        </p>
        <p>
          The men’s league chart starts with the Lancashire League. It omits the suspended national
          competitions during both world wars, including the abandoned 1939–40 season. Positions before
          1959–60 come from the{" "}
          <a href="https://www.fchd.info/LIVERPOO.HTM">Football Club History Database</a>. Later figures come
          from the <Link href="/looking-back/seasons">season archive</Link>. The illustrations evoke the
          period and are not historical photographs.
        </p>
      </details>
      <dialog ref={dialog} aria-labelledby="index-heading" className="time-index">
        <header>
          <h2 id="index-heading">Find a moment</h2>
          <button onClick={() => dialog.current?.close()} aria-label="Close search">
            ×
          </button>
        </header>
        <input
          type="search"
          autoFocus
          placeholder="Year, name, match or season"
          aria-label="Search this timeline"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <p role="status">
          {route} · {results.length} {results.length === 1 ? "result" : "results"}
        </p>
        {route !== "All history" && (
          <button className="clear-route" onClick={() => changeRoute("All history")}>
            Search all history
          </button>
        )}
        <div key={query + route}>
          {results.length ? (
            results.map((m) => (
              <button key={m.id} onClick={() => choose(m)}>
                <span>{m.date}</span>
                {m.title}
              </button>
            ))
          ) : (
            <p>Try another name or year.</p>
          )}
        </div>
      </dialog>
    </>
  );
}
