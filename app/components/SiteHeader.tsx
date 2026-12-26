import Link from "next/link";
import { SectionNav } from "./SectionNav";

export function SiteHeader({
  active,
}: {
  active?: "home" | "articles" | "football-observed" | "looking-back" | "about";
}) {
  return (
    <header className={active === "home" ? "press cover" : "press"}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="site-width">
        <div className="edition-bar">
          <Link href="/about">
            <span>Independent Liverpool FC writing</span>
            <b>About</b>
          </Link>
          <Link href="/library">Library</Link>
          <form
            role="search"
            aria-label="Site search"
            action="/library/research"
          >
            <input
              type="search"
              name="q"
              placeholder="Search"
              aria-label="Search the site"
              maxLength={90}
            />
            <button aria-label="Search">
              <svg
                width="18"
                height="18"
                viewBox="0 0 20 20"
                stroke="currentColor"
                strokeWidth="1.8"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="8" cy="8" r="6" />
                <path d="m13 13 6 6" />
              </svg>
            </button>
          </form>
        </div>
        <Link
          href="/"
          className="nameplate"
          aria-label="The Liverpool Brief home"
        >
          The Liverpool <em>Brief</em>
        </Link>
        <SectionNav historicalArchive={active === "looking-back"} />
      </div>
    </header>
  );
}
