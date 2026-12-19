import Link from "next/link";
import {
  centres,
  centrePath,
  currentCentre,
  details,
  pairing,
} from "@/lib/content/fixtures";

export function MatchCentreInvitation() {
  const fixture = currentCentre(centres);
  if (!fixture) return null;
  return (
    <section className="centre-invite" aria-label="Match Centre">
      <div>
        <h2>Match Centre</h2>
        <p>{details(fixture)}</p>
      </div>
      <Link href={centrePath(fixture)}>{pairing(fixture)} →</Link>
    </section>
  );
}

export function FixtureList() {
  return (
    <details className="centre-list">
      <summary>All fixtures · Match Centre</summary>
      <ul>
        {[...centres]
          .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
          .map((f) => (
            <li key={f.id}>
              <Link href={centrePath(f)}>
                {pairing(f)} <span>{details(f)}</span>
              </Link>
            </li>
          ))}
      </ul>
    </details>
  );
}
