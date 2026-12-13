"use client";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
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
export function Room({ cups }: { cups: ReturnType<typeof trophies> }) {
  const hash = useSyncExternalStore(
    subscribeRoom,
    () => location.hash.slice(1),
    () => "",
  );
  const [key, range] = hash.split("/");
  const i = Math.max(
    0,
    cups.findIndex((c) => c.key === key),
  );
  const c = cups[i];
  const decades = [...new Set(c.wins.map((w) => w.id.slice(0, 3) + "0s"))];
  const decade = decades.includes(range) ? range : "";
  const wins = c.wins.filter(
    (w) => !decade || w.id.startsWith(decade.slice(0, 3)),
  );
  function show(id: string) {
    location.assign("#"+id);
    document.getElementById("honours")?.focus();
  }
  return (
    <>
      <div className="cabinet">
        {cups.map(({ label, wins }, n) => (
          <button
            aria-pressed={n === i}
            key={label}
            onClick={() => show(cups[n].key)}
          >
            <svg
              viewBox="0 0 64 74"
              width="53"
              height="65"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              {label.includes("Shield") ? (
                <>
                  <circle cx="32" cy="35" r="28" />
                  <circle cx="32" cy="35" r="23" />
                  <path d="M32 17l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1Z" />
                </>
              ) : label === "UEFA Cup" ? (
                <path d="M13 7H51L39 43L36 54H28L25 43ZM20 7L30 51M44 7L34 51M32 7V54M20 58H44V68H20Z" />
              ) : label === "FIFA Club World Cup" ? (
                <>
                  <circle cx="32" cy="16" r="13" />
                  <path d="M14 15Q23 44 30 53H34Q41 44 50 15M24 29L32 53L40 29M20 58H44V68H20Z" />
                </>
              ) : label === "League titles" ? (
                <>
                  <path d="M14 10L18 3L24 10L32 2L40 10L46 3L50 10V16H14ZM16 16Q14 37 29 43V51H35V43Q50 37 48 16M16 21H48M15 19C0 6 1 32 21 36M49 19C64 6 63 32 43 36M16 55H48V69H16ZM16 62H48M25 56V69M39 56V69" />
                </>
              ) : (
                <>
                  <path
                    d={
                      label.startsWith("European Cup /")
                        ? "M15 14C-6 -8 1 37 22 36M49 14C70 -8 63 37 42 36"
                        : "M16 18H5Q5 36 21 36M48 18H59Q59 36 43 36"
                    }
                  />
                  <path d="M14 11H50Q48 38 36 44L35 53L44 58H20L29 53L28 44Q16 38 14 11ZM15 16H49M17 62H47V68H17Z" />
                  <path d="M21 19Q24 38 31 40M26 19L29 33" />
                  {n % 2 === 0 && <path d="M14 10Q32 -2 50 10M32 6V1" />}
                </>
              )}
            </svg>
            <strong>{wins.length}</strong>
            {label}
          </button>
        ))}
      </div>
      <h2 id="honours" tabIndex={-1} aria-live="polite">
        {c.label} · {wins.length}
      </h2>
      {c.label.includes("Shield") && <p>Shared Shields count once.</p>}
      {decades.length > 1 && (
        <div className="cup-ranges">
          {["", ...decades].map((d) => (
            <a
              key={d}
              aria-current={d === decade ? "true" : undefined}
              href={"#" + c.key + (d ? "/" + d : "")}
            >
              {d || "All years"}
            </a>
          ))}
        </div>
      )}
      {wins.map((w) => (
        <article key={w.id} className="cup-win">
          <div>
            <a href={w.href}>{w.season} →</a>
            {w.managers.map((m) => (
              <a key={m.id} href={"/looking-back/managers/" + m.id}>
                {m.name}
              </a>
            ))}
          </div>
          <div>
            <h3>{w.title || w.detail}</h3>
            {w.title && <p>{w.detail}</p>}
            {w.final && (
              <a href={w.final.href}>Read the final · {w.final.title} →</a>
            )}
            <div className="cup-others">
              {cups
                .filter((o) => o !== c && o.wins.some((v) => v.id === w.id))
                .map((o) => (
                  <a
                    key={o.key}
                    href={"#" + o.key + "/" + w.id.slice(0, 3) + "0s"}
                  >
                    Also won · {o.label} ↗
                  </a>
                ))}
            </div>
          </div>
        </article>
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
  const pins = cities.map((city, i) => ({city, i})).sort((a,b) =>
    Number(a.i === index) - Number(b.i === index)
  );
  function selectPin(city: City, i: number) {
    const nearby = cities.flatMap((other, j) =>
      Math.hypot(city.x - other.x, city.y - other.y) < 7 ? [j] : []
    );
    pick(i === index ? nearby[(nearby.indexOf(i) + 1) % nearby.length] : i);
  }
  return (
    <>
      <div className="atlas">
        <svg aria-hidden="true" viewBox="55 305 780 490">
          {children}
          {pins.map(({city: c, i}) => (
            <g
              key={c.name}
              transform={"translate(" + c.x + " " + c.y + ")"}
              onClick={() => selectPin(c,i)}
            >
              <title>{c.name}</title>
              <circle r={dense ? 7 : 14} fill="transparent" />
              <circle
                r={dense ? (index === i ? 6 : 4) : (index === i ? 10 : 7)}
                stroke="white"
                strokeWidth={dense ? 1.5 : 3}
                fill={index === i ? "#b01d26" : "#161c26"}
              />
            </g>
          ))}
          <text x={Math.max(155,Math.min(735, active.x))} y={active.y - 19}
            textAnchor="middle" fontSize="21" fontWeight="600" pointerEvents="none">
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
