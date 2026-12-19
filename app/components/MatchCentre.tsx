import Link from "next/link";
import {
  centres,
  centreFor,
  centrePath,
  currentCentre,
  details,
  pairing,
} from "@/lib/content/fixtures";

import type { Article } from "@/lib/content/types";

export function MatchCentreInvitation({ report }: { report?: Article }) {
  const fixture = currentCentre(centres);
  if (!fixture) return null;
  const previous = report && centreFor(report);
  return (
    <section className="centre-invite" aria-label="Match Centre">
      <div>
        <h2>Match Centre</h2>
        <p>{details(fixture)}</p>
      </div>
      <Link href={centrePath(fixture)}>{pairing(fixture)} →</Link>
      {report && previous && previous.id !== fixture.id && (
        <p className="centre-report">
          <Link className="ink-link" href={"/articles/" + report.slug}>
            Latest report · {pairing(previous)} →
          </Link>
        </p>
      )}
    </section>
  );
}

export function FixtureList() {
  return (
    <details className="centre-list">
      <summary>All fixtures · Match Centre</summary>
      <ul>
        {[...centres]
          .sort((a, b) => (b.date ?? b.weekCommencing ?? "").localeCompare(a.date ?? a.weekCommencing ?? ""))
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
