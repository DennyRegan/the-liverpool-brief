import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { directory } from "@/lib/content/directory";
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
        <Link className="rubric" href="/looking-back">
          ← Looking Back
        </Link>
        <h1>
          Player <em>directory</em>
        </h1>
        <p>
          Find a biography or explore key players and top scorers named in the
          season records since 1959–60. Season references are selections, not
          full playing histories.
        </p>
        <Directory rows={directory()} />
      </main>
    </>
  );
}
