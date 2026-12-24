import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { directoryWithHistory } from "@/lib/content/directory";
import { socialMetadata } from "@/lib/social-metadata";
import { Directory } from "./Directory";
import "../looking-back/register.css";
export const revalidate = 3600;
export const metadata = socialMetadata(
  "Liverpool player directory | The Liverpool Brief",
  "Find players in Liverpool biographies, season records and writing.",
  "/players",
);
export default function Players() {
  return (
    <>
      <SiteHeader active="looking-back" />
      <main className="register site-width" id="main-content">
        <Link className="rubric" href="/people">
          ← The People
        </Link>
        <h1>
          Player <em>directory</em>
        </h1>
        <p>
          Find a biography or explore selected season records. Before 1959–60,
          the directory also includes arrivals and departures. A transfer alone
          gives no evidence of an appearance. These lists are incomplete.
        </p>
        <Directory rows={directoryWithHistory()} />
      </main>
    </>
  );
}
