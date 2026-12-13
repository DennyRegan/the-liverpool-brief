import { AppTools } from "../components/Offline";
import { SiteHeader } from "../components/SiteHeader";
import { directory } from "@/lib/content/directory";
import { getYears } from "@/lib/content/years";
import { getLibrary } from "@/lib/content/library";
import { Dashboard } from "./Dashboard";
import "../looking-back/register.css";
export const revalidate = 3600;
export const metadata = {
  title: "My Liverpool | The Liverpool Brief",
  robots: { index: false, follow: true },
};
export default function Personal() {
  const years = getYears().map((y) => ({
    id: y.id,
    honours: y.honours.length,
    titles: y.honours.filter((h) =>
      ["first-division", "premier-league"].includes(h.id),
    ).length,
  }));
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="site-width register">
        <h1>
          My <em>Liverpool</em>
        </h1>
        <p>
          Choose a first season, favourite players and matches. Your selections
          stay in this browser.
        </p>
        <AppTools />
        <Dashboard players={directory()} rows={getLibrary()} years={years} />
      </main>
    </>
  );
}
