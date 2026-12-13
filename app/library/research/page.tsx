import { sections } from "@/lib/navigation";
import { getNewsletterConfig } from "@/lib/newsletter-config";
import { dateName } from "@/lib/league";
import { SiteHeader } from "@/app/components/SiteHeader";
import { index, results, similar } from "@/lib/content/research";
import { getSeasonNames } from "@/lib/content/seasons";
import { fold } from "@/lib/library-search";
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
    exact = get("exact") === "1";
  const hits = results(docs, q, kind, exact),
    limit = Math.max(20, Math.min(500, Number(get("show")) || 20));
  const names = [...new Set(Object.values(getSeasonNames()))];
  const suggestions =
    q && !hits.length
      ? names
          .filter(
            (n) => similar(q, n) || n.split(" ").some((w) => similar(q, w)),
          )
          .slice(0, 6)
      : [];
  const terms = fold(q).split(" ").filter(Boolean);
  const destinations =
    !kind && terms.length
      ? [
          ...sections.flatMap((s) => [[s.href, s.label], ...s.links]),
          ["/library", "Library catalogue"],
          ["/about", "About Denny Regan"],
          ["/library/research", "Full-text search"],
        ].filter(
          ([href, label]) =>
            (href !== "/newsletter" || getNewsletterConfig()) &&
            terms.every((term) => fold(label + " " + href).includes(term)),
        )
      : [];
  return (
    <>
      <SiteHeader />
      <main className="site-width register" id="main-content">
        <a href="/library" className="rubric">
          ← Library
        </a>
        <h1>
          Search the <em>site</em>
        </h1>
        <p>Search sections, tools and the full text of the collection.</p>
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
              <option value="">All collections</option>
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
        {destinations.length > 0 && (
          <nav aria-label="Matching destinations">
            {destinations.map(([href, label]) => (
              <a key={href} href={href}>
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
              {hits.length} writing results for “{q}”
            </p>
            {!hits.length && (
              <nav>
                {suggestions.map((n) => (
                  <a key={n} href={"?q=" + encodeURIComponent(n)}>
                    Try {n} →
                  </a>
                ))}
                <a href={"/library?q=" + encodeURIComponent(q)}>
                  Search the library catalogue →
                </a>
                <a href="/library/research">Clear search</a>
              </nav>
            )}
            {hits.slice(0, limit).map((h) => {
              const at = fold(h.line).indexOf(terms[0]);
              const start = at > 90 ? h.line.lastIndexOf(" ", at - 75) + 1 : 0;
              const snippet = h.line.slice(start, start + 285);
              return (
                <section className="reg-season" key={h.href}>
                  <small>
                    {h.kind}{" "}
                    {h.date
                      ? (h.kind === "Matches"
                          ? " · Played "
                          : " · Published ") + dateName(h.date)
                      : ""}
                  </small>
                  <div>
                    <h3>
                      <a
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
                    </h3>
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
                    })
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
