import { socialMetadata } from "@/lib/social-metadata";
import { loadTables } from "@/lib/exhibition/pack";
import { checkedTable } from "@/lib/exhibition/race";
import { notFound } from "next/navigation";
import {
  collection,
  fixtures,
  through,
  exhibitionEnabled,
} from "@/lib/exhibition/season";
import { leagueGames } from "@/lib/content/league";
import { Exhibition } from "@/app/exhibition/Exhibition";
import { Chart } from "@/app/exhibition/Chart";
import "@/app/exhibition/exhibition.css";
export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ season: string }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const { season } = await params;
  if (!exhibitionEnabled(season)) notFound();
  const { view, id, panel } = await searchParams;
  const labels: Record<string, string> = {
    contents: "Museum index",
    record: "Fixtures and timeline",
    race: "Championship race",
    europe: "European Cup route",
    days: "Wembley to Rome",
    city: "Liverpool in 1976",
    people: "Squad and transfers",
    museum: "Collection and evidence",
  };
  let title = Object.hasOwn(labels, view) ? labels[view] : "";
  if (view === "read" || view === "person") {
    const c = collection(season, fixtures(season));
    title =
      (view === "read"
        ? c.pack.entries.find((e) => e.id === id)?.title
        : c.people.find((p) => p.id === id)?.name) ?? title;
  }
  if (view === "match")
    title = fixtures(season)[Number(id) - 1]?.fixture ?? title;
  if (view === "sequence")
    title =
      (panel === "race" ? "Race · " : "") +
      "Game " +
      through(fixtures(season), id).length;
  if (view === "days" && /^1977-05-2[1-5]$/.test(id))
    title += " · " + id.slice(-2) + " May";
  const path = "/looking-back/seasons/" + season + "/exhibition";
  const metadata = socialMetadata((title ? title + " · " : "") + "Liverpool 1976–77 | The Liverpool Brief Museum",
    "Explore Liverpool’s 1976–77 season through ten chapters, all 62 fixtures, the championship race and the journey from Wembley to Rome.", path);
  return view && view !== "cover" ? { ...metadata, robots: { index: false, follow: true } } : metadata;
}
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ season: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { season } = await params;
  if (!exhibitionEnabled(season)) notFound();
  const q = await searchParams;
  const single = (k: string) => (typeof q[k] === "string" ? q[k] : "");
  const view = single("view") || "cover",
    id = single("id"),
    panel = single("panel");
  const all = fixtures(season),
    sequence = view === "sequence";
  const games = sequence ? through(all, id) : all;
  return (
    <Exhibition
      standings={
        view === "race"
          ? loadTables(season).filter((t) =>
              checkedTable(
                t,
                season,
                games.filter((g) => g.iso <= t.date),
                leagueGames(season).length,
              ),
            )
          : []
      }
      filters={new URLSearchParams(
        ["cup", "month", "order", "find"].map((k) => [k, single(k)]),
      ).toString()}
      season={season}
      games={games}
      count={all.length}
      totalGames={leagueGames(season).length}
      view={view}
      id={id}
      panel={panel}
      collection={
        sequence
          ? undefined
          : collection(season, games, view === "read" ? id : "", view)
      }
    >
      {["cover", "europe", "days"].includes(view) && (
        <Chart games={all} view={view} />
      )}
    </Exhibition>
  );
}
