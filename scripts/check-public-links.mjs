// Run against a local production build. No requests to external destinations.
import { getTimeline } from "../lib/content/timeline.ts";
import { modes } from "../lib/daily.ts";
import { trophies } from "../lib/content/explore.ts";
import { leagueGames, opponentIndex } from "../lib/content/league.ts";
import { getSeasonMap } from "../lib/content/season-map.ts";
import { SHARE_IMAGE } from "../lib/social-metadata.ts";
import { SITE_URL } from "../lib/site.ts";
const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
if (!["localhost", "127.0.0.1"].includes(base.hostname))
  throw Error("Pass a local site URL");
const xml = await (await fetch(new URL("/sitemap.xml", base))).text();
const pages = new Set(
  Array.from(
    xml.matchAll(/<loc>([^<]+)<\/loc>/g),
    (m) => new URL(m[1]).pathname,
  ),
);
if (!pages.size) throw Error("No sitemap entries");
const todo = [...pages],
  bad = [],
  durations = [];
const extras = new Map();
let links = 0;
const identifiers = new Map(),
  anchors = new Map(),
  images = new Set();
const timeline = new Set(getTimeline().moments.map((m) => m.id));
const cups = trophies();
const clubs = new Set(opponentIndex().map((c) => c.name));
function resolves(path, id) {
  if (identifiers.get(path)?.has(id)) return true;
  if (path === "/looking-back/explore/quiz") return Object.hasOwn(modes, id);
  const [kind, season, date] = id.split("/");
  if (path === "/looking-back/statistics")
    return (
      ["records", "positions", "starts", "club", "decade", "manager"].includes(
        kind,
      ) &&
      leagueGames(season).length &&
      leagueGames(date).length
    );
  if (path === "/looking-back/explore/trophies")
    return cups.some(
      (c) =>
        c.key === kind &&
        (!season || c.wins.some((w) => w.id.slice(0, 3) + "0s" === season)),
    );

  if (path === "/looking-back/timeline") return timeline.has(id.split("/")[0]);
  if (path === "/looking-back/results") {
    if (["day", "club", "season", "compare"].includes(id)) return true;
    if (kind === "club") return clubs.has(season);
    if (kind === "compare")
      return leagueGames(season).length && leagueGames(date).length;
    if (kind === "season")
      return leagueGames(season).some((row) => !date || row[0] === date);
  }
  if (path.endsWith("/map") && /^game-\d+$/.test(id))
    return Boolean(
      getSeasonMap(path.split("/")[3])?.games[Number(id.slice(5)) - 1],
    );
  return false;
}
async function worker() {
  while (todo.length) {
    const path = todo.shift(),
      start = performance.now();
    const response = await fetch(new URL(path, base), { redirect: "manual" });
    if (!response.ok) {
      bad.push([path, response.status]);
      continue;
    }
    const html = (await response.text()).replace(
      /<script\b[^>]*>[\s\S]*?<\/script>/g,
      "",
    );
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (!canonical || new URL(canonical).href !== new URL(path, SITE_URL).href)
      bad.push([path, "canonical", canonical]);
    for (const [tag, value] of [
      ["og:image", SHARE_IMAGE.url],
      ["twitter:image", SHARE_IMAGE.url],
      ["og:image:width", String(SHARE_IMAGE.width)],
      ["og:image:height", String(SHARE_IMAGE.height)],
      ["og:image:alt", SHARE_IMAGE.alt],
      ["twitter:image:alt", SHARE_IMAGE.alt],
      ["twitter:card", "summary_large_image"],
    ]) {
      const pattern = new RegExp(`<meta (?:property|name)="${tag}" content="([^"]+)"`, "g");
      const found = Array.from(html.matchAll(pattern), m => m[1]);
      if (found.length !== 1 || found[0] !== value)
        bad.push([path, tag, found]);
    }
    images.add(new URL(SHARE_IMAGE.url).pathname);
    identifiers.set(
      path,
      new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1])),
    );
    durations.push([Math.round(performance.now() - start), path]);
    if (!html.includes("<h1")) bad.push([path, "missing heading"]);
    for (const m of html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
      const link = new URL(m[1], new URL(path, base));
      if (![base.origin, SITE_URL].includes(link.origin)) continue;
      links++;
      if (link.hash && pages.has(link.pathname))
        anchors.set(link.pathname + link.hash, path);
      if (!pages.has(link.pathname)) extras.set(link.pathname, path);
    }
  }
}
await Promise.all(Array.from({ length: 3 }, worker));
for (const [target, from] of anchors) {
  const [path, id] = target.split("#");
  if (!resolves(path, decodeURIComponent(id)))
    bad.push([from, target, "fragment"]);
}
const previews = [...images];
async function checkImages() {
  while (previews.length) {
    const image = previews.shift();
    const res = await fetch(new URL(image, base), { redirect: "manual" });
    if (
      !res.ok ||
      !res.headers.get("content-type")?.startsWith("image/") ||
      (await res.arrayBuffer()).byteLength < 100
    )
      bad.push([image, res.status, "invalid image"]);
  }
}
await Promise.all(Array.from({ length: 3 }, checkImages));
console.log(anchors.size, "fragment targets,", images.size, "social images");
for (const [url, path] of extras) {
  const res = await fetch(new URL(url, base), {
    method: "HEAD",
    redirect: "manual",
  });
  if (!res.ok) bad.push([path, url, res.status]);
}
console.log(
  pages.size,
  "pages",
  links,
  "internal links",
  bad.length,
  "issues. Slowest local responses (ms)",
  durations.sort((a, b) => b[0] - a[0]).slice(0, 3),
);
if (bad.length) {
  console.error(bad.slice(0, 50));
  process.exitCode = 1;
}
