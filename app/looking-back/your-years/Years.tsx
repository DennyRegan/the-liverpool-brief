"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Year } from "@/lib/content/years";
import { usePreference } from "@/app/components/preferences";
import { firstSeasonKey, honoursFor, openingSeason } from "@/lib/years";
import { Print } from "@/app/components/Print";

function Person({ person }: { person: Year["managers"][number] }) {
  return person.linked ? (
    <Link href={"/looking-back/biographies/" + person.id}>{person.name}</Link>
  ) : (
    <span>{person.name}</span>
  );
}
export function Years({ rows }: { rows: Year[] }) {
  const [saved] = usePreference(firstSeasonKey);
  const initial = openingSeason(rows);
  const [start, setStart] = useState(initial),
    [cursor, setCursor] = useState(initial);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    function restore() {
      const i = openingSeason(rows, location.hash.slice(1), saved);
      setStart(i);
      setCursor(i);
      setCopied(false);
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, [rows, saved]);
  const years = rows.slice(start),
    first = rows[start],
    focus = rows[cursor],
    last = rows.at(-1)!;
  const honours = honoursFor(years),
    games = years.flatMap((y) => y.matches.map((m) => ({ ...m, season: y.label })));
  const managers = new Set(years.flatMap((y) => y.managers.map((m) => m.id)));
  const scorers = new Map<string, { person: Year["scorers"][number]; years: Year[] }>();
  years.forEach((y) =>
    y.scorers.forEach((p) => {
      if (!scorers.has(p.id)) scorers.set(p.id, { person: p, years: [] });
      scorers.get(p.id)!.years.push(y);
    }),
  );
  const leaders = Array.from(scorers.values()).sort((a, b) => b.years.length - a.years.length);
  return (
    <>
      <div className="year-cover">
        <div>
          <Link href="/my-liverpool" className="rubric">
            ← My Liverpool
          </Link>
          <h1>
            Your Liverpool <em>years</em>
          </h1>
          <p>Which season do you remember first?</p>
          <label>
            My first season
            <select
              value={start}
              onChange={(e) => {
                const i = Number(e.target.value);
                setStart(i);
                setCursor(i);
                setCopied(false);
                history.replaceState(null, "", "#" + rows[i].id);
              }}
            >
              {rows.map((y, i) => (
                <option key={y.id} value={i}>
                  {y.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <figure>
          <Print plate="family" />
          <figcaption>Artist’s impression · AI illustration</figcaption>
        </figure>
      </div>
      <div className="ticket">
        <div>
          <small>
            From {first.label} through {last.label}
          </small>
          <h2 aria-live="polite">
            {years.length} {years.length === 1 ? "season" : "seasons"} following the Reds
          </h2>
        </div>
        <div>
          <b>{managers.size}</b> {managers.size === 1 ? "manager" : "managers"}
        </div>
        <div>
          <b>
            {
              years.filter((y) => y.honours.some((h) => ["first-division", "premier-league"].includes(h.id)))
                .length
            }
          </b>{" "}
          league titles
        </div>
        <div>
          <b>{years.filter((y) => y.honours.some((h) => h.id === "european-cup")).length}</b> European Cups
        </div>
      </div>
      <div className="year-tools">
        <span>Men’s first team · Completed seasons from {rows[0].label}</span>
        <button
          onClick={async () => {
            const link = location.href.split("#")[0] + "#" + first.id;
            try {
              await navigator.clipboard.writeText(link);
              setCopied(true);
            } catch {
              window.prompt("Copy your link", link);
            }
          }}
        >
          {copied ? "Link copied" : "Copy my years"}
        </button>
        <button onClick={() => window.print()}>Print keepsake</button>
      </div>
      <Link className="tool-link" href="/looking-back/explore/lifetime">Calculate my lifetime league record →</Link>
        <Link className="birthday-link" href="/looking-back/results#day">Find the league game closest to your birthday →</Link>
      <div className="year-spread">
        <section>
          <h2>{cursor === start ? "Where you came in" : "Your season book"}</h2>
          <div className="year-turn">
            <button
              disabled={cursor === start}
              aria-label="Previous season"
              onClick={() => setCursor(cursor - 1)}
            >
              ←
            </button>
            <select
              aria-label="Explore one of your seasons"
              value={cursor}
              onChange={(e) => setCursor(Number(e.target.value))}
            >
              {years.map((y, i) => (
                <option key={y.id} value={start + i}>
                  {y.label}
                </option>
              ))}
            </select>
            <button
              disabled={cursor === rows.length - 1}
              aria-label="Next season"
              onClick={() => setCursor(cursor + 1)}
            >
              →
            </button>
          </div>
          <div aria-live="polite">
            <h3>{focus.title}</h3>
            <dl>
              {[
                ["League", focus.division + " · " + focus.finish],
                [
                  "Manager",
                  <span key="m">
                    {focus.managers.map((p) => (
                      <span key={p.id}>
                        <Person person={p} />
                      </span>
                    ))}
                  </span>,
                ],
                [
                  "Top scorer",
                  <span key="s">
                    {focus.scorers.map((p) => (
                      <span key={p.id}>
                        <Person person={p} /> · {p.goals} goals
                      </span>
                    ))}
                  </span>,
                ],
                ["Honours", focus.honours.map((h) => h.name).join(", ") || "None"],
              ].map(([k, v]) => (
                <div key={String(k)}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <Link className="ink-button" href={"/looking-back/seasons/" + focus.id}>
              Read the season →
            </Link> <Link className="birthday-link" href={"/looking-back/results#season/"+focus.id}>Results →</Link>
          </div>
        </section>
        <section>
          <h2>Honours in your time</h2>
          {!honours.length && <p>No trophies recorded in these seasons.</p>}
          {honours.map(({ label, wins }) => (
            <div key={label} className="silver">
              <b>{wins.length}</b>
              <div>
                <h3>{label}</h3>
                {wins.map((y) => (
                  <Link key={y.id} href={"/looking-back/seasons/" + y.id + "#record"}>
                    {y.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
      <div className="year-spread">
        <section>
          <h2>Leading the scoring</h2>
          <p>
            How often each player finished as top scorer, including ties. Select a name to see the seasons.
          </p>
          {leaders.map(({ person, years: won }) => (
            <details key={person.id}>
              <summary>
                {person.name}
                <b>{won.length}</b>
              </summary>
              {won.map((y) => (
                <Link className="goal-row" key={y.id} href={"/looking-back/seasons/" + y.id}>
                  {y.label} · {y.scorers.find((p) => p.id === person.id)!.goals} goals →
                </Link>
              ))}
            </details>
          ))}
        </section>
        <section>
          <h2>Matches to revisit</h2>
          {games.length ? (
            games.map((m) => (
              <Link className="memory-game" key={m.href} href={m.href}>
                <small>
                  {m.season} · {m.score}
                </small>
                {m.title}
              </Link>
            ))
          ) : (
            <Link href={"/looking-back/timeline#" + first.id}>Follow these seasons on the timeline →</Link>
          )}
        </section>
      </div>
      <p className="year-note">
        Figures come from the <Link href="/looking-back/seasons">season archive</Link>. League titles count
        the top flight. European Cups include the Champions League. Shared Shields count once. Managers are
        counted once across all their spells as listed in the season records.
      </p>
    </>
  );
}
