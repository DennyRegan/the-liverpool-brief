import Link from "next/link";
import { getNewsletterConfig } from "@/lib/newsletter-config";

const sections = [
  ["/", "Home", "home"],
  ["/articles", "Articles", "articles"],
  ["/regan-on-football", "Football Observed", "football-observed"],
  ["/looking-back", "Looking Back", "looking-back"],
] as const;

export function SiteHeader({ active }: { active?: typeof sections[number][2] | "about" }) {
  return <header className={active === "home" ? "press cover" : "press"}>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <div className="site-width">
      <div className="imprint">
        <Link href="/about"><span>Independent </span>Liverpool FC writing</Link>
        <Link href="/library" className="shelf-link" aria-label="Search the library and saved reading"><svg width="14" height="14" viewBox="0 0 20 20" stroke="currentColor" fill="none" strokeWidth="2" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m13 13 6 6"/></svg>Library</Link>
        <Link href={getNewsletterConfig() ? "/newsletter" : "/about"}>{getNewsletterConfig() ? "Newsletter ↗" : "About ↗"}</Link>
      </div>
      <Link href="/" className="nameplate">The Liverpool <em>Brief</em></Link>
      <nav aria-label="Main navigation">
        {sections.map(([href, label, key]) => <Link key={href} href={href} aria-current={active === key ? "page" : undefined}>{label}</Link>)}
      </nav>
      <details className="quick-tools"><summary>My Liverpool &amp; tools</summary><div><Link href="/my-liverpool">My Liverpool</Link><Link href="/library/research">Search full text</Link><Link href="/looking-back/transfers">Transfers</Link><Link href="/looking-back/rivalries">Rivalries</Link><Link href="/looking-back/europe">In Europe</Link><Link href="/looking-back/record-book">Record book</Link><a href="/offline.html">Offline reading</a></div></details>
    </div>
  </header>;
}
