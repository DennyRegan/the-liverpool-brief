import { Plate, Pages } from "../components/Edition";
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
      <main id="main-content" className="site-width register personal-edition">
        <header className="personal-intro">
          <div>
            <h1>
              My <em>Liverpool</em>
            </h1>
            <p>
              Choose your first season, favourite players and matches. Your
              choices stay in this browser.
            </p>
            <Pages
              label="Your Liverpool"
              items={[
                ["/looking-back/your-years", "Your Liverpool years"],
                [
                  "/looking-back/explore/lifetime",
                  "Your lifetime league record",
                ],
                ["/looking-back/explore/xi", "My greatest XI"],
                ["/looking-back/explore/quiz", "Daily games"],
              ]}
            />
          </div>
          <Plate name="family" />
        </header>
        <Dashboard players={directory()} rows={getLibrary()} years={years} />
        <AppTools />
      </main>
    </>
  );
}
