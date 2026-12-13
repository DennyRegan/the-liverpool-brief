// Export from a local production build of HEAD. Never read cookies or hosting configuration.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { getTimeline } from "../lib/content/timeline.ts";
import { SITE_URL } from "../lib/site.ts";
import { getPublicSitemap } from "../lib/content/sitemap.ts";
const { parse } = createRequire(import.meta.url)(
  "next/dist/compiled/node-html-parser",
);
const [port, destination] = process.argv.slice(2);
if (!/^\d+$/.test(port) || !destination)
  throw Error("Usage: npm run preserve -- PORT ../new-edition");
const out = path.resolve(destination);
if (out.startsWith(process.cwd() + path.sep))
  throw Error("Store outside the site");
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
if (
  git(
    "status",
    "--porcelain",
    "--",
    "app",
    "lib",
    "assets",
    "public",
    "content",
    "package.json",
    "package-lock.json",
    "next.config.ts",
  )
)
  throw Error("Commit the reviewed source before taking a snapshot");
const revision = git("rev-parse", "HEAD");
const base = "http://127.0.0.1:" + Number(port);
async function read(url) {
  const r = await fetch(base + url, { redirect: "error" });
  if (!r.ok) throw Error(url + " " + r.status);
  return r.text();
}
const paths = new Set(getPublicSitemap().map((x) => new URL(x.url).pathname));
const served = new Set(
  Array.from(
    (await read("/sitemap.xml")).matchAll(/<loc>(.*?)<\/loc>/g),
    (m) => new URL(m[1]).pathname,
  ),
);
if (paths.size !== served.size || [...paths].some((p) => !served.has(p)))
  throw Error(
    "Sitemap mismatch. Match the build and public newsletter settings.",
  );
fs.mkdirSync(out, { mode: 0o700 });
const write = (file, data) => {
  const target = path.join(out, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, data);
};
const files = git("ls-tree", "-r", "--name-only", revision).split("\n");
function route(file) {
  const f = file.replace(/\.(md|json)$/, "");
  return f
    .replace(/^content\/(articles|archive)\/liverpool\//, "/$1/")
    .replace(/^content\/looking-back\//, "/looking-back/")
    .replace(/^content\//, "/looking-back/")
    .replace(/season-maps\/([^/]+)\/.+$/, "seasons/$1/map");
}
const articles = {};
const selected = files.filter((f) => {
  if (/^(app|lib|assets|public)\//.test(f))
    return /\.(ts|tsx|js|css|json|txt|ttf|woff2|webp|svg|png|jpe?g|pdf|html|md)$/.test(
      f,
    );
  if (
    /^(package(-lock)?\.json|next.config.ts|tsconfig.json|postcss.config.mjs)$/.test(
      f,
    )
  )
    return true;
  if (
    /^content\/(league\/games|league\/lineups|players|opponents|timeline\/[a-z-]+|looking-back\/season-names)\.json$/.test(
      f,
    )
  )
    return true;
  if (!/^content\/.+\.(md|json)$/.test(f)) return false;
  const p = route(f);
  if (!paths.has(p)) return false;
  (articles[p] ??= []).push(f);
  return true;
});
fs.mkdirSync(path.join(out, "source"));
execFileSync("tar", ["-xf", "-", "-C", path.join(out, "source")], {
  input: execFileSync("git", ["archive", revision, "--", ...selected], {
    maxBuffer: 64 * 1024 * 1024,
  }),
});
// Keep editorial research out of the reader archive, including non-display fields.
for (const f of selected) {
  if (!f.startsWith("content/looking-back/")) continue;
  if (f.includes("/seasons/") && f.endsWith(".json")) {
    const record = JSON.parse(fs.readFileSync(path.join(out, "source", f)));
    record.researchNotes = [];
    write("source/" + f, JSON.stringify(record, null, 2));
  }
  if (f.includes("/season-maps/") && f.endsWith("/games.json")) {
    const games = JSON.parse(fs.readFileSync(path.join(out, "source", f)));
    for (const game of games) {
      if (/unresolved/i.test(game.flags)) game.attendance = null;
      game.flags = "";
      game.attendance_alt = null;
    }
    write("source/" + f, JSON.stringify(games, null, 2));
  }
}
const series = JSON.parse(
  git("show", revision + ":content/series/series.json"),
).filter((s) => paths.has("/looking-back/series/" + s.slug));
write("source/content/series/series.json", JSON.stringify(series, null, 2));
const html = (p) => (p === "/" ? "index.html" : p.slice(1) + "/index.html");
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const pages = [],
  queue = [...paths].sort();
async function worker() {
  while (queue.length) {
    const p = queue.shift(),
      // The parser treats noscript as raw text. Expose the fallback index
      // before rewriting URLs so it also works in a script-enabled reader.
      doc = parse(
        (await read(p))
          .replaceAll("<noscript>", '<div class="plain-index">')
          .replaceAll("</noscript>", "</div>"),
      ),
      main = doc.querySelector("main");
    if (!main || main.querySelector(".ha-scheduled")) throw Error("Check " + p);
    if (
      new URL(doc.querySelector("link[rel=canonical]")?.getAttribute("href"))
        .href !== new URL(p, SITE_URL).href
    )
      throw Error("Unexpected canonical " + p);
    if (p === "/looking-back/timeline") {
      const entries = main.querySelectorAll(".plain-index article");
      const { moments } = getTimeline();
      if (entries.length !== moments.length)
        throw Error("Unexpected timeline length");
      entries.forEach((entry, i) => {
        if (!entry.querySelector("h3")?.text.includes(moments[i].title))
          throw Error("Check timeline order " + i);
        entry.setAttribute("id", moments[i].id);
      });
    }
    const title = doc.querySelector("h1")?.text.trim() || p;
    const relative = (f) => path.posix.relative(path.posix.dirname(html(p)), f);
    for (const el of main.querySelectorAll(
      "script,style,button,form,iframe,input,select,video,canvas,svg,link",
    ))
      el.remove();
    for (const el of main.querySelectorAll("*")) {
      for (const key of Object.keys(el.attributes))
        if (/^(on|style|srcset|hidden|aria-hidden)/i.test(key))
          el.removeAttribute(key);
      if (!["A", "IMG"].includes(el.tagName)) continue;
      const attr = el.tagName === "A" ? "href" : "src",
        v = el.getAttribute(attr);
      if (!v) continue;
      let u = new URL(v, SITE_URL + p);
      if (u.pathname === "/_next/image")
        u = new URL(u.searchParams.get("url"), SITE_URL);
      if (!["http:", "https:", "mailto:"].includes(u.protocol)) {
        el.removeAttribute(attr);
        continue;
      }
      if (u.origin === SITE_URL && paths.has(u.pathname))
        el.setAttribute(attr, relative(html(u.pathname)) + u.hash);
      else if (
        u.origin === SITE_URL &&
        selected.includes("public" + u.pathname)
      )
        el.setAttribute(attr, relative("source/public" + u.pathname));
      else if (attr === "src") el.removeAttribute(attr);
      else el.setAttribute(attr, u.href);
    }
    let extra = "";
    if (p.endsWith("/map") && articles[p]) {
      const data = articles[p].find((f) => f.endsWith("/games.json"));
      if (data)
        extra =
          "<h2>Fixture register</h2><ol>" +
          JSON.parse(fs.readFileSync(path.join(out, "source", data)))
            .map(
              (g) =>
                '<li id="game-' +
                g.n +
                '">' +
                escape(
                  g.date +
                    " · Liverpool " +
                    g.lfc +
                    "–" +
                    g.opp +
                    " " +
                    g.opponent +
                    " · " +
                    g.ground +
                    " · " +
                    g.competition,
                ) +
                "</li>",
            )
            .join("") +
          "</ol>";
      for (const file of articles[p].filter((f) => f.endsWith(".md"))) {
        const [heading, ...paragraphs] = fs
          .readFileSync(path.join(out, "source", file), "utf8")
          .trim()
          .split(/\n\n+/);
        extra +=
          "<h2>" +
          escape(heading.replace(/^# /, "")) +
          "</h2>" +
          paragraphs.map((t) => "<p>" + escape(t) + "</p>").join("");
      }
    }
    if (/\s(?:href|src)="\//.test(main.outerHTML))
      throw Error("Unconverted local URL " + p);
    pages.push({
      url: SITE_URL + p,
      title,
      file: html(p),
      sources: articles[p] || [],
      image: doc
        .querySelector('meta[property="og:image"]')
        ?.getAttribute("content"),
      canonical: doc.querySelector("link[rel=canonical]")?.getAttribute("href"),
    });
    write(
      html(p),
      shell(
        title,
        '<a href="' +
          relative("catalogue.html") +
          '">Full catalogue</a>' +
          main.outerHTML +
          extra,
      ),
    );
  }
}
function shell(title, body) {
  return (
    '<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    escape(title) +
    "</title><style>body{margin:auto;padding:1rem;max-width:44rem;line-height:1.6;background:#fffaf0;color:#241e1b;font:1.2rem/1.6 Georgia,serif;overflow-wrap:anywhere}img{max-width:100%;height:auto}a{color:#94212b}li,section{margin-block:1em}table{display:block;overflow:auto}</style><body>" +
    body +
    "</body></html>"
  );
}
await Promise.all(Array.from({ length: 4 }, worker));
pages.sort((a, b) => a.url.localeCompare(b.url));
write(
  "catalogue.html",
  shell(
    "The Liverpool Brief",
    "<h1>The Liverpool Brief</h1><ol>" +
      pages
        .map(
          (x) =>
            '<li><a href="' + x.file + '">' + escape(x.title) + "</a></li>",
        )
        .join("") +
      "</ol>",
  ),
);
write(
  "register.json",
  JSON.stringify(
    {
      revision,
      created: new Date().toISOString(),
      node: process.version,
      pages,
    },
    null,
    2,
  ),
);
write(
  "README.txt",
  "Private preservation copy. Open catalogue.html without a server. Interactive tools are static. External references need a connection. Source and credits are under source/. Verify with shasum -a 256 -c SHA256SUMS. For a local rebuild use Node " +
    process.version +
    " in source/, npm ci, npm run build, npm start. Optional newsletter and hosting settings are excluded. The original revision is " +
    revision +
    ".\n",
);
const entries = fs
  .readdirSync(out, { recursive: true })
  .filter((f) => fs.statSync(path.join(out, f)).isFile())
  .sort();
write(
  "SHA256SUMS",
  entries
    .map(
      (f) =>
        createHash("sha256")
          .update(fs.readFileSync(path.join(out, f)))
          .digest("hex") +
        "  " +
        f +
        "\n",
    )
    .join(""),
);
console.log(revision, pages.length, "pages", entries.length, "files");
