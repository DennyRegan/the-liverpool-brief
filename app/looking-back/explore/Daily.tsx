"use client";
import { useEffect, useState, useSyncExternalStore, useRef } from "react";
import Link from "next/link";
import {
  keys,
  modes,
  blank,
  identify,
  londonDay,
  readProgress,
  result,
  streak,
  type Mode,
  type Progress,
  type Edition,
} from "@/lib/daily";
import { dateName } from "@/lib/league";
import "./daily.css";

const storage = "tlb.games.1.";
function subscribe(fn: () => void) {
  window.addEventListener("hashchange", fn);
  window.addEventListener("storage", fn);
  window.addEventListener("tlb-games", fn);
  return () => {
    window.removeEventListener("hashchange", fn);
    window.removeEventListener("storage", fn);
    window.removeEventListener("tlb-games", fn);
  };
}
function snapshot() {
  try {
    return localStorage.getItem(storage) ?? "";
  } catch {
    return "";
  }
}
type Log = { day: string; days: string[]; scores: Partial<Record<Mode, Progress>> };
function parseLog(raw: string, e: Edition): Log {
  const data: Log = { day: e.day, days: [], scores: {} };
  try {
    const value = JSON.parse(raw);
    if (Array.isArray(value?.days)) data.days = value.days.filter((s: unknown) => typeof s === "string");
    if (value?.day === e.day)
      for (const key of keys)
        data.scores[key] = readProgress(JSON.stringify(value.scores?.[key]), e, key);
  } catch {}
  return data;
}
export function Daily({ initial }: { initial: Edition }) {
  const [today, update] = useState(initial);
  const [stale, warn] = useState(false);
  useEffect(() => {
    let active = true;
    async function check() {
      if (londonDay() === today.day) return;
      try {
        const response = await fetch("/looking-back/explore/quiz/today", { cache: "no-store" });
        if (!response.ok) throw Error();
        const data: Edition = await response.json();
        if (active) {
          update(data);
          warn(data.day !== londonDay());
        }
      } catch {
        if (active) warn(true);
      }
    }
    void check();
    const t = setInterval(check, 15000);
    window.addEventListener("focus", check);
    return () => {
      active = false;
      clearInterval(t);
      window.removeEventListener("focus", check);
    };
  }, [today.day]);
  return (
    <>
      {stale && <p role="alert">Today’s games could not load. Reconnect to refresh.</p>}
      {!stale && <Desk key={today.day} edition={today} />}
    </>
  );
}
function Desk({ edition: e }: { edition: Edition }) {
  const hash = useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1),
    () => "",
  );
  const mode = keys.find((k) => k === hash) ?? "five";
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  const [memory, hold] = useState<Log>();
  const log = memory ?? parseLog(raw, e);
  const stats = streak(log.days, e.day);
  const count = keys.filter((k) => log.scores[k]?.done).length;
  function save(p: Progress) {
    const next = { ...(memory ?? parseLog(snapshot(), e)) };
    if (next.scores[mode]?.done || londonDay() !== e.day) return;
    next.scores = { ...next.scores, [mode]: p };
    if (p.done && !next.days.includes(e.day)) next.days = [...next.days, e.day];
    try {
      localStorage.setItem(storage, JSON.stringify(next));
      window.dispatchEvent(new Event("tlb-games"));
      hold(undefined);
    } catch {
      hold({ ...next });
    }
  }
  return (
    <div className="daily">
      <div className="daily-board">
        <strong>{dateName(e.day)}</strong>
        <div>
          <span>
            Finished <b>{count}/5</b>
          </span>
          <span>
            Streak <b>{stats.current}</b>
          </span>
          <span>
            Best <b>{stats.best}</b>
          </span>
        </div>
      </div>
      <div className="daily-tabs" role="group" aria-label="Choose a game">
        {keys.map((k, i) => {
          const record = log.scores[k];
          return (
            <a key={k} href={"#" + k} aria-current={mode === k ? "page" : undefined}>
              <span>
                {record?.done ? "✓ Complete" : record?.answers.length ? "Resume" : "0" + (i + 1)}
              </span>
              {modes[k]}
            </a>
          );
        })}
      </div>
      {memory && (
        <p role="status">Browser storage unavailable. Progress will last until you leave this page.</p>
      )}
      <Play
        key={mode}
        edition={e}
        mode={mode}
        progress={log.scores[mode] ?? blank}
        save={save}
        next={keys.find((k) => k !== mode && !log.scores[k]?.done)}
      />
      <details>
        <summary>How your streak works</summary>
        <p>
          Finish any game each day to extend your streak. A perfect score isn’t required. Only your first
          score counts. Replays are for practice. Progress stays in this browser and resets if you clear
          site data.
        </p>
      </details>
    </div>
  );
}
function Play({
  edition: e,
  mode,
  progress,
  save,
  next,
}: {
  edition: Edition;
  mode: Mode;
  progress: Progress;
  save: (p: Progress) => void;
  next?: Mode;
}) {
  const [practice, setPractice] = useState<Progress>();
  const [show, setShow] = useState<number>();
  const [copy, setCopy] = useState("");
  const question = useRef<HTMLHeadingElement>(null);
  const p = practice ?? progress;
  const write = practice ? setPractice : save;
  const { score, total, marks } = result(e, mode, p);
  const index = show ?? p.answers.length;
  const played = p.answers[index] !== undefined;
  const done = p.done && show === undefined;
  const share = [
    "The Liverpool Brief · " + modes[mode],
    dateName(e.day) + " · " + score + "/" + total,
    marks.map((m) => (m ? "🟥" : "⬜")).join(""),
    p.hints.length ? "With hints" : "",
    "",
  ]
    .filter(Boolean)
    .join("\n");
  function focus() {
    requestAnimationFrame(() => question.current?.focus());
  }
  return (
    <div className="daily-paper">
      <section>
        <div className="daily-meta">
          <span>{practice ? "Practice" : modes[mode]}</span>
          <span>
            {done
              ? "Final score"
              : mode === "team"
                ? "Found"
                : Math.min(index + 1, total) + " of " + total}{" "}
            · {score}/{total}
          </span>
        </div>
        <div className="daily-dots" aria-hidden="true">
          {marks.map((ok, i) => (
            <i
              key={i}
              className={
                ok ? "right" : p.done || (mode !== "team" && i < p.answers.length) ? "wrong" : ""
              }
            />
          ))}
        </div>
        {done ? (
          <>
            <h2 ref={question} tabIndex={-1}>
              {score === total ? "Full marks!" : score + " out of " + total}
            </h2>
            <p>
              {practice
                ? "Your first score is unchanged."
                : "Today’s result is saved in your game record."}
            </p>
            <div className="daily-actions">
              {!practice && (
                <button
                  className="solid"
                  onClick={async () => {
                    const text = share + "\n" + location.origin + location.pathname + "#" + mode;
                    try {
                      await navigator.clipboard.writeText(text);
                      setCopy("Copied without answers");
                    } catch {
                      setCopy(text);
                    }
                  }}
                >
                  Copy result ↗
                </button>
              )}
              <button
                onClick={() => {
                  setPractice(blank);
                  setShow(undefined);
                  setCopy("");
                  focus();
                }}
              >
                Play again
              </button>
              {practice && (
                <button
                  onClick={() => {
                    setPractice(undefined);
                    setCopy("");
                  }}
                >
                  First score
                </button>
              )}
            </div>
            <div role="status" className="daily-copy">
              {copy}
            </div>
            {next && (
              <a className="daily-next" href={"#" + next}>
                Next game · {modes[next]} →
              </a>
            )}
            {mode === "team" ? (
              <>
                <TeamList edition={e} p={p} />
                <div className="daily-actions">
                  <Link href={e.team.href}>Read Match Revisited →</Link>
                  <a href={e.team.source}>LFChistory match sheet ↗</a>
                </div>
              </>
            ) : (
              <ol className="daily-review">
                {e.rounds[mode].map((q, i) => (
                  <li key={i}>
                    <small>{q.label}</small>
                    <Link href={q.href}>
                      {marks[i] ? "✓" : "×"} {q.fact} ↗
                    </Link>
                    {!marks[i] && <small>Your answer · {p.answers[i]}</small>}
                  </li>
                ))}
              </ol>
            )}
          </>
        ) : mode === "team" ? (
          <Team edition={e} p={p} write={write} />
        ) : (
          (() => {
            const q = e.rounds[mode][index];
            return (
              <>
                <small>{q.label}</small>
                <h2 ref={question} tabIndex={-1}>
                  {q.title.replaceAll("–", "\u2060–\u2060")}
                </h2>
                {mode === "five" && <small>{q.hint}</small>}
                {mode === "score" && <p>{q.hint} · Liverpool’s score first</p>}
                {mode === "player" &&
                  (!played && !p.hints.includes(index) ? (
                    <button className="hint" onClick={() => write({ ...p, hints: [...p.hints, index] })}>
                      Show initials
                    </button>
                  ) : (
                    p.hints.includes(index) && <p>{q.hint}</p>
                  ))}
                <div className="daily-answers">
                  {q.choices.map((c) => (
                    <button
                      key={c}
                      disabled={played}
                      data-mark={
                        played ? (c === q.answer ? "yes" : p.answers[index] === c ? "no" : "") : undefined
                      }
                      onClick={() => {
                        if (played) return;
                        setShow(index);
                        write({ ...p, answers: [...p.answers, c], done: index === total - 1 });
                      }}
                    >
                      {played && c === q.answer ? "✓ " : played && p.answers[index] === c ? "× " : ""}
                      {c}
                    </button>
                  ))}
                </div>
                <div role="status">
                  {played && (
                    <p>
                      <b>
                        {marks[index] ? "Correct" : "Answer"} · {q.fact}
                      </b>{" "}
                      <Link target="_blank" rel="noopener" href={q.href}>
                        See record ↗
                      </Link>
                    </p>
                  )}
                </div>
                {played && (
                  <button
                    className="solid"
                    onClick={() => {
                      setShow(undefined);
                      focus();
                    }}
                  >
                    {p.done ? "See score" : "Next question"} →
                  </button>
                )}
              </>
            );
          })()
        )}
      </section>
      <aside>
        <div>
          <small>Matchday notes</small>
          <p>
            {mode === "team"
              ? "Enter a surname or full name. Initials are optional. Finish when you’ve named everyone you can."
              : mode === "player"
                ? "Identify the leading scorer from each campaign. Use the initials if you need a clue."
                : mode === "higher"
                  ? "Compare two league campaigns. Each pair has a clear higher and lower figure."
                  : mode === "score"
                    ? "Pick the score as it stood at full time. Liverpool’s goals always come first."
                    : "Five league fixtures from the results book. Pick the missing opponent or score."}
          </p>
        </div>
      </aside>
    </div>
  );
}
function TeamList({ edition: e, p }: { edition: Edition; p: Progress }) {
  return (
    <ol className="daily-xi">
      {e.team.players.map(([n, name]) => (
        <li key={n} data-found={p.answers.includes(name)}>
          <b>{n}</b>
          {p.done || p.answers.includes(name)
            ? name
            : p.hints.length
              ? name
                  .split(" ")
                  .map((w) => w[0] + ".")
                  .join(" ")
              : "—"}
        </li>
      ))}
    </ol>
  );
}
function Team({ edition: e, p, write }: { edition: Edition; p: Progress; write: (p: Progress) => void }) {
  const [guess, type] = useState(""),
    [note, say] = useState(""),
    [confirm, ask] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <small>
        {dateName(e.team.date)} · {e.team.competition}
      </small>
      <h2>Liverpool v {e.team.opponent}</h2>
      <form
        onSubmit={(ev) => {
          ev.preventDefault();
          const i = identify(e.team, guess);
          const name = e.team.players[i]?.[1];
          if (!name) say("Try the full name if two players share a surname.");
          else if (p.answers.includes(name)) say(name + " is already on your list.");
          else {
            say("✓ " + name);
            write({ ...p, answers: [...p.answers, name], done: p.answers.length === 10 });
          }
          type("");
          ask(false);
          input.current?.focus();
        }}
      >
        <input
          ref={input}
          aria-label="Player name"
          autoComplete="off"
          value={guess}
          onChange={(ev) => type(ev.target.value)}
          placeholder="Enter a name"
        />
        <button className="solid" disabled={!guess.trim()}>
          Check
        </button>
      </form>
      <div role="status">{note}</div>
      <TeamList edition={e} p={p} />
      <div className="daily-actions">
        {!p.hints.length && <button onClick={() => write({ ...p, hints: [0] })}>Show initials</button>}
        {confirm ? (
          <>
            <button onClick={() => write({ ...p, done: true })}>Reveal remaining names</button>
            <button onClick={() => ask(false)}>Keep playing</button>
          </>
        ) : (
          <button onClick={() => ask(true)}>Finish XI</button>
        )}
      </div>
    </>
  );
}
