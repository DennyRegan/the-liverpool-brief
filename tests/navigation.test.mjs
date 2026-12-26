import test from "node:test";
import assert from "node:assert/strict";
import { sections, parentSection } from "../lib/navigation.ts";
import { getPublicSitemap } from "../lib/content/sitemap.ts";
import { tools, explorePath } from "../lib/explore.ts";
test("The five sections account for every supporter tool and have unique destinations", () => {
  const routes = sections.flatMap((s) => s.links.map(([h]) => h));
  assert.equal(new Set(routes).size, routes.length);
  for (const tool of Object.keys(tools))
    assert.ok(routes.includes(explorePath(tool)), tool);
  assert.deepEqual(
    sections.map((s) => s.label),
    [
      "The Magazine",
      "The History",
      "The Matches",
      "The People",
      "My Liverpool",
    ],
  );
  const sitemap = new Set(
    getPublicSitemap(process.cwd(), {
      SENDER_PUBLIC_ACCOUNT_ID: "abc123",
      SENDER_NEWSLETTER_FORM_ID: "form1",
      SENDER_NEWSLETTER_FORM_URL: "https://stats.sender.net/forms/form1/view",
    }).map((item) => new URL(item.url).pathname),
  );
  for (const url of routes) {
    const path = url.split(/[?#]/)[0];
    assert.ok(
      sitemap.has(path) ||
        ["/library/annual", "/offline.html", "/my-liverpool"].includes(path),
      path,
    );
  }
  for (const path of sitemap) {
    if (["/", "/about", "/library"].includes(path)) continue;
    assert.ok(parentSection(path), path);
  }
  assert.equal(parentSection("/players/ian-rush").href, "/people");
  assert.equal(
    parentSection("/looking-back/explore/quiz").href,
    "/my-liverpool",
  );
  assert.equal(parentSection("/archive/a-feature").href, "/magazine");
  assert.equal(parentSection("/archive/a-feature", true).href, "/looking-back");
  assert.equal(parentSection("/looking-back/explore/finder", true).href, "/matches");
  assert.equal(parentSection("/players/ian-rush", true).href, "/people");
  assert.equal(
    parentSection("/looking-back/on-this-day/previous").href,
    "/looking-back",
  );
  assert.equal(parentSection("/looking-back/explore/finder").href, "/matches");
});
