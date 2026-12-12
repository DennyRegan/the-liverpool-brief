import { SiteHeader } from "@/app/components/SiteHeader";
import { socialMetadata } from "@/lib/social-metadata";
import { getYears } from "@/lib/content/years";
import { Years } from "./Years";
export const revalidate = 3600;
export const metadata = socialMetadata(
  "Your Liverpool years | The Liverpool Brief",
  "Choose the season you first followed Liverpool and retrace the managers, leading scorers, honours and games that followed.",
  "/looking-back/your-years",
);
export default function YourYears() {
  return (
    <>
      <SiteHeader active="looking-back" />
      <main className="site-width years" id="main-content">
        <Years rows={getYears()} />
      </main>
    </>
  );
}
