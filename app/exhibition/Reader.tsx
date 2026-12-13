"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Markdown, { type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import { TypeSize } from "@/app/components/TypeSize";
import { MarkRead } from "@/app/components/SeriesReader";
import type { Entry, Pack } from "@/lib/exhibition/model";
import { target as link } from "./links";
import { dateName } from "@/lib/league";
import { unavailable } from "./citations";
import { Plate } from "./Plate";

type Props = {
  entry: Entry;
  pack: Pack;

  names: Record<string, string>;
};
const labels = {
  introduction: "Introduction",
  chapter: "Chapter",
  profile: "Profile",
  object: "Collection",
  city: "Liverpool",
  press: "Press",
  event: "Timeline",
  fixture: "Match record",
  perspective: "Perspectives",
};

function heading(Tag: "h2" | "h3" | "h4" | "h5" | "h6") {
  return function Heading({
    node,
    children,
  }: ExtraProps & { children?: ReactNode }) {
    const id = "section-" + node?.position?.start.line;
    return (
      <Tag id={id} tabIndex={-1}>
        {children}{" "}
        <a
          href={"#" + id}
          className="ex-permalink"
          aria-label={
            "Link to " +
            (typeof children === "string" ? children : "this section")
          }
        />
      </Tag>
    );
  };
}

function Page({ entry, pack, names }: Props) {
  const chapters = pack.entries.filter((x) => x.kind === "chapter");
  const index = chapters.findIndex((item) => item.id === entry.id);
  const chapter = index >= 0;
  const href = usePathname() + "?view=read&id=" + encodeURIComponent(entry.id);
  const links = pack.entries.filter(
    (x) => entry.related.includes(x.id) || x.related.includes(entry.id),
  );
  const sources = entry.sources.flatMap((id) =>
    pack.sources.filter((x) => x.id === id),
  );
  const previous = chapters[index - 1],
    next = chapters[index + 1];

  useEffect(() => {
    function reveal() {
      const id = location.hash.slice(1);
      if (!/^(source-|section-)/.test(id)) return;
      const target = document.getElementById(id);
      if (!target) return;
      target.closest("details")?.setAttribute("open", "");
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    }
    const frame = requestAnimationFrame(reveal);
    window.addEventListener("hashchange", reveal);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", reveal);
    };
  }, []);

  const records = [
    ["Date", entry.date && dateName(entry.date)],
    ["Place", entry.location],
    ["Creator", entry.creator],
    ["Held by", entry.institution],
    ["Provenance", entry.provenance],
    ["Position", entry.position],
    ["Appearances", entry.appearances],
    ["Goals", entry.goals],
  ] as const;
  return (
    <article className="ex-reader" data-kind={entry.kind}>
      <div className="book-actions ex-type">
        <TypeSize offline={false} readingPath={href} />
      </div>
      <header className="ex-reader-head">
        <p>
          {chapter
            ? "Chapter " +
              String(index + 1).padStart(2, "0") +
              " / " +
              chapters.length
            : entry.category || labels[entry.kind]}
        </p>
        <h1>{entry.title}</h1>
        {entry.intro && entry.kind !== "fixture" && <div>{entry.intro}</div>}
        {(entry.byline || entry.published) && (
          <small>
            {[
              entry.byline,
              entry.published && "Published " + dateName(entry.published),
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
        )}
      </header>
      <div className="ex-folio">
        {entry.images.length > 0 && (
          <Plate images={entry.images} title={entry.title} />
        )}
        <div className="ex-column">
          {records.some(([, v]) => v != null) && (
            <dl>
              {records.map(
                ([label, value]) =>
                  value != null && (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ),
              )}
            </dl>
          )}
          <div className="ha-body">
            <Markdown
              remarkPlugins={[remarkGfm]}
              skipHtml
              components={{
                h1: heading("h2"),
                h2: heading("h2"),
                h3: heading("h3"),
                h4: heading("h4"),
                h5: heading("h5"),
                h6: heading("h6"),
                img: ({ alt }) => <span>{alt}</span>,
                a: ({ href, children }) => {
                  const target =
                    href?.startsWith("#entry-") &&
                    links.find((l) => l.id === href.slice(7));
                  if (target)
                    return (
                      <a className="ex-inline" href={link("read", target.id)}>
                        {children}
                      </a>
                    );
                  return <a href={href}>{children}</a>;
                },
                table: ({ children }) => (
                  <div
                    className="ex-sheet"
                    tabIndex={0}
                    role="region"
                    aria-label="Scrollable table"
                  >
                    <table>{children}</table>
                  </div>
                ),
              }}
            >
              {entry.body}
            </Markdown>
          </div>
          {entry.audio && (
            <div className="ex-sound">
              <audio
                controls
                preload="none"
                src={entry.audio.src}
                aria-label={entry.title}
              />
              <small>
                {entry.audio.credit} · {entry.audio.rights}
              </small>
              <details>
                <summary>Transcript</summary>
                <p>{entry.audio.transcript}</p>
              </details>
            </div>
          )}
          {entry.canonical && (
            <p>
              <a href={entry.canonical}>Original publication →</a>
            </p>
          )}
          {entry.kind === "fixture" && entry.intro && (
            <details>
              <summary>Starting XI and changes</summary>
              {entry.intro.split("\n").map(line => <p key={line}>{line}</p>)}
            </details>
          )}
          {sources.length > 0 && (
            <details
              className="ex-evidence"
              open={entry.kind === "object" || undefined}
            >
              <summary>Sources and references ({sources.length})</summary>
              {(entry.id === "f05" || entry.id === "f40") && <p>For Albion on 31 August we count Fairclough for Johnson. The 11v11 card omits the change. For the first leg in France we count Johnson for Toshack where 11v11 has Smith coming on. Both choices follow LFChistory.</p>}
              <ol>
                {sources.map((s) => (
                  <li key={s.id} id={"source-" + s.id} tabIndex={-1}>
                    {unavailable.has(s.url) ? s.label + " · Original link unavailable" : <a href={s.url}>{s.label}</a>}
                    <div>
                      {[s.publication, s.date, s.archive]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                    {s.correction && (
                      <p>
                        <strong>Correction</strong> {s.correction}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </details>
          )}
          {(links.length > 0 ||
            entry.games.length > 0 ||
            entry.people.length > 0) && (
            <nav aria-label="Related records" className="ex-related">
              {links.map((x) => (
                <a key={x.id} href={link("read", x.id)}>
                  {labels[x.kind]} · {x.title} →
                </a>
              ))}
              {entry.games.map((n) => (
                <a key={n} href={link("match", String(n))}>
                  Game {n} →
                </a>
              ))}
              {entry.people.map((id) => (
                <a key={id} href={link("person", id)}>
                  {names[id] ?? id} →
                </a>
              ))}
            </nav>
          )}
          {entry.kind !== "chapter" && <a className="folio-link" href={link(
            entry.kind === "object" ? "museum" : entry.category === "People" ? "people" :
            entry.kind === "fixture" ? "record" : entry.kind === "city" ? "city" :
            entry.category === "European Cup" ? "europe" : entry.category === "Championship race" ? "race" :
            entry.category === "Wembley to Rome" ? "days" : "contents"
          )}>← Return to {entry.kind === "object" ? "the collection" : "the exhibition"}</a>}
          {chapter && <MarkRead href={href} number={index + 1} />}
        </div>
      </div>
      {chapter && (
        <nav className="ex-chapter-turn" aria-label="Chapter navigation">
          {previous && (
            <a href={link("read", previous.id)}>
              <span>← Previous chapter</span>
              {previous.title}
            </a>
          )}
          {next ? (
            <a href={link("read", next.id)}>
              <span>Next chapter →</span>
              {next.title}
            </a>
          ) : (
            <a href={link("contents")}>Exhibition index ↑</a>
          )}
        </nav>
      )}
    </article>
  );
}

export function Reader(props: Props) {
  return <Page key={props.entry.id} {...props} />;
}
