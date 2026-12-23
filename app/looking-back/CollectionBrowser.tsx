"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";

export type CollectionEntry = {
  id: string;
  decade: string;
  facet: string[];
  opponent?: string;
  name?: string;
  surname?: string;
  initial?: string;
  card: ReactNode;
};
const changeEvent = "history-collection-change";
const snapshot = () => location.search;
function subscribe(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener(changeEvent, update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener(changeEvent, update);
  };
}
function changeQuery(values: Record<string, string>) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  url.hash = "";
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event(changeEvent));
}
export function CollectionBrowser({ entries, kind }: {entries: CollectionEntry[]; kind: "matches" | "people"}) {
  const query = useSyncExternalStore(subscribe, snapshot, () => "");
  const params = new URLSearchParams(query);
  const facet = params.get("filter") ?? "";
  const opponent = params.get("opponent") ?? "";
  const alpha = kind === "people" && params.get("view") === "az";
  const initial = alpha ? params.get("letter") ?? "" : "";
  const filtered = entries.filter(entry => (!facet || entry.facet.includes(facet)) &&
    (!opponent || entry.opponent === opponent) && (!initial || entry.initial === initial));
  const sorted = alpha ? [...filtered].sort((a,b) => (a.surname ?? "").localeCompare(b.surname ?? "", "en-GB") || (a.name ?? "").localeCompare(b.name ?? "", "en-GB")) : filtered;
  const grouped = new Map<string, CollectionEntry[]>();
  for (const entry of sorted) {
    const key = alpha ? entry.initial! : entry.decade;
    grouped.set(key, [...(grouped.get(key) ?? []), entry]);
  }
  const facets = [...new Set(entries.flatMap(entry => entry.facet))].sort();
  const opponents = [...new Set(entries.flatMap(entry => entry.opponent ? [entry.opponent] : []))].sort((a,b)=>a.localeCompare(b,"en-GB"));
  const letters = [...new Set(entries.map(entry=>entry.initial).filter(Boolean))].sort() as string[];
  // Native selects can clip long historical names. Keep the active filters readable at any width.
  const selection = [
    facets.includes(facet) && facet,
    opponents.includes(opponent) && opponent,
    letters.includes(initial) && initial,
  ].filter(Boolean).join(" · ");
  const prefix = kind === "matches" ? "games-" : "decade-";
  const groupId = (key: string) => alpha ? "surname-" + key : prefix + key;
  useEffect(() => {
    function reveal() {
      const id = location.hash.slice(1);
      const target = document.getElementById(id);
      const disclosure = target?.closest<HTMLDetailsElement>("details.collection-group");
      if (!disclosure) return;
      disclosure.open = true;
      requestAnimationFrame(() => {
        const focus = target?.matches("li") ? target.querySelector("a") : disclosure.querySelector("summary");
        if (focus instanceof HTMLElement) {
          focus.focus({preventScroll:true});
          focus.scrollIntoView({block:"start"});
        }
      });
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [query]);
  return <div className="collection-browser">
    <div className="collection-filters" aria-label="Filter collection">
      {kind === "people" && <label>Browse<select value={alpha ? "az" : ""} onChange={e=>changeQuery({view:e.target.value,letter:""})}><option value="">By decade</option><option value="az">A–Z by surname</option></select></label>}
      <label>{kind === "matches" ? "Competition" : "Playing position or role"}<select value={facet} onChange={e=>changeQuery({filter:e.target.value})}><option value="">All {kind === "matches" ? "competitions" : "roles"}</option>{facets.map(value=><option key={value}>{value}</option>)}</select></label>
      {kind === "matches" && <label>Opponent<select value={opponent} onChange={e=>changeQuery({opponent:e.target.value})}><option value="">All opponents</option>{opponents.map(value=><option key={value}>{value}</option>)}</select></label>}
      {alpha && <label>Surname begins with<select value={initial} onChange={e=>changeQuery({letter:e.target.value})}><option value="">All letters</option>{letters.map(value=><option key={value}>{value}</option>)}</select></label>}
      {(facet || opponent || alpha || initial) && <button type="button" onClick={()=>changeQuery({filter:"",opponent:"",view:"",letter:""})}>Clear filters</button>}
    </div>
    <p className="collection-total" role="status">{filtered.length} of {entries.length} {kind === "matches" ? "matches" : "biographies"}
      {selection && <> · {selection}</>}
    </p>
    {filtered.length ? <>
      <nav className="era-links" aria-label={alpha ? "Jump to surname initial" : "Jump to decade"}>
        {[...grouped.keys()].map(key=><a key={key} href={"#"+groupId(key)}>{key}</a>)}
      </nav>
      {[...grouped].map(([key, group])=><details className="collection-group" key={groupId(key)} open={Boolean(facet || opponent || initial) && filtered.length <= 18}>
        <summary><h2>{key}</h2><span>{group.length}</span></summary>
        <ol className={kind === "matches" ? "match-register" : "history-list"} id={groupId(key)}>
          {group.map(entry=><li key={entry.id} id={"reading-"+entry.id} onClick={e=>{
            const link=(e.target as HTMLElement).closest("a");
            if(!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const url=new URL(location.href);url.hash="reading-"+entry.id;
            history.replaceState(history.state,"",url);
            try {sessionStorage.setItem("collection-return",JSON.stringify({article:link.pathname,href:url.pathname+url.search+url.hash}));} catch {}
          }}>
            {alpha && <p className="collection-person">{entry.name}</p>}
            {entry.card}
          </li>)}
        </ol>
      </details>)}
    </> : <p className="empty-state">No results match these filters. Clear a filter to see more.</p>}
    <noscript><style>{".collection-filters { display: none }"}</style><p>Open a decade to browse the collection, or use Library search.</p></noscript>
  </div>;
}
