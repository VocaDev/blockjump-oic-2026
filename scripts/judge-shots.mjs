// #73 judge run: open the pages the README names and /v/<code> for every seeded code, at phone width,
// save a screenshot of each, and print a Markdown table (verdict shown, console errors).
// Usage (from a folder where `playwright` is installed): node <repo>/scripts/judge-shots.mjs codes.txt outDir
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(process.cwd() + "/");
const { chromium } = require("playwright");

const [codesFile, out] = process.argv.slice(2);
const base = process.env.BASE_URL || "http://localhost:3000";
mkdirSync(out, { recursive: true });
const codes = readFileSync(codesFile, "utf8").split(/\s+/).filter(Boolean);
const pages = [["home", "/"], ["login", "/login"], ["verify", "/v"], ["readme-example", "/v/ura%207k2m%209qxd"], ...codes.map((c) => [c, `/v/${c}`])];

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
console.log("\n### Pages (375 px wide)\n\n| Page | HTTP | Verdict / heading | Console errors | Horizontal scroll |\n|---|---|---|---|---|");
let bad = 0;
for (const [name, path] of pages) {
  const p = await ctx.newPage();
  const errors = [];
  p.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 80)));
  const res = await p.goto(base + path, { waitUntil: "networkidle" }).catch((e) => ({ status: () => String(e).slice(0, 40) }));
  if (path.startsWith("/v/")) await p.waitForSelector("section[data-verdict]", { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(500);
  const info = await p.evaluate(() => {
    const v = document.querySelector("section[data-verdict]")?.getAttribute("data-verdict");
    const h = document.querySelector(".vr-verdict h1, .vr-verdict h2, h1, h2")?.textContent?.trim();
    return { text: [v, h].filter(Boolean).join(": ").slice(0, 70), scroll: document.documentElement.scrollWidth > innerWidth };
  });
  await p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  const status = typeof res?.status === "function" ? res.status() : "?";
  if (String(status) !== "200" && !name.startsWith("URA-ZZZZ")) bad++;
  console.log(`| \`${path}\` | ${status} | ${info.text || "?"} | ${errors.length ? errors.join("; ") : "none"} | ${info.scroll ? "**yes**" : "no"} |`);
  await p.close();
}
await browser.close();
process.exit(bad ? 1 : 0);
