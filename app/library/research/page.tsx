import { ReturnToReading } from "@/app/components/ReturnToReading";
import { destinations, siteSearch } from "@/lib/content/site-search";
import { dateName } from "@/lib/league";
import { SiteHeader } from "@/app/components/SiteHeader";
import { index, similar } from "@/lib/content/research";
import { getSeasonNames } from "@/lib/content/seasons";
import { fold, quoted, searchDate, datePhrases } from "@/lib/library-search";
import "../../looking-back/register.css";
export const metadata = {
  title: "Search the site | The Liverpool Brief",
  robots: { index: false, follow: true },
};
type Query = Promise<Record<string, string | string[] | undefined>>;
export default async function Research({
  searchParams,
}: {
  searchParams: Query;
}) {
  const params = await searchParams;
  const get = (k: string) =>
    typeof params[k] === "string" ? params[k].trim().slice(0, 90) : "";
  const docs = index(),
    kinds = [...new Set(docs.map((d) => d.kind))],
    kind = kinds.includes(get("kind")) ? get("kind") : "",
    q = get("q"),
    exact = quoted(q) || get("exact") === "1";
  const hits = siteSearch(docs, q, kind, exact),
    limit = Math.max(
      20,
      Math.min(
        Math.max(20, hits.length),
        Math.floor(Number(get("show"))) || 20,
      ),
    );
  const names = [...new Set(Object.values(getSeasonNames()))];
  const suggestions =
    q && !hits.length
      ? names
          .filter(
            (n) => similar(q, n) || n.split(" ").some((w) => similar(q, w)),
          )
          .slice(0, 6)
      : [];
  const day = searchDate(q);
  const terms = (day ? datePhrases(day)[1] : fold(q))
    .split(" ")
    .filter(Boolean);
  const tools = kind ? [] : destinations(q, exact);
  const search = new URLSearchParams({ q });
  if (kind) search.set("kind", kind);
  if (exact) search.set("exact", "1");
  if (limit > 20) search.set("show", String(limit));
  const total = hits.length + tools.length;
  const finder = "/looking-back/explore/finder";
  return (
    <>
      <SiteHeader />
      <main className="site-width register" id="main-content">
        <a
          href={q ? "/library?q=" + encodeURIComponent(q) : "/library"}
          className="rubric"
        >
          ← Library
        </a>
        <h1>
          Search the <em>site</em>
        </h1>
        <p>
          Search the catalogue and full text together. Use quotation marks for a
          phrase, or enter a match date.
        </p>
        <form className="reg-controls" key={q + kind + exact}>
          <label>
            Words or name
            <input
              name="q"
              defaultValue={q}
              maxLength={90}
              list="subjects"
              type="search"
              placeholder="Kenny Dalglish"
            />
          </label>
          <datalist id="subjects">
            {names.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
          <label>
            Collection
            <select name="kind" defaultValue={kind}>
              <option value="">Entire site</option>
              {kinds.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            Match
            <select name="exact" defaultValue={exact ? "1" : "0"}>
              <option value="0">All words</option>
              <option value="1">Phrase in order</option>
            </select>
          </label>
          <button>Search →</button>
        </form>
        {tools.length > 0 && (
          <nav aria-label="Matching destinations">
            {tools.map(([href, label]) => (
              <a key={href} href={href} className="text-balance">
                {label} →
              </a>
            ))}
          </nav>
        )}
        {!q ? (
          <nav>
            {["Kenny Dalglish", "Istanbul", "Melwood", "Spion Kop"].map((n) => (
              <a key={n} href={"?q=" + encodeURIComponent(n)}>
                {n} →
              </a>
            ))}
          </nav>
        ) : (
          <>
            <p>
              {total} {total === 1 ? "result" : "results"} for{" "}
              {quoted(q) ? q : "“" + q + "”"}
              {kind ? " in " + kind : ""}
            </p>
            <nav aria-label="Refine search">
              {!tools.some(([href]) => href === finder) && (
                <a href={finder + "?" + search}>Try this in Match finder →</a>
              )}
              {kind && (
                <a
                  href={
                    "/library/research?q=" +
                    encodeURIComponent(q) +
                    (exact ? "&exact=1" : "")
                  }
                >
                  Search the entire site →
                </a>
              )}
              <a href="/library/research">Clear search</a>
            </nav>
            {!hits.length && !tools.length && suggestions.length > 0 && (
              <nav>
                {suggestions.map((n) => (
                  <a key={n} href={"?q=" + encodeURIComponent(n)}>
                    Try {n} →
                  </a>
                ))}
              </nav>
            )}
            <ReturnToReading />
            {hits.slice(0, limit).map((h,index) => {
              const at = fold(h.line).indexOf(
                day
                  ? (datePhrases(day).find((d) => fold(h.line).includes(d)) ??
                      terms[0])
                  : terms[0],
              );
              const start = at > 90 ? h.line.lastIndexOf(" ", at - 75) + 1 : 0;
              const snippet = h.line.slice(start, start + 285);
              return (
                <section className="reg-season" key={h.href}>
                  <small>
                    {h.kind}{" "}
                    {h.date
                      ? (h.kind === "Matches" || h.kind === "League fixture"
                          ? " · Played "
                          : " · Published ") + dateName(h.date)
                      : ""}
                  </small>
                  <div>
                    <h2>
                      <a data-reading-link id={`hit-${index+1}`}
                        href={
                          h.href +
                          (h.line
                            ? "#passage=" +
                              encodeURIComponent(fold(h.line).slice(0, 120))
                            : "")
                        }
                      >
                        {h.title} →
                      </a>
                    </h2>
                    {h.line && (
                      <p>
                        {start > 0 ? "…" : ""}
                        {snippet
                          .split(/(\s+)/)
                          .map((w, i) =>
                            terms.some((t) => fold(w).includes(t)) ? (
                              <mark key={i}>{w}</mark>
                            ) : (
                              w
                            ),
                          )}
                        {h.line.length > start + 285 ? "…" : ""}
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
            {hits.length > limit && (
              <nav>
                <a
                  href={
                    "?" +
                    new URLSearchParams({
                      q,
                      kind,
                      exact: exact ? "1" : "0",
                      show: String(limit + 20),
                    }) + "#hit-" + (limit + 1)
                  }
                >
                  More results →
                </a>
              </nav>
            )}
          </>
        )}
      </main>
    </>
  );
}
