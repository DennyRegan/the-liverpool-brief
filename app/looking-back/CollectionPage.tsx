import Link from "next/link";
import { SiteHeader } from "../components/SiteHeader";
import { LeagueCredit } from "../components/LeagueCredit";
import type { ReactNode } from "react";
import "./register.css";
export function CollectionPage({
  title,
  sub,
  children,
  league = false,
}: {
  title: string;
  sub: string;
  children: ReactNode;
  league?: boolean;
}) {
  return (
    <>
      <SiteHeader active="looking-back" />
      <main className="site-width register" id="main-content">
        <Link className="rubric" href="/looking-back">
          ← Looking Back
        </Link>
        <h1>{title}</h1>
        <p>{sub}</p>
        {children}
        {league && <LeagueCredit />}
      </main>
    </>
  );
}
export function Figures({ data }: { data: Record<string, number | string> }) {
  return (
    <dl>
      {Object.entries(data).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
