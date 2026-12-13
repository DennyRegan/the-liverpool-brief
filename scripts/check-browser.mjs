import assert from "node:assert/strict";
import { chromium } from "playwright";
import axe from "axe-core";

const base = new URL(process.env.BASE_URL || "http://127.0.0.1:3000");
assert.equal(base.hostname, "127.0.0.1");
const browser = await chromium.launch();
const errors = [];
try {
  for (const width of [320, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(10000);
    page.on("pageerror", e => errors.push([width, page.url(), e.message]));
    await page.route("**/*", route =>
      new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
    async function check(path) {
      await page.waitForURL(new URL(path, base).href);
      await page.locator("main h1").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 1) errors.push([width, path, "page overflow", overflow]);
      await page.evaluate(axe.source);
      const findings = await page.evaluate(async () => {
        const result = await window.axe.run();
        return result.violations.map(v => [v.impact, v.id, v.nodes.map(n => n.target)]);
      });
      for (const finding of findings) {
        console.log(width, path, JSON.stringify(finding));
        if (["serious", "critical"].includes(finding[0])) errors.push([width, path, ...finding]);
      }
    }
    await page.goto(base.href);
    await check("/");
    await page.keyboard.press("Tab");
    assert.ok(await page.locator(".skip-link:focus").count(), "Skip link first");
    const menu = page.locator(".edition-menu summary");
    if (width === 320) {
      await menu.press("Enter");
      await page.locator('.edition-menu a[href="/looking-back"]').waitFor();
      await page.keyboard.press("Escape");
      await page.locator(".edition-menu:not([open]) summary:focus").waitFor();
      await menu.press("Enter");
    }
    const nav = page.getByRole("navigation", { name: width === 320 ? "Sections" : "Main navigation", exact: true });
    assert.equal(await nav.getByRole("link").count(), 5);
    await nav.locator('a[href="/looking-back"]').press("Enter");
    await check("/looking-back");
    await page.goBack();
    await page.waitForURL(base.href);
    await page.goto(new URL("/looking-back/seasons/1976-77", base).href);
    await check("/looking-back/seasons/1976-77");
    await page.close();
    console.log("Completed browser checks at", width);
  }
} finally {
  await browser.close();
}
assert.deepEqual(errors, []);
