"use client";
import { useState, useSyncExternalStore } from "react";
import {
  chapterProgress,
  finishedKey,
  type SeriesGuide,
  type Chapter,
} from "@/lib/series-progress";
import { pauseKey, positionPrefix } from "@/lib/reading-progress";
import { readPreference, usePreference } from "./preferences";
import "./series-reader.css";

function subscribe(update: () => void) {
  const events = ["storage", "tlb-settings", "pageshow"];
  events.forEach((e) => window.addEventListener(e, update));
  return () => events.forEach((e) => window.removeEventListener(e, update));
}
function useChapters(guide: SeriesGuide) {
  const keys = guide.chapters.flatMap((c) => [
    finishedKey(c.href),
    positionPrefix + c.href,
  ]);
  const values = useSyncExternalStore(
    subscribe,
    () =>
      JSON.stringify([readPreference(pauseKey), ...keys.map(readPreference)]),
    () => "[]",
  );
  const [paused, ...data] = JSON.parse(values) as string[];
  const records = new Map(keys.map((key, i) => [key, data[i]]));
  return {
    paused,
    ...chapterProgress(guide.chapters, (k) => records.get(k) ?? ""),
  };
}

export function MarkRead({ href, number }: { href: string; number: number }) {
  const [paused] = usePreference(pauseKey);
  const key = finishedKey(href);
  const [raw] = usePreference(key);
  const [error, setError] = useState(false);
  const done = raw === "1";
  if (paused) return null;
  return (
    <div className="chapter-mark">
      <button
        type="button"
        aria-label={(done ? "✓ Read · Undo" : "Mark as read") + " · Part " + number}
        aria-pressed={done}
        onClick={() => {
          try {
            if (done) localStorage.removeItem(key);
            else {
              localStorage.setItem(key, "1");
              localStorage.removeItem(positionPrefix + href);
            }
            window.dispatchEvent(new Event("tlb-settings"));
            setError(false);
          } catch {
            setError(true);
          }
        }}
      >
        {done ? "✓ Read · Undo" : "Mark as read"}
      </button>
      {error && (
        <span role="alert">Your browser couldn’t save this change.</span>
      )}
    </div>
  );
}

function destination(c: Chapter, resume?: number) {
  return c.href + (resume ? "#resume" : "");
}

export function SeriesShortcut({ guide }: { guide: SeriesGuide }) {
  const { target, count, paused, resume } = useChapters(guide);
  if (paused || !count || !target || resume) return null;
  return (
    <a className="chapter-shortcut" href={target.href}>
      <small>
        {guide.title} · {count} of {guide.total} read
      </small>
      Part {target.number} · {target.title} →
    </a>
  );
}

export function ChapterGuide({
  guide,
  excerpts,
}: {
  guide: SeriesGuide;
  excerpts: string[];
}) {
  const { count, minutes, target, resume, parts, paused } = useChapters(guide);
  const { chapters, total } = guide;
  if (!chapters.length) return null;
  const first = chapters[0];
  const all = chapters.length === total;
  const duration =
    minutes < 60
      ? minutes + " min"
      : Math.floor(minutes / 60) +
        " hr" +
        (minutes % 60 ? " " + (minutes % 60) + " min" : "");
  const initial = !count && !resume;
  return (
    <>
      <section className="chapter-desk" aria-label="Series progress">
        <div aria-live="polite">
          <p>
            {paused
              ? "Reading progress paused"
              : !target
                ? all
                  ? "Series complete"
                  : "All published parts read"
                : initial
                  ? "About " + duration + " to read"
                  : count + " of " + chapters.length + " parts read"}
            {!paused &&
              !initial &&
              !!minutes &&
              " · About " + duration + " left"}
          </p>
          <a
            className="chapter-action"
            href={
              paused
                ? first.href
                : target
                  ? destination(target, resume)
                  : first.href
            }
          >
            {paused || (!count && !resume)
              ? "Start reading"
              : !target
                ? "Read again"
                : resume
                  ? "Resume part " + target.number + " at " + resume + "%"
                  : "Continue with part " + target.number}{" "}
            →
          </a>
        </div>
        <nav aria-label="Jump to a part">
          {chapters.map((c, i) => (
            <a
              key={c.href}
              href={"#part-" + c.number}
              data-state={
                paused
                  ? ""
                  : parts[i].done
                    ? "read"
                    : c === target
                      ? "next"
                      : ""
              }
              aria-label={
                "Part " +
                c.number +
                " · " +
                c.title +
                (!paused && parts[i].done ? ", read" : "")
              }
            >
              {c.number}
            </a>
          ))}
        </nav>
        <small>
          {paused
            ? "Manage reading progress in the Library."
            : "Mark parts as read here or at the end of each part. Progress stays in this browser."}
        </small>
      </section>
      <ol className="chapter-list">
        {chapters.map((c, i) => {
          const pct = paused ? undefined : parts[i].place?.pct;
          return (
            <li id={"part-" + c.number} tabIndex={-1} key={c.href}>
              <span className="chapter-no" aria-hidden="true">
                {String(c.number).padStart(2, "0")}
              </span>
              <div>
                <p className="chapter-meta">
                  Part {c.number} · {c.minutes} min read
                </p>
                <h2>
                  <a href={c.href}>{c.title}</a>
                </h2>
                <p>{excerpts[i]}</p>
                {pct && (
                  <a className="chapter-resume" href={destination(c, pct)}>
                    Resume at {pct}% →
                  </a>
                )}
              </div>
              <MarkRead href={c.href} number={c.number} />
            </li>
          );
        })}
      </ol>
    </>
  );
}

export function BookLink({ guide }: { guide: SeriesGuide }) {
  const { target, count, paused, resume } = useChapters(guide);
  const current = paused ? undefined : target;
  const label =
    !paused && !target
      ? count === guide.total
        ? "Read again"
        : "All published parts read"
      : !current || (!count && !resume)
        ? "Start reading"
        : resume
          ? "Resume part " + current.number + " at " + resume + "%"
          : "Continue with part " + current.number;
  return (
    <a href={current ? destination(current, resume) : guide.chapters[0].href}>
      {label} →
    </a>
  );
}
