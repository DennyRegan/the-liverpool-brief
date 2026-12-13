// Run against a local production build. No requests to external destinations.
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
    durations.push([Math.round(performance.now() - start), path]);
    if (!html.includes("<h1")) bad.push([path, "missing heading"]);
    for (const m of html.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
      const link = new URL(m[1], new URL(path, base));
      if (![base.origin, SITE_URL].includes(link.origin)) continue;
      links++;
      if (!pages.has(link.pathname)) extras.set(link.pathname, path);
    }
  }
}
await Promise.all(Array.from({ length: 3 }, worker));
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
  console.error(bad.slice(0, 15));
  process.exitCode = 1;
}
