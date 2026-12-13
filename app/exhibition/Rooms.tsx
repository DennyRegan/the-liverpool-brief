import Link from "next/link";
import type { ReactNode } from "react";
import type { Collection } from "@/lib/exhibition/season";
import type { Game } from "@/lib/exhibition/model";
import type { Entry } from "@/lib/exhibition/model";
import { target, numberLabel, mapUrl } from "./links";
import { Evidence, Line, Fixture, ReadingLinks } from "./Record";
import { Plate } from "./Plate";

type Props = { games: Game[]; c: Collection; children?: ReactNode };
export function Europe({ games, c, children }: Props) {
  const final = games.at(-1)!;
  return (
    <>
      <h1 className="ex-title">
        The road to <em>Rome</em>
      </h1>
      <div className="ex-europe">
        <div>
          {children}
          <nav aria-label="European Cup locations" className="ex-strip">
            {games
              .filter((g) => g.cup === "European Cup" && g.venue !== "H")
              .map((g) => (
                <a key={g.iso} href={"#tie-" + g.number}>
                  {g.city}
                </a>
              ))}
          </nav>
        </div>
        <div>
          {c.rounds.map((r, i) => {
            const legs = r.games.map((n) => games[n - 1]);
            return (
              <section
                className={
                  "ex-tie" + (legs.some((g) => g.key) ? " ex-key" : "")
                }
                key={r.opponent}
                id={"tie-" + legs.find((g) => g.venue === "A")?.number}
              >
                <p className="ex-tag">
                  {numberLabel(i + 1)} · {legs[0].competition.split(",")[0]}
                </p>
                <h2>{r.opponent}</h2>
                {legs.map((g) => (
                  <a
                    className="ex-leg"
                    key={g.number}
                    href={target("match", String(g.number))}
                  >
                    <span>
                      {g.shortDate} ·{" "}
                      {g.round.includes("1st") ? "First leg" : "Second leg"}
                      <small>{g.ground}</small>
                    </span>
                    <strong>
                      {g.gf}–{g.ga}
                    </strong>
                  </a>
                ))}
                <p className="ex-strip">
                  <a href={r.source}>Aggregate · Liverpool first ↗</a>
                  <b>{r.aggregate.replace("-", "–")}</b>
                </p>
                <ReadingLinks
                  entries={c.pack.entries.filter(
                    (e) =>
                      e.games.some((n) => r.games.includes(n)) &&
                      e.games.length <= 2,
                  )}
                />
              </section>
            );
          })}
          <section className="ex-end" id={"tie-" + final.number}>
            <p className="ex-tag">{final.date}</p>
            <Fixture g={final} c={c} />
          </section>
        </div>
      </div>
    </>
  );
}
export function Days({ games, c, id, children }: Props & { id: string }) {
  const dates = [
    "1977-05-21",
    "1977-05-22",
    "1977-05-23",
    "1977-05-24",
    "1977-05-25",
  ];
  const selected = dates.includes(id) ? id : dates[0],
    i = dates.indexOf(selected),
    g = games.find((g) => g.iso === selected);
  const records = c.pack.entries.filter((e) => e.date === selected);
  return (
    <>
      <h1 className="ex-title">
        Four days from <em>Wembley to Rome</em>
      </h1>
      <nav className="ex-calendar" aria-label="May 1977">
        {dates.map((date, index) => (
          <a
            key={date}
            href={target("days", date)}
            aria-current={index === i ? "date" : undefined}
          >
            <strong>{date.slice(-2)}</strong> May{" "}
            <small>{["Sat", "Sun", "Mon", "Tue", "Wed"][index]}</small>
          </a>
        ))}
      </nav>
      <div className="ex-spread">
        <div>
          {children}
          <div className="ex-strip">
            {i > 0 && <a href={target("days", dates[i - 1])}>← Previous day</a>}
            {i < 4 && <a href={target("days", dates[i + 1])}>Next day →</a>}
          </div>
        </div>
        <div>
          <p className="ex-tag">{selected.slice(-2)} May 1977</p>
          {g ? (
            <Fixture g={g} c={c} />
          ) : (
            <>
              <ReadingLinks entries={records} />
              {!records.length && (
                <p className="ex-note">
                  Private preview · No approved material attached to this date.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
export function People({ c, id, games }: Props & { id: string }) {
  const person = c.people.find((p) => p.id === id);
  const related = c.pack.entries.filter((e) => e.people.includes(id));
  if (person) {
    const profile = related.find((e) => e.kind === "profile");
    const matches = games.filter((g) =>
      related.some((e) => e.games.includes(g.number) && e.games.length <= 2),
    );
    return (
      <>
        <p className="ex-tag">
          {profile?.position ?? person.role ?? "Season register"}
        </p>
        <h1 className="ex-title">{person.name}</h1>
        <div className="ex-strip">
          {profile?.appearances !== undefined && (
            <span>Appearances · {profile.appearances}</span>
          )}
          {(profile?.goals ?? person.goals) !== undefined && (
            <span>Goals · {profile?.goals ?? person.goals}</span>
          )}
          {person.bio && <a href={person.bio}>Biography ↗</a>}
          {person.player && <a href={person.player}>Player directory ↗</a>}
          <a href={target("people")}>All names →</a>
        </div>
        {[...c.transfers.in, ...c.transfers.out]
          .filter((t) => t.personId === id)
          .map((t) => (
            <p key={t.club}>
              {t.club} · {t.note} <Evidence ids={t.sourceIds} />
            </p>
          ))}
        <ReadingLinks entries={related} />
        {matches.length > 0 && (
          <>
            <h2 className="ex-section">Related fixtures</h2>
            {matches.map((g) => (
              <Line key={g.iso} g={g} />
            ))}
          </>
        )}
        <a className="folio-link" href={target("museum")}>
          Season sources →
        </a>
      </>
    );
  }
  const group = c.people.filter((p) => p.squad).map((p) => p.id);
  return (
    <>
      <h1 className="ex-title">
        The squad <em>&amp; staff</em>
      </h1>
      <p className="ex-strip">
        <span>Selected season records</span>
        <a href="#transfers">Transfers ↓</a>
      </p>
      <div className="ex-roll">
        {group.map((key) => {
          const p = c.people.find((p) => p.id === key)!;
          const profile = c.pack.entries.find(
            (e) => e.kind === "profile" && e.people.includes(key),
          );
          return (
            <a key={key} href={target("person", key)}>
              <strong>{p.name}</strong>
              <small>{profile?.position ?? p.role ?? "Season links"} →</small>
            </a>
          );
        })}
      </div>
      <h2 id="transfers" className="ex-section">
        Transfers
      </h2>
      {(["in", "out"] as const).map((k) => (
        <div key={k}>
          {c.transfers[k].map((t) => (
            <a
              className="folio-link"
              key={t.personId}
              href={target("person", t.personId)}
            >
              <span>
                {k} · {t.club}
              </span>
              {c.names[t.personId]} → <small>{t.note}</small>
            </a>
          ))}
        </div>
      ))}
      <a className="folio-link" href={target("museum")}>
        Appearance, goal and transfer sources →
      </a>
    </>
  );
}
function Catalogue({ entries }: { entries: Entry[] }) {
  const selected = entries.find((e) => e.images.length);
  return (
    <>
      {selected && (
        <>
          <h2 className="ex-section">
            <a href={target("read", selected.id)}>{selected.title} →</a>
          </h2>
          <Plate title={selected.title} images={selected.images} />
          <a className="folio-link" href={target("read", selected.id)}>
            Read and inspect sources →
          </a>
        </>
      )}
      <ReadingLinks entries={entries.filter((e) => e !== selected)} />
    </>
  );
}
export function City({ games, c }: Props) {
  const home = games.filter((g) => g.ground.startsWith("Anfield"));
  const entries = c.pack.entries.filter(
    (e) => e.kind === "city" || e.location === "Liverpool",
  );
  return (
    <>
      <h1 className="ex-title">
        Liverpool <em>in 1976</em>
      </h1>
      <div className="ex-spread">
        <div>
          <p className="ex-tag">City &amp; supporters</p>
          <Catalogue entries={entries} />
          {!entries.length && (
            <p className="ex-note">
              Private preview · City photographs, prices and oral histories
              await editorial approval.
            </p>
          )}
          <Link
            prefetch={false}
            className="folio-link"
            href="/looking-back/anfield"
          >
            Anfield history ↗
          </Link>
        </div>
        <div>
          <h2 className="ex-section">At Anfield</h2>
          {home
            .filter((g) => g.iso.startsWith("1976"))
            .map((g) => (
              <a
                key={g.iso}
                className="ex-leg"
                href={target("match", String(g.number))}
              >
                <span>
                  {g.shortDate} · {g.opponent}
                </span>
                <strong>{g.attendance ?? "—"}</strong>
              </a>
            ))}
          <p className="ex-tag">Recorded attendance</p>
          <a className="folio-link" href={mapUrl(c.id, home[0]?.number)}>
            Locate Anfield ↗
          </a>
        </div>
      </div>
    </>
  );
}
export function Museum({ c }: Props) {
  const entries = c.pack.entries.filter(
    (e) =>
      ["object", "press", "perspective"].includes(e.kind) &&
      !e.id.startsWith("lb-"),
  );
  return (
    <>
      <h1 className="ex-title">
        Collection <em>&amp; evidence</em>
      </h1>
      <div className="ex-spread">
        <div>
          <p className="ex-tag">Museum catalogue</p>
          <Catalogue entries={entries} />
          {!entries.length && (
            <p className="ex-note">
              Private preview · No cleared museum objects supplied.
            </p>
          )}
          {!entries.length && (
            <details className="ex-test">
              <summary>Private viewer test · neutral shapes</summary>
              <Plate
                title="Viewer test"
                images={["Front", "Reverse"].map((view, i) => ({
                  view,
                  credit: "Development test",
                  rights: "Local preview only",
                  alt: i
                    ? "A white square on a red field"
                    : "A red circle on a white field",
                  src:
                    "data:image/svg+xml," +
                    encodeURIComponent(
                      `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><path fill="${i ? "#af2026" : "white"}" d="M0 0h1600v1000H0z"/>${i ? '<rect fill="white" x="500" y="200" width="600" height="600"/>' : '<circle fill="#af2026" cx="800" cy="500" r="300"/>'}</svg>`,
                    ),
                }))}
              />
            </details>
          )}
        </div>
        <div>
          <h2 className="ex-section">Source register</h2>
          {c.pack.sources.map((s, i) => (
            <div key={s.id} id={"ref-" + s.id}>
              <a className="folio-link" href={s.url}>
                <span>
                  {numberLabel(i + 1)} · {new URL(s.url).hostname}
                </span>
                {s.label}&nbsp;↗
              </a>
              {(s.publication || s.date || s.archive) && (
                <p>
                  {[s.publication, s.date, s.archive]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              {s.correction && <p>Correction · {s.correction}</p>}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
