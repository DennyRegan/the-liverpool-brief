import { leagueCupFeature } from "@/lib/content/league-cup-series";
import {guideIndex} from "@/lib/content/trophy-guides";
import { trophyReading } from "@/lib/content/trophy-reading";
import { TypeSize } from "@/app/components/TypeSize";
import { romeJourney } from "@/lib/content/rome-journey";
import {parentSection} from "@/lib/navigation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/app/components/SiteHeader";
import { LeagueCredit } from "@/app/components/LeagueCredit";
import { SeasonMapBase } from "@/app/components/SeasonMapBase";
import { socialMetadata } from "@/lib/social-metadata";
import { people, trophies, places } from "@/lib/content/explore";
import { finderMatches } from "@/lib/content/finder";
import { getResultArchive } from "@/lib/content/league";
import { getLondonToday } from "@/lib/content/homepage";
import { tools, explorePath, type Tool } from "@/lib/explore";
import { project } from "@/lib/season-map/views";
import base from "@/lib/season-map/base.json";
import { Connections, XI, Atlas, Room } from "../Collection";
import { edition } from "@/lib/content/daily";
import { Daily } from "../Daily";
import { Finder, Lifetime } from "../Games";
import "@/app/components/season-map.css";
import "../explore.css";
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(tools).map((tool) => ({ tool }));
type Props = { params: Promise<{ tool: Tool }> };
export async function generateMetadata({ params }: Props) {
  const { tool } = await params;
  if (!Object.hasOwn(tools, tool)) notFound();
  return socialMetadata(tools[tool][0] + " | The Liverpool Brief", tools[tool][1], explorePath(tool));
}
function Feature({ tool }: { tool: Tool }) {
  switch (tool) {
    case "connections":
      return <Connections {...people()} />;
    case "xi":
      return <XI players={people().list.filter((p) => p.player)} />;
    case "trophies":
      return <Room leagueSeries={leagueCupFeature()} guides={guideIndex()} cups={trophies()} journey={romeJourney()} reading={trophyReading()} />;
    case "atlas":
      return (
        <Atlas
          cities={places().map((c) => ({
            ...c,
            ...project(base.projection, c.lat, c.lng),
          }))}
        >
          <SeasonMapBase />
        </Atlas>
      );
    case "finder":
      return <Finder {...finderMatches()} />;
    case "lifetime":
      return <Lifetime seasons={getResultArchive().seasons} today={getLondonToday()} />;
    case "quiz":
      return <Daily initial={edition()} />;
  }
}
export default async function Explore({ params }: Props) {
  const { tool } = await params;
  if (!Object.hasOwn(tools, tool)) notFound();
  const [title, sub] = tools[tool];
  const url = explorePath(tool);
  const parent=parentSection(url)!;
  return (
    <>
      <SiteHeader active="looking-back" />
      <main id="main-content" className={"site-width fieldbook" + (tool === "quiz" ? " daily-page" : "")}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                ["Home", "/"],
                [parent.label, parent.href],
                [title, url],
              ].map(([name, path], i) => ({
                "@type": "ListItem",
                position: i + 1,
                name,
                item: "https://theliverpoolbrief.com" + path,
              })),
            }),
          }}
        />
        <header>
          <Link className="rubric" href={parent.href}>
            ← {parent.label}
          </Link>
          <h1>{title}</h1>
          <p>{sub}</p>
          {tool === "trophies" && (
            <a className="choose-cup" href="#competitions">Choose a competition&nbsp;↓</a>
          )}
          {tool === "trophies" && <TypeSize article={false} offline={false} />}
        </header>
        <Feature tool={tool} />
        {["quiz", "lifetime", "finder", "trophies"].includes(tool) && <LeagueCredit />}
        <nav aria-label="More to explore">
          {Object.entries(tools)
            .filter(([k]) => k !== tool)
            .map(([k, [label]]) => (
              <Link key={k} href={explorePath(k)}>
                {label} →
              </Link>
            ))}
        </nav>
      </main>
    </>
  );
}
