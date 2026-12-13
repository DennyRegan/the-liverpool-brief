import { transfers, movement } from "@/lib/content/transfers";
import { seasonName } from "@/lib/league";
import { CollectionPage } from "../CollectionPage";
import { socialMetadata } from "@/lib/social-metadata";
export const metadata = socialMetadata(
  "Liverpool transfer museum | The Liverpool Brief",
  "Search arrivals and departures in the Liverpool season records.",
  "/looking-back/transfers",
);
export default async function Museum({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const p = await searchParams;
  const value = (k: string) =>
    typeof p[k] === "string" ? p[k].trim().slice(0, 90) : "";
  const q = value("q"),
    year = value("year"),
    direction = value("direction"),
    deal = value("deal");
  const rows = transfers(),
    list = movement(rows, q, year, direction, deal);
  const options = {
    permanent: "Permanent",
    loan: "Loan",
    free: "Free transfer",
    released: "Released",
    retired: "Retired",
  };
  const page = Math.min(
    Math.max(1, Math.floor(Number(value("page"))) || 1),
    Math.max(1, Math.ceil(list.length / 24)),
  );
  const link = (n: number) =>
    "?" + new URLSearchParams({ q, year, direction, deal, page: String(n) });
  return (
    <CollectionPage
      title="Transfer museum"
      sub="Selected arrivals and departures from Liverpool’s season records since 1959–60. Fees appear where recorded."
    >
      <form className="reg-controls" key={JSON.stringify(p)}>
        <label>
          Player or club
          <input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Dalglish or Celtic"
          />
        </label>
        <label>
          Season
          <select name="year" defaultValue={year}>
            <option value="">All seasons</option>
            {[...new Set(rows.map((r) => r.season))].map((s) => (
              <option key={s} value={s}>
                {seasonName(s)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Direction
          <select name="direction" defaultValue={direction}>
            <option value="">Both</option>
            <option value="in">Arrivals</option>
            <option value="out">Departures</option>
          </select>
        </label>
        <label>
          Deal
          <select name="deal" defaultValue={deal}>
            <option value="">All deals</option>
            {Object.entries(options).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button>Find moves →</button>
      </form>
      <nav>
        <strong>{list.length} records</strong>
        <a href="?">Reset filters</a>
      </nav>
      {list.slice((page - 1) * 24, page * 24).map((r, i) => (
        <section className="reg-season" key={i}>
          <div>
            <small>
              {r.direction === "in" ? "Arrival" : "Departure"} ·{" "}
              {options[r.deal]}
            </small>
            <a href={"/looking-back/seasons/" + r.season + "#transfers"}>
              {seasonName(r.season)} transfers →
            </a>
          </div>
          <div>
            <h3>
              {r.bio ? (
                <a href={"/looking-back/biographies/" + r.personId}>
                  {r.name} →
                </a>
              ) : (
                r.name
              )}
            </h3>
            <p>
              {r.direction === "in" ? "From " : ""}
              {r.direction === "out" &&
              !["retired", "released"].includes(r.deal)
                ? "To "
                : ""}
              {r.club}
              {r.fee && " · " + r.fee}
            </p>
            {r.note && <p>{r.note}</p>}
          </div>
        </section>
      ))}
      {list.length > 24 && (
        <nav>
          {page > 1 && <a href={link(page - 1)}>← Previous</a>}Page {page} of{" "}
          {Math.ceil(list.length / 24)}
          {page * 24 < list.length && <a href={link(page + 1)}>Next →</a>}
        </nav>
      )}
    </CollectionPage>
  );
}
