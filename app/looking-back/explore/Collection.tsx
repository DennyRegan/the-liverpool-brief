"use client";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Image from "next/image";
import type { romeJourney } from "@/lib/content/rome-journey";
import Link from "next/link";
import { dateName, seasonName } from "@/lib/league";
import type { people, trophies, places } from "@/lib/content/explore";
type People = ReturnType<typeof people>;
export function Connections({ list, seasons }: People) {
  const [id, pick] = useState("kenny-dalglish"),
    [other, pair] = useState("");
  const person = list.find((p) => p.id === id) ?? list[0];
  const together = (s: People["seasons"][number], key: string) =>
    s.players.includes(key) || s.managers.includes(key);
  const years = seasons.filter((s) => together(s, person.id));
  const linked = list.filter(
    (p) => p.id !== person.id && years.some((s) => together(s, p.id)),
  );
  const options = (items: typeof list) =>
    items.map((p) => (
      <option key={p.id} value={p.id}>
        {p.name}
      </option>
    ));
  const show = years.filter((s) => !other || together(s, other));
  return (
    <>
      <div className="filters">
        <label>
          Player or manager
          <select
            value={person.id}
            onChange={(e) => {
              pick(e.target.value);
              pair("");
            }}
          >
            {options(list)}
          </select>
        </label>
        <label>
          Listed alongside
          <select value={other} onChange={(e) => pair(e.target.value)}>
            <option value="">All connections</option>
            {options(linked)}
          </select>
        </label>
        <Link href={"/library?q=" + encodeURIComponent(person.name)}>
          Search the library →
        </Link>
      </div>
      <h2>{person.name}</h2>
      <p>
        {person.bio && (
          <Link href={"/looking-back/biographies/" + id}>
            Read biography →{" "}
          </Link>
        )}
        {show.length} season records · Select a name to follow their
        connections. A shared listing doesn’t establish that two people played
        together.
      </p>
      {show.map((s) => (
        <section key={s.id} className="ledger">
          <Link href={"/looking-back/seasons/" + s.id}>
            {seasonName(s.id)} →
          </Link>
          <div>
            {[...new Set([...s.managers, ...s.players])].map((k) => (
              <button
                key={k}
                aria-pressed={k === id || k === other}
                onClick={() => {
                  pick(k);
                  pair("");
                }}
              >
                {list.find((p) => p.id === k)?.name}
                {s.managers.includes(k) ? " · manager" : ""}
                {s.top.includes(k) ? " · top scorer" : ""}
              </button>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
function subscribeRoom(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}
type Cups = ReturnType<typeof trophies>;
type Journey = ReturnType<typeof romeJourney>;
const europeKey = "european-cup-champions-league";
type Reading = ReturnType<
  typeof import("@/lib/content/trophy-reading").trophyReading
>;
function Stories({ label, items }: { label: string; items: Reading[string] }) {
  if (!items?.length) return null;
  return (
    <details className="roll trophy-reading">
      <summary>
        {label} · Match Revisited ({items.length})
      </summary>
      {items.map((m) => (
        <a href={m.href} key={m.href}>
          <small>
            <time dateTime={m.date}>{dateName(m.date)}</time> · {m.opponent}
          </small>
          {m.title}&nbsp;→
        </a>
      ))}
    </details>
  );
}
const heritageDates = ["1892–93", "1906", "1986"] as const;
function CabinetArt({ shelf, index }: { shelf: string; index: number }) {
  if (shelf === "heritage")
    return (
      <span className="brass-case">
        <span className="engraved-date" aria-hidden={index === 0}>
          {heritageDates[index]}
        </span>
      </span>
    );
  return (
    <span className="silverware">
      <Image
        src={"/trophies/" + shelf + "-" + (index + 1) + ".webp"}
        alt=""
        width={557}
        height={941}
        loading="lazy"
        unoptimized
      />
    </span>
  );
}
function Shelves({ cups }: { cups: Cups }) {
  const bay = (key: string, label: string, division?: string) => {
    const wins =
      cups
        .find((c) => c.key === key)
        ?.wins.filter((w) => !division || w.detail === division) ?? [];
    return {
      label: label + " · " + wins.length,
      href: "#" + key + (division && wins.length ? "-" + wins[0].id : ""),
    };
  };
  const shelves = [
    [
      "league",
      [
        bay("league-titles", "First Division", "First Division"),
        bay("league-titles", "Premier League", "Premier League"),
        bay("second-division", "Second Division"),
      ],
    ],
    [
      "england",
      [
        bay("fa-cup", "FA Cup"),
        bay("league-cup", "League Cup"),
        bay("charity-community-shield", "Charity Shield"),
      ],
    ],
    [
      "world",
      [
        bay("uefa-cup", "UEFA Cup"),
        bay("european-super-cup", "UEFA Super Cup"),
        bay("fifa-club-world-cup", "Club World Cup"),
      ],
    ],
    [
      "heritage",
      [
        {
          label: "Lancashire League · 1892–93",
          href: "/looking-back/seasons/1892-93",
        },
        {
          label: "Sheriff of London · 1905–06",
          href: "/looking-back/seasons/1905-06",
        },
        bay("football-league-super-cup", "Football League Super Cup"),
      ],
    ],
  ] as const;
  return (
    <nav className="cabinet" aria-label="Competition entrances">
      {shelves.flatMap(([image, entries]) =>
        entries.map((entry, index) => (
          <a key={entry.href} href={entry.href}>
            <CabinetArt shelf={image} index={index} />
            <span>{entry.label.replace(" · ", "\u00a0·\u00a0")}</span>
          </a>
        )),
      )}
    </nav>
  );
}
type Decision = NonNullable<Cups[number]["wins"][number]["decision"]>;

function Championship({ decision }: { decision: Decision }) {
  const { date, result, elsewhere, remaining, last, report, lastReport, reading } = decision;
  return (
    <div className="championship">
      <h4>How the title was won</h4>
      <p>
        <time dateTime={date}>{dateName(date)}</time>
        <strong>{result ?? elsewhere?.[0]}</strong>
      </p>
      {result && elsewhere?.map(score => <p key={score}>Elsewhere · {score}</p>)}
      {!result && <p>No Liverpool league fixture that day.</p>}
      <p className="title-close">
        {!last ? "Liverpool’s final league game" : (
          <>
            {remaining > 0 && (
              <span>{remaining} league {remaining === 1 ? "game" : "games"} remaining</span>
            )}
            Final league game · <time dateTime={last.date}>{dateName(last.date)}</time>
            <span>{last.result}</span>
          </>
        )}
      </p>
      {report && (
        <a href={report.href}>
          {report.kind} · {report.title} →
        </a>
      )}
      {lastReport && (
        <a href={lastReport.href}>Final league game · {lastReport.title} →</a>
      )}
      {reading && <a href={reading.href}>{reading.title} →</a>}
    </div>
  );
}

export function Room({
  leagueSeries,
  guides,
  cups,
  journey,
  reading,
}: {
  leagueSeries: ReturnType<
    typeof import("@/lib/content/league-cup-series").leagueCupFeature
  >;
  guides: ReturnType<typeof import("@/lib/content/trophy-guides").guideIndex>;
  cups: Cups;
  journey: Journey;
  reading: Reading;
}) {
  const hash = useSyncExternalStore(
    subscribeRoom,
    () => location.hash.slice(1),
    () => "",
  );
  const [key, range] = hash.split("/");
  const guideLinks = (shelf: string, season?: string) =>
    guides
      .filter(
        (g) =>
          g.shelf === shelf && (shelf === "heritage" || g.season === season),
      )
      .map((g) => (
        <Link key={g.href} className="guide-link" href={g.href}>
          <small>
            {shelf === "league-cup"
              ? g.season && g.href.endsWith("/" + g.season + "-league-cup")
                ? "Campaign guide"
                : "Feature"
              : shelf === "heritage"
                ? g.season?.replace("-", "–") + " · Read the story"
                : "Trophy Room · Read the story"}
          </small>
          {g.title}&nbsp;→
        </Link>
      ));
  // Keep fragments on the content inside each disclosure. Native fragment
  // navigation can reveal that content even before hydration or without JS.
  useEffect(() => {
    const index = document.getElementById("competitions");
    if (!index) return;
    let frame = 0;
    const disclosures = index.querySelectorAll<HTMLDetailsElement>(".cup-panel, .cup-row");
    function reveal() {
      const id = location.hash.slice(1);
      const target = document.getElementById(id);
      if (id && !target) return;
      const panel = target?.closest("details.cup-panel");
      const row = target?.closest("details.cup-row");
      for (const item of disclosures) {
        item.open = item === panel || item === row;
      }
      if (!target) return;
      const destination = target.matches(".honour-list, .cup-win, .rome-case")
        ? target.parentElement?.querySelector("summary")
        : target;
      if (!(destination instanceof HTMLElement)) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        destination.focus({ preventScroll: true });
        destination.scrollIntoView({ block: "start" });
      });
    }
    function repeat(event: MouseEvent) {
      const link = event.target instanceof Element && event.target.closest("a");
      if (link && link.getAttribute("href") === location.hash) reveal();
    }
    if (location.hash) reveal();
    window.addEventListener("hashchange", reveal);
    window.addEventListener("popstate", reveal);
    document.addEventListener("click", repeat);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", reveal);
      window.removeEventListener("popstate", reveal);
      document.removeEventListener("click", repeat);
    };
  }, []);
  // Make a manually chosen shelf or season a returnable history entry.
  function choose(
    event: React.MouseEvent<HTMLElement>,
    id: string,
    parent: string,
  ) {
    const details = event.currentTarget.parentElement;
    if (!(details instanceof HTMLDetailsElement)) return;
    // Within a filtered decade keep the selected years in place.
    if (details.closest(".cup-period:target")) return;
    if (details.open) {
      // Let summary close in place without jumping back to the top of the list.
      history.pushState(null, "", "#" + parent);
      return;
    }
    if (location.hash === "#" + id) return;
    event.preventDefault();
    location.assign("#" + id);
  }
  const chronological = cups
    .flatMap((c) => c.wins.map((w) => ({ cup: c, win: w })))
    .sort((a, b) => a.win.id.localeCompare(b.win.id));
  return (
    <>
      <figure className="room-entrance" id="cabinet" tabIndex={-1}>
        <Image
          src="/trophies/cabinet.webp"
          sizes="(max-width:1200px) 92vw, 1080px"
          width={1672}
          height={941}
          alt=""
        />
        <a href={"#" + europeKey}>Explore the European Cup&nbsp;→</a>
        <figcaption className="study-note">
          AI-generated illustrations interpret the trophies. Historical shapes
          and details may differ.
        </figcaption>
      </figure>
      <Shelves cups={cups} />
      <div id="heritage" className="heritage-reading" tabIndex={-1}>
        {guideLinks("heritage")}
      </div>
      <section
        className="trophy-index"
        id="competitions"
        aria-labelledby="competition-heading"
        tabIndex={-1}
      >
        <h2 id="competition-heading">Competitions</h2>
        {[...cups]
          .sort(
            (a, b) => Number(b.key === europeKey) - Number(a.key === europeKey),
          )
          .map((c) => {
            const decades = [
              ...new Set(c.wins.map((w) => w.id.slice(0, 3) + "0s")),
            ];
            const decade =
              key === c.key && decades.includes(range) ? range : "";
            const european = c.key === europeKey;
            return (
              <details className="cup-panel" name="competition" key={c.key}>
                <summary onClick={(e) => choose(e, c.key, "competitions")}>
                  <span>{c.label}</span>
                  <strong>{c.wins.length}</strong>
                </summary>
                <div className="honour-list" id={c.key} tabIndex={-1}>
                  <a className="cup-index-back" href="#competitions">
                    ↑ Competitions
                  </a>
                  {c.label.includes("Shield") && (
                    <p>Shared Shields count once.</p>
                  )}
                  {european && (
                    <p>
                      From Rome to Madrid ·{" "}
                      <a href="#rome-1977">The nine games of 1976–77 ↓</a> ·{" "}
                      <Link href="/looking-back/europe#campaigns">
                        All European campaigns →
                      </Link>
                    </p>
                  )}
                  {c.key === "league-cup" && leagueSeries && (
                    <a className="guide-link" href={leagueSeries.href}>
                      <small>Four-part series</small>
                      {leagueSeries.title}&nbsp;→
                    </a>
                  )}
                  {guideLinks(c.key)}
                  <nav className="cup-ranges" aria-label={c.label + " decades"}>
                    {["", ...decades].map((d) => (
                      <a
                        key={d}
                        href={"#" + c.key + (d ? "/" + d : "")}
                        aria-current={d === decade ? "true" : undefined}
                      >
                        {d || "All years"}
                      </a>
                    ))}
                  </nav>
                  <div className="cup-years">
                    {decades.map((period) => (
                      <div
                        className="cup-period"
                        key={period}
                        id={c.key + "/" + period}
                        tabIndex={-1}
                      >
                        <a className="range-back" href={"#" + c.key}>
                          ↑ {c.label} · All years
                        </a>
                        {c.wins
                          .filter((w) => w.id.startsWith(period.slice(0, 3)))
                          .map((w) => (
                            <details
                              className="cup-row"
                              key={w.id}
                              name={c.key + "-season"}
                            >
                              <summary
                                onClick={(e) =>
                                  choose(e, c.key + "-" + w.id, c.key)
                                }
                              >
                                <span>{w.season}</span>
                                <small>
                                  {c.key === "league-titles"
                                    ? w.detail
                                    : w.managers.map((m) => m.name).join(" / ")}
                                </small>
                              </summary>
                              <article
                                className="cup-win"
                                id={c.key + "-" + w.id}
                                tabIndex={-1}
                              >
                                <div>
                                  <a href={w.href} aria-label={`Season ${w.season}`}>
                                    Season →
                                  </a>
                                  {w.results && (
                                    <a href={w.results}>League results →</a>
                                  )}
                                  {w.managers.map((m) => (
                                    <a
                                      key={m.id}
                                      href={"/looking-back/managers/" + m.id}
                                    >
                                      {m.name}
                                    </a>
                                  ))}
                                </div>
                                <div>
                                  {c.key !== "league-titles" && <h3>{w.detail}</h3>}
                                  {c.key === "league-titles" &&
                                    c.wins.find(
                                      (win) => win.detail === w.detail,
                                    ) === w && (
                                      <a
                                        className="era-return"
                                        href="#league-titles"
                                      >
                                        ↑ All league titles
                                      </a>
                                    )}
                                  {w.decision && (
                                    <Championship decision={w.decision} />
                                  )}
                                  {guideLinks(c.key, w.id)}
                                  {w.final && (
                                    <a href={w.final.href}>
                                      {w.final.label} · {w.final.title} →
                                    </a>
                                  )}
                                  {w.leg && (
                                    <a href={w.leg.href}>
                                      First leg · {w.leg.title} →
                                    </a>
                                  )}
                                  {w.chapter && (
                                    <div className="honour-chapter">
                                      <a href={w.chapter.href}>
                                        Series · {w.chapter.title} →
                                      </a>
                                    </div>
                                  )}
                                  {european && (
                                    <p>
                                      <a
                                        aria-label={
                                          "European campaign " + w.season
                                        }
                                        href={
                                          "/looking-back/europe#european-cup-" +
                                          w.id
                                        }
                                      >
                                        European campaign →
                                      </a>
                                    </p>
                                  )}
                                  <div className="cup-others">
                                    {cups
                                      .filter(
                                        (o) =>
                                          o !== c &&
                                          o.wins.some((v) => v.id === w.id),
                                      )
                                      .map((o) => (
                                        <a
                                          key={o.key}
                                          href={"#" + o.key + "-" + w.id}
                                        >
                                          Also won · {o.label} ↗
                                        </a>
                                      ))}
                                  </div>
                                </div>
                              </article>
                            </details>
                          ))}
                      </div>
                    ))}
                  </div>
                  {european && (
                    <details className="cup-row" name={c.key + "-season"}>
                      <summary onClick={(e) => choose(e, "rome-1977", c.key)}>
                        <span>The road to Rome</span>
                        <small>1976–77</small>
                      </summary>
                      <section
                        className="rome-case"
                        id="rome-1977"
                        tabIndex={-1}
                      >
                        <Image
                          src="/trophies/rome.webp"
                          loading="eager"
                          sizes="(max-width:800px) 90vw, 470px"
                          alt=""
                          width={1672}
                          height={941}
                        />
                        <p>1976–77 · Liverpool’s score first</p>
                        {journey.destinations.map((link) => (
                          <a key={link.href} href={link.href}>
                            {link.title}&nbsp;→
                          </a>
                        ))}
                        <ol>
                          {journey.games.map((g) => (
                            <li key={g.date}>
                              <a href={g.href}>
                                <time dateTime={g.date}>
                                  {dateName(g.date)}
                                </time>{" "}
                                · {g.round}
                                <br />
                                <strong>
                                  {g.opponent} · {g.score}
                                </strong>{" "}
                                →
                              </a>
                              {g.report && (
                                <a
                                  href={g.report}
                                  aria-label={
                                    "Match Revisited · " +
                                    g.opponent +
                                    " · " +
                                    dateName(g.date)
                                  }
                                >
                                  Match Revisited →
                                </a>
                              )}
                            </li>
                          ))}
                        </ol>
                        {journey.links.length > 0 && (
                          <nav aria-label="Rome reading">
                            {journey.links.map((l) => (
                              <a key={l.href} href={l.href}>
                                {l.title} →
                              </a>
                            ))}
                          </nav>
                        )}
                      </section>
                    </details>
                  )}
                  <Stories label={c.label} items={reading[c.key]} />
                  <a className="range-back" href="#cabinet">
                    ↑ Back to the cabinet
                  </a>
                </div>
              </details>
            );
          })}
      </section>
      <details className="roll" name="competition">
        <summary>All honours by season&nbsp;·&nbsp;{chronological.length}</summary>
        {chronological.map(({ cup, win }) => (
          <a key={cup.key + win.id} href={"#" + cup.key + "-" + win.id}>
            {win.season} · {cup.label}
          </a>
        ))}
      </details>
      {Object.entries(reading)
        .filter(([id]) => !cups.some((c) => c.key === id))
        .map(([id, items]) => (
          <Stories key={id} label={id} items={items} />
        ))}
    </>
  );
}
type City = ReturnType<typeof places>[number] & { x: number; y: number };
export function Atlas({
  cities,
  children,
}: {
  cities: City[];
  children: ReactNode;
}) {
  const [index, pick] = useState(0);
  const active = cities[index];
  if (!active) return null;
  // Nearby grounds can project to the same point at European scale.
  const dense = cities.length > 7;
  const pins = cities
    .map((city, i) => ({ city, i }))
    .sort((a, b) => Number(a.i === index) - Number(b.i === index));
  function selectPin(city: City, i: number) {
    const nearby = cities.flatMap((other, j) =>
      Math.hypot(city.x - other.x, city.y - other.y) < 7 ? [j] : [],
    );
    pick(i === index ? nearby[(nearby.indexOf(i) + 1) % nearby.length] : i);
  }
  return (
    <>
      <div className="atlas">
        <svg aria-hidden="true" viewBox="55 305 780 490">
          {children}
          {pins.map(({ city: c, i }) => (
            <g
              key={c.name}
              transform={"translate(" + c.x + " " + c.y + ")"}
              onClick={() => selectPin(c, i)}
            >
              <title>{c.name}</title>
              <circle r={dense ? 7 : 14} fill="transparent" />
              <circle
                r={dense ? (index === i ? 6 : 4) : index === i ? 10 : 7}
                stroke="white"
                strokeWidth={dense ? 1.5 : 3}
                fill={index === i ? "#b01d26" : "#161c26"}
              />
            </g>
          ))}
          <text
            x={Math.max(155, Math.min(735, active.x))}
            y={active.y - 19}
            textAnchor="middle"
            fontSize="21"
            fontWeight="600"
            pointerEvents="none"
          >
            {active.name}
          </text>
        </svg>
      </div>
      <div className="toolbar">
        {cities.map((c, i) => (
          <button
            key={c.name}
            aria-pressed={index === i}
            onClick={() => pick(i)}
          >
            {c.name} · {c.games.length}
          </button>
        ))}
      </div>
      <h2 aria-live="polite">{active.name}</h2>
      {active.games.map((g) => (
        <Link key={g.date} className="ledger" href={g.href}>
          <span>{dateName(g.date)}</span>
          <div>
            {g.title} →<p>{g.detail}</p>
          </div>
        </Link>
      ))}
      <p>
        Approximate city centres · Natural Earth map ·{" "}
        <Link href="/looking-back/seasons/1976-77/map">
          Follow the 1976–77 season →
        </Link>
      </p>
    </>
  );
}
const shapes = [
  [1, 4, 3, 3],
  [1, 4, 4, 2],
  [1, 3, 5, 2],
];
export function XI({ players }: { players: People["list"] }) {
  const empty = () => Array<string>(11).fill("");
  const [ids, set] = useState(empty),
    [slot, choose] = useState(0),
    [shape, change] = useState(0),
    [copied, copy] = useState("");
  useEffect(() => {
    function restore() {
      const [s, ...team] = location.hash.slice(1).split(".");
      if (
        team.length === 11 &&
        team.every((k) => players.some((p) => p.id === k)) &&
        new Set(team).size === 11 &&
        ["0", "1", "2"].includes(s)
      ) {
        set(team);
        change(Number(s));
      }
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, [players]);
  function resetLink() {
    copy("");
    history.replaceState(null, "", location.pathname);
  }
  function assign(k: string) {
    const next = ids.slice();
    next[slot] = k;
    set(next);
    resetLink();
    if (k && next.includes("")) choose(next.indexOf(""));
  }
  const name = (k: string) => players.find((p) => p.id === k)?.name ?? "";
  const lines = shapes[shape].map((size, j) =>
    Array.from(
      { length: size },
      (_, k) => shapes[shape].slice(0, j).reduce((a, b) => a + b, 0) + k,
    ),
  );
  function download() {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1280;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#153f35";
    ctx.fillRect(0, 0, 1080, 1280);
    ctx.strokeStyle = "#95b4a0";
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 160, 1000, 1040);
    ctx.strokeRect(40, 680, 1000, 1);
    ctx.beginPath();
    ctx.arc(540, 680, 100, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = "#fff6df";
    ctx.textAlign = "center";
    ctx.font = "bold 64px Georgia";
    ctx.fillText("My greatest Liverpool XI", 540, 104);
    ctx.font = "26px Arial";
    ctx.fillText(
      "THE LIVERPOOL BRIEF    /    " +
        shapes[shape].slice(1).join("–") +
        "    /    theliverpoolbrief.com",
      540,
      1250,
    );
    lines.forEach((line, j) =>
      line.forEach((n, k) => {
        const x = 40 + (1000 * (k + 0.5)) / line.length,
          y = 1040 - j * 250;
        ctx.beginPath();
        ctx.arc(x, y, 43, 0, Math.PI * 2);
        ctx.fillStyle = "#b41926";
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "white";
        ctx.font = "bold 36px Arial";
        ctx.fillText(String(n + 1), x, y + 12);
        ctx.font = "bold 29px Georgia";
        ctx.fillText(name(ids[n]), x, y + 86, 970 / line.length);
      }),
    );
    const link = document.createElement("a");
    link.href = canvas.toDataURL();
    link.download = "my-liverpool-xi.png";
    link.click();
  }
  return (
    <div className="spread-book">
      <div className="pitch">
        {lines.map((line, j) => (
          <div key={j}>
            {line.map((n) => (
              <button
                key={n}
                aria-pressed={slot === n}
                onClick={() => choose(n)}
              >
                <b>{n + 1}</b>
                {name(ids[n]) || "Pick"}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div>
        <label>
          Formation
          <select
            value={shape}
            onChange={(e) => {
              change(+e.target.value);
              resetLink();
            }}
          >
            {shapes.map((a, j) => (
              <option key={j} value={j}>
                {a.slice(1).join("–")}
              </option>
            ))}
          </select>
        </label>
        <label>
          Position {slot + 1} · {ids.filter(Boolean).length} of 11 picked
          <select value={ids[slot]} onChange={(e) => assign(e.target.value)}>
            <option value="">Choose a player</option>
            {players
              .filter((p) => !ids.includes(p.id) || p.id === ids[slot])
              .map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
          </select>
        </label>
        <p>Select any shirt to change it. Players can fill any position.</p>
        <div className="toolbar">
          <button
            onClick={() => {
              set(empty());
              choose(0);
              resetLink();
            }}
          >
            Clear XI
          </button>
          {!ids.includes("") && (
            <>
              <button onClick={download}>Download PNG</button>
              <button
                onClick={async () => {
                  const hash = shape + "." + ids.join(".");
                  history.replaceState(null, "", "#" + hash);
                  try {
                    await navigator.clipboard.writeText(location.href);
                    copy("Team link copied");
                  } catch {
                    copy("Copy the link from your address bar");
                  }
                }}
              >
                Copy team link
              </button>
            </>
          )}
        </div>
        <p role="status">{copied}</p>
      </div>
    </div>
  );
}
