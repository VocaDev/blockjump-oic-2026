// Refreshes the real screenshots on the landing page (web/public/landing/*.webp, #87).
// Needs: the stack with seed data (`docker compose up -d`), the web app on :3000, Playwright, and Python with Pillow.
//   node scripts/landing-shots.mjs URA-XXXX-XXXX     (a "valid" code from `docker compose logs seed`)
// Phone: /v/<code> at 375 x 750 css px, 2x. Laptop: /v/<code> and the school dashboard (admin@college-a.demo) at 1440 x 900.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const CODE = process.argv[2];
if (!CODE) { console.error("usage: node scripts/landing-shots.mjs <valid code>"); process.exit(1); }
const RAW = mkdtempSync(join(tmpdir(), "landing-"));
const OUT = new URL("../web/public/landing/", import.meta.url).pathname;

const b = await chromium.launch();
const ctx = (lang, opts) => b.newContext(opts).then(async (c) => { await c.addInitScript((l) => localStorage.setItem("ura_lang", l), lang); return c; });
for (const lang of ["sq", "en"]) {
  const ph = await ctx(lang, { viewport: { width: 375, height: 750 }, deviceScaleFactor: 2 });
  let p = await ph.newPage();
  await p.goto(`${BASE}/v/${CODE}?lang=${lang}`, { waitUntil: "networkidle" }); await p.waitForTimeout(4000);
  await p.screenshot({ path: `${RAW}/phone-valid-${lang}.png` });
  const y = await p.evaluate(() => { const el = [...document.querySelectorAll("a,button")].find((e) => /LinkedIn/.test(e.textContent)); return el ? el.getBoundingClientRect().top + scrollY - 16 : 480; });
  await p.screenshot({ path: `${RAW}/phone-share-${lang}.png`, fullPage: true, clip: { x: 0, y, width: 375, height: 750 } });
  await ph.close();
  const lp = await ctx(lang, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  p = await lp.newPage();
  await p.goto(`${BASE}/v/${CODE}?lang=${lang}`, { waitUntil: "networkidle" }); await p.waitForTimeout(4000);
  await p.screenshot({ path: `${RAW}/laptop-valid-${lang}.png` });
  await p.request.post(`${BASE}/api/auth/login`, { data: { email: "admin@college-a.demo", password: "demo1234" } });
  await p.goto(`${BASE}/issuer?lang=${lang}`, { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
  await p.screenshot({ path: `${RAW}/laptop-dashboard-${lang}.png` });
  await lp.close();
}
await b.close();
execFileSync("python3", ["-c", `
import glob, os, sys
from PIL import Image
raw, out = sys.argv[1], sys.argv[2]
for f in sorted(glob.glob(os.path.join(raw, "*.png"))):
    Image.open(f).convert("RGB").save(os.path.join(out, os.path.basename(f)[:-4] + ".webp"), "WEBP", quality=82, method=6)
`, RAW, OUT], { stdio: "inherit" });
console.log(`landing screenshots written to ${OUT}`);
