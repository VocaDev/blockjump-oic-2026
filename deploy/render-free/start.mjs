// Starts the Registry (127.0.0.1 only), keeps its files in Postgres, starts the site, seeds once. See Dockerfile.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, statSync, watch, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { createRequire } from "node:module";

const require = createRequire("/srv/web/package.json");
const { Pool } = require("pg");

const DATA = process.env.REGISTRY_DATA_DIR || "/data";
const REG_PORT = 6060;
const REGISTRY_URL = `http://127.0.0.1:${REG_PORT}`;
const log = (...a) => console.log("[start]", ...a);

if (!process.env.DATABASE_URL) { console.error("[start] DATABASE_URL is not set"); process.exit(1); }
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });

// The Registry's signing key goes to the Registry only, never to the site or the seed.
const { DCAP__PrivateKey, ...appEnv } = process.env;
appEnv.REGISTRY_URL = REGISTRY_URL;

// ---- Registry files <-> Postgres -------------------------------------------------------------
await pool.query(`CREATE TABLE IF NOT EXISTS registry_files (
  name text PRIMARY KEY, content bytea NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`);

mkdirSync(DATA, { recursive: true });
{
  const { rows } = await pool.query("SELECT name, content FROM registry_files");
  for (const r of rows) { const p = join(DATA, r.name); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, r.content); }
  log(`restored ${rows.length} Registry file(s) from the database`);
}

const saved = new Map(); // name -> "size:mtime" last stored
function listFiles(dir = DATA) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(p)); else if (e.isFile()) out.push(p);
  }
  return out;
}
for (const p of listFiles()) { const s = statSync(p); saved.set(relative(DATA, p), `${s.size}:${s.mtimeMs}`); }

let syncing = Promise.resolve();
function syncNow() {
  syncing = syncing.then(async () => {
    for (const p of listFiles()) {
      const name = relative(DATA, p);
      let s; try { s = statSync(p); } catch { continue; }
      const sig = `${s.size}:${s.mtimeMs}`;
      if (saved.get(name) === sig) continue;
      await pool.query(
        `INSERT INTO registry_files (name, content) VALUES ($1, $2)
         ON CONFLICT (name) DO UPDATE SET content = EXCLUDED.content, updated_at = now()`, [name, readFileSync(p)]);
      saved.set(name, sig);
    }
  }).catch((e) => console.error("[start] Registry file backup failed (retrying):", e.message));
  return syncing;
}
let timer = null;
watch(DATA, { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(syncNow, 300); });
setInterval(syncNow, 15000).unref();

// ---- processes --------------------------------------------------------------------------------
const children = [];
function run(name, cmd, args, opts) {
  const c = spawn(cmd, args, { stdio: "inherit", ...opts });
  children.push(c);
  return c;
}
async function shutdown(code) {
  log("stopping: saving Registry files");
  await syncNow();
  for (const c of children) c.kill("SIGTERM");
  setTimeout(() => process.exit(code), 1500).unref();
}
process.on("SIGTERM", () => shutdown(0));
process.on("SIGINT", () => shutdown(0));

const registry = run("registry", "dotnet", ["Compellio.DCAP.Web.dll"], {
  cwd: "/app",
  env: { ...process.env, ASPNETCORE_URLS: REGISTRY_URL, ASPNETCORE_HTTP_PORTS: "",
         ASPNETCORE_ENVIRONMENT: process.env.ASPNETCORE_ENVIRONMENT || "Development",
         DOTNET_gcServer: "0", DOTNET_GCHeapHardLimit: process.env.DOTNET_GCHeapHardLimit || "0x8000000" },
});
registry.on("exit", (c) => { log(`Registry exited (${c})`); shutdown(1); });

const site = run("site", "node", ["--max-old-space-size=192", "/srv/web/.next/standalone/server.js"], {
  cwd: "/srv/web/.next/standalone",
  env: { ...appEnv, HOSTNAME: "0.0.0.0", PORT: process.env.PORT || "10000" },
});
site.on("exit", (c) => { log(`site exited (${c})`); shutdown(1); });

// ---- seed once ----------------------------------------------------------------------------------
const getSetting = async (k) => (await pool.query("SELECT value FROM settings WHERE key = $1", [k]).catch(() => ({ rows: [] }))).rows[0]?.value;
const done = await getSetting("seed:complete");
if (done) {
  log("already seeded. Demo codes from the first run:\n" + ((await getSetting("seed:output")) || "(not stored)"));
} else if (process.env.URA_AUTO_SEED === "0") {
  log("URA_AUTO_SEED=0: not seeding");
} else {
  log("first start: seeding the demo data (takes a few minutes on Shadownet)");
  let out = "";
  const seed = spawn("node", ["--max-old-space-size=160", "node_modules/tsx/dist/cli.mjs", "lib/seed/run.ts"], {
    cwd: "/srv/web", env: appEnv, stdio: ["ignore", "pipe", "inherit"],
  });
  seed.stdout.on("data", (d) => { process.stdout.write(d); out += d; });
  seed.on("exit", async (c) => {
    await syncNow();
    if (c !== 0) { log(`seed failed (${c}); it resumes on the next start`); return; }
    const summary = out.slice(out.indexOf("Demo certificates"));
    await pool.query(`INSERT INTO settings (key, value) VALUES ('seed:complete', now()::text), ('seed:output', $1)
                      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [summary]);
    log("seed finished and saved");
  });
}
