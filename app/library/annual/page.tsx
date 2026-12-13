import { PrintAnnual } from "./PrintAnnual";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SiteHeader } from "@/app/components/SiteHeader";
import { annual } from "@/lib/content/annual";
import { dateName } from "@/lib/league";
import { socialMetadata } from "@/lib/social-metadata";
import "./annual.css";
export const metadata = {
  ...socialMetadata(
    "The Liverpool Brief annual 2026",
    "Selected writing from The Liverpool Brief, collected for reading on screen or printing at home.",
    "/library/annual",
  ),
  robots: { index: false, follow: true },
};
export const revalidate = 3600;
export default function Annual() {
  const articles = annual();
  return (
    <>
      <SiteHeader />
      <main className="site-width annual" id="main-content">
        <div className="annual-tools">
          <a href="/library">← Library</a>
          <a download href="/Liverpool-Brief-2026.pdf">Download PDF · 22 pages ↓</a>
          <PrintAnnual />
        </div>
        <header>
          <small>The Liverpool Brief · Selected writing</small>
          <h1>
            The annual
            <br />
            <em>2026</em>
          </h1>
        </header>
        <nav id="contents" aria-label="Annual contents">
          <h2>Contents</h2>
          <p>
            {articles.length} pieces ·{" "}
            {articles.reduce((sum, a) => sum + a.minutes, 0)} min read
          </p>
          {articles.map((a, i) => (
            <a href={"#piece-" + (i + 1)} key={a.href}>
              <b>{String(i + 1).padStart(2, "0")}</b>
              <span>{a.title}</span>
              <small>{a.minutes} min</small>
            </a>
          ))}
        </nav>
        {articles.map((a, i) => (
          <article id={"piece-" + (i + 1)} key={a.href}>
            <small>
              {String(i + 1).padStart(2, "0")} · {a.kind} · {dateName(a.date)}
            </small>
            <h2>{a.title}</h2>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{a.body}</ReactMarkdown>
            <footer>
              <a href={a.href}>Original article →</a>
              <a href="#contents">Contents ↑</a>
            </footer>
          </article>
        ))}
      </main>
    </>
  );
}
