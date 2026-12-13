"use client";
import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { usePreference } from "@/app/components/preferences";
import { pauseKey, positionPrefix, parsePlace } from "@/lib/reading-progress";
import { finishedKey } from "@/lib/series-progress";
import type { Collection } from "@/lib/exhibition/season";
import type { Game, Go } from "@/lib/exhibition/model";
import { Reader } from "./Reader";
import { Race } from "./Race";
import { RecordBook, Match } from "./Record";
import { People, City, Museum, Days, Europe } from "./Rooms";
import { target, numberLabel, mapUrl } from "./links";
import "@/app/components/history-article.css";

type Props = {
  season: string;
  games: Game[];
  count: number;
  totalGames: number;
  view: string;
  id: string;
  panel: string;
  collection?: Collection;
  children: ReactNode;
  standings: import("@/lib/exhibition/race").Snapshot[];
  filters: string;
};
function routes(season: string) {
  return [
    [target("record"), "Fixtures & timeline"],
    [target("race"), "Championship race"],
    [mapUrl(season), "Season map"],
    [target("europe"), "European Cup route"],
    [target("days"), "Wembley to Rome"],
    [target("people"), "Squad & transfers"],
    [target("city"), "Liverpool in 1976"],
    [target("museum"), "Collection & evidence"],
  ];
}
function Resume({ c }: { c: Collection }) {
  const path = usePathname();
  const [last] = usePreference("tlb.exhibition." + c.id);
  const href = path + target("read", last);
  const [raw] = usePreference(positionPrefix + href),
    [done] = usePreference(finishedKey(href)),
    [paused] = usePreference(pauseKey);
  const chapter = c.pack.entries.find(
    (e) => e.id === last && e.kind === "chapter",
  );
  if (!chapter || paused) return null;
  const place = parsePlace(raw);
  return (
    <a className="ex-resume" href={href + (place && !done ? "#resume" : "")}>
      {done ? "Revisit" : "Resume"} · {chapter.title}
      {place && !done ? " · " + place.pct + "%" : ""} →
    </a>
  );
}
function Index({ c }: { c: Collection }) {
  const chapters = c.pack.entries.filter((e) => e.kind === "chapter");
  const [at] = usePreference("tlb.sequence." + c.id);
  return (
    <div className="ex-index" id="explore">
      <div>
        <h2>Guided reading</h2>
        {chapters.map((e, i) => (
          <a className="ex-row" key={e.id} href={target("read", e.id)}>
            <small>{numberLabel(i + 1)}</small>
            <span>
              {e.title}
              <small>{e.category}</small>
            </span>
            →
          </a>
        ))}
        <p className="ex-note">
          Private preview ·{" "}
          {chapters[0]?.id.startsWith("lb-")
            ? "Existing published writing. Exhibition manuscript pending."
            : "Reviewed chapters."}
        </p>
        <a className="ex-row" href={target("sequence", "1")}>
          <span>
            As it happened<small>Start with later results hidden</small>
          </span>
          →
        </a>
        {Number(at) > 1 && (
          <a className="ex-resume" href={target("sequence", at)}>
            Continue at game {at} →
          </a>
        )}
      </div>
      <div>
        <h2>Explore freely</h2>
        {routes(c.id).map(([href, label]) => (
          <a key={href} className="ex-row" href={href}>
            <span>
              {label}
              {href === target("museum") &&
                !c.pack.entries.some((e) => e.kind === "object") && (
                  <small>Sources · objects pending</small>
                )}
              {href === target("city") &&
                !c.pack.entries.some((e) => e.kind === "city") && (
                  <small>Anfield · city material pending</small>
                )}
            </span>
            <span>→</span>
          </a>
        ))}
      </div>
    </div>
  );
}
function Cover({
  c,
  children,
  games,
}: {
  c: Collection;
  children: ReactNode;
  games: Game[];
}) {
  const introduction = c.pack.entries.find((e) => e.kind === "introduction");
  const first = c.pack.entries.find((e) => e.kind === "chapter");
  return (
    <>
      <div className="ex-cover">
        <div className="ex-cover-type">
          <p className="ex-tag">The season exhibition</p>
          <h1>
            Liverpool <em>1976–77</em>
          </h1>
          <p className="ex-range">
            August 1976 <span aria-hidden="true" /> May 1977
          </p>
          <div className="ex-open">
            {first && (
              <a href={target("read", first.id)}>
                Begin reading <span>→</span>
              </a>
            )}
            <a href="#explore">
              Explore <span>↓</span>
            </a>
          </div>
          {introduction && (
            <a className="ex-resume" href={target("read", introduction.id)}>
              {introduction.title} →
            </a>
          )}
          <Resume c={c} />
          <a className="ex-quiet" href={target("sequence", "1")}>
            Follow game by game · hide later results →
          </a>
        </div>
        <a
          className="ex-plate-link"
          href={target("europe")}
          aria-label="Explore the European Cup campaign"
        >
          {children}
          <span>European Cup · Open the route ↗</span>
        </a>
      </div>
      <div className="ex-scale" aria-label="Season by month">
        {[...new Set(games.map((g) => g.month))].map((m) => (
          <a
            key={m}
            href={target("record") + "&month=" + encodeURIComponent(m)}
          >
            <span>{m.slice(0, 3)}</span>
            <span aria-hidden="true">
              {games
                .filter((g) => g.month === m)
                .map((g) => (
                  <i key={g.iso} data-key={g.key} />
                ))}
            </span>
          </a>
        ))}
      </div>
      <small>One mark per game · Red marks indicate key fixtures</small>
      <Index c={c} />
      <details className="ex-overview">
        <summary>Season overview</summary>
        {c.overview.map((t) => (
          <p key={t}>{t}</p>
        ))}
        <a href={"/looking-back/seasons/" + c.id}>Original season record →</a>
      </details>
    </>
  );
}

export function Exhibition({
  season,
  view,
  id,
  panel,
  games,
  count,
  totalGames,
  collection: c,
  children,
  filters,
  standings,
}: Props) {
  const entry = c?.pack.entries.find((e) => e.id === id);
  const seq = !c;
  const current = games.length;
  useEffect(() => {
    try {
      if (localStorage.getItem(pauseKey)) return;
      if (seq) localStorage.setItem("tlb.sequence." + season, String(current));
      else if (view === "read" && entry?.kind === "chapter")
        localStorage.setItem("tlb.exhibition." + season, entry.id);
    } catch {
      /* An unavailable storage area must not block reading. */
    }
  }, [current, entry, season, seq, view]);
  const go: Go = (next, key) =>
    location.assign(target(seq ? "sequence" : next, key));
  const props = { games, season, totalGames, go, standings };
  function room() {
    if (!c)
      return panel === "race" ? (
        <>
          <a className="ex-resume" href={target("sequence", String(current))}>
            ← Return to game {current} · later results hidden
          </a>
          <Race {...props} />
        </>
      ) : (
        <Match games={games} n={current} count={count} />
      );
    const data = { games, c };
    switch (view) {
      case "cover":
        return <Cover {...data}>{children}</Cover>;
      case "contents":
        return (
          <>
            <h1 className="ex-title">Exhibition index</h1>
            <Resume c={c} />
            <Index c={c} />
          </>
        );
      case "read":
        if (entry)
          return <Reader entry={entry} pack={c.pack} names={c.names} />;
        break;
      case "race":
        return <Race {...props} />;
      case "record":
        return <RecordBook {...data} filters={filters} />;
      case "match":
        return <Match {...data} n={Number(id)} count={count} />;
      case "days":
        return (
          <Days {...data} id={id}>
            {children}
          </Days>
        );
      case "europe":
        return <Europe {...data}>{children}</Europe>;
      case "person":
      case "people":
        return <People {...data} id={id} />;
      case "city":
        return <City {...data} />;
      case "museum":
        return <Museum {...data} />;
    }
    return <h1 className="ex-title">Record unavailable</h1>;
  }
  return (
    <div className="ex">
      <a href="#main-content" className="skip-link">
        Skip to exhibition
      </a>
      <header className="ex-head">
        <Link prefetch={false} className="ex-brand" href="/">
          The Liverpool <em>Brief</em>
        </Link>
        <a className="ex-year" href={target("cover")}>
          {season.replace("-", "–")}
        </a>
        {seq ? (
          <a href={target("match", String(current))}>Show full record ↗</a>
        ) : (
          <>
            <a className="ex-original" href={"/looking-back/seasons/" + season}>
              Season page ↗
            </a>
            <a href={target("contents")}>Exhibition index</a>
          </>
        )}
      </header>
      <main id="main-content">{room()}</main>
      {c && view !== "cover" && view !== "contents" && view !== "read" && (
        <nav aria-label="Exhibition" className="ex-bottom">
          <a href={target("contents")}>← Exhibition index</a>
          <Resume c={c} />
          <a href={target("cover")}>Cover ↑</a>
        </nav>
      )}
    </div>
  );
}
