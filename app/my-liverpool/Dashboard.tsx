"use client";
import Link from "next/link";
import { usePreference } from "../components/preferences";
import { useReadingList, Save } from "../components/Save";
import { ReadingShelf } from "../library/ReadingShelf";
import { chosen, personalYears } from "@/lib/personal";
import type { Entry } from "@/lib/content/directory-filter";
import type { LibraryRow } from "@/lib/content/library";
import { findRows, readingRow } from "@/lib/library-search";
import { firstSeasonKey } from "@/lib/years";
import { seasonName } from "@/lib/league";
export function Dashboard({
  players,
  rows,
  years,
}: {
  players: Entry[];
  rows: LibraryRow[];
  years: { id: string; honours: number; titles: number }[];
}) {
  const [year, start] = usePreference(firstSeasonKey),
    [ids, pick] = usePreference("tlb.favourites"),
    [games, remember] = usePreference("tlb.memories"),
    [topics] = usePreference("tlb.topics");
  const favourites = chosen(ids, players),
    matches = rows
      .filter((r) => r.group === "Matches")
      .map((r) => ({ ...r, id: r.href })),
    memories = chosen(games, matches),
    stats = personalYears(year, years);
  const saved = useReadingList().flatMap((href) =>
    rows.filter((r) => r.href === href),
  );
  const interests = topics.split("\n").filter(Boolean);
  const recommended = rows
    .filter(
      (r) =>
        !saved.includes(r) && interests.some((t) => findRows([r], t).length),
    )
    .slice(0, 5);
  return (
    <>
      <nav aria-label="Your reading and favourites">
        <Link href="/library">Library →</Link>
        <a href="#saved">Saved ({saved.length}) ↓</a>
        <a href="#favourites">Favourites ↓</a>
        <a href="#progress">Reading progress ↓</a>
      </nav>
      <div className="reg-controls">
        <label>
          First season
          <select
            value={stats ? year : ""}
            onChange={(e) => start(e.target.value)}
          >
            <option value="">Choose a season</option>
            {years.map((y) => (
              <option value={y.id} key={y.id}>
                {seasonName(y.id)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Add a player
          <select
            value=""
            onChange={(e) =>
              pick([...favourites.map((p) => p.id), e.target.value].join("\n"))
            }
          >
            <option value="">Choose a player</option>
            {players
              .filter((p) => !favourites.includes(p))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </select>
        </label>
        <label>
          Add a match
          <select
            value=""
            onChange={(e) =>
              remember(
                [...memories.map((m) => m.id), e.target.value].join("\n"),
              )
            }
          >
            <option value="">Choose a match</option>
            {matches
              .filter((m) => !memories.includes(m))
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
          </select>
        </label>
      </div>
      {stats && (
        <section className="personal-band">
          <small>Since {seasonName(year)}</small>
          <h2>
            {stats.seasons} seasons · {stats.honours} honours · {stats.titles}{" "}
            top-flight titles
          </h2>
          <a href={"/looking-back/your-years#" + year}>
            Open your season book →
          </a>
        </section>
      )}
      <div id="progress"><ReadingShelf rows={rows} /></div>
      <h2 id="favourites">Your favourites</h2>
      {!favourites.length && !memories.length && (
        <p>Add a player or match above to keep their stories here.</p>
      )}
      <div className="reg-grid">
        {favourites.map((p) => (
          <article key={p.id}>
            <h3 id={"favourite-" + p.id}>{p.name}</h3>
            <nav aria-labelledby={"favourite-" + p.id}>
              {p.bio && (
                <a href={"/looking-back/biographies/" + p.id}>Biography →</a>
              )}
              {p.rows.slice(0, 4).map((r) => (
                <a key={r.season} href={"/looking-back/seasons/" + r.season}>
                  {seasonName(r.season)}
                </a>
              ))}
              <a href={"/library/research?q=" + encodeURIComponent(p.name)}>
                Find passages →
              </a>
            </nav>
            <button
              onClick={() =>
                pick(
                  favourites
                    .filter((f) => f !== p)
                    .map((f) => f.id)
                    .join("\n"),
                )
              }
            >
              Remove {p.name} ×
            </button>
          </article>
        ))}
        {memories.map((m) => (
          <article key={m.id}>
            <small>{m.detail}</small>
            <h3>
              <a href={m.href}>{m.title} →</a>
            </h3>
            <button
              onClick={() =>
                remember(
                  memories
                    .filter((f) => f !== m)
                    .map((f) => f.id)
                    .join("\n"),
                )
              }
            >
              Remove match ×
            </button>
          </article>
        ))}
      </div>
      <h2 id="saved">Saved reading</h2>
      {saved.length === 0 && <p>Use Save beside a piece to keep it here.</p>}
      {saved.map(readingRow).map((s) => (
        <div className="book-actions" key={s.href}>
          <a href={s.href}>
            {s.reading ? (
              <>
                <small className="saved-fixture">{s.detail}</small>
                <strong>{s.title}</strong>
              </>
            ) : s.title}
          </a>
          <Save href={s.href} title={s.title} />
        </div>
      ))}
      <h2>Followed subjects</h2>
      <nav>
        {interests.map((t) => (
          <a href={"/library?q=" + encodeURIComponent(t)} key={t}>
            {t}
          </a>
        ))}
        <Link href="/library">Manage interests →</Link>
      </nav>
      {recommended.map((r) => (
        <p key={r.href}>
          <a href={r.href}>{r.title} →</a>
        </p>
      ))}
    </>
  );
}
