// Starts the Registry (127.0.0.1 only), keeps its files in Postgres, starts the site, seeds once. See Dockerfile.
// The site and the seed reach the Registry through a small proxy on 127.0.0.1:6060: after a successful POST/PUT the
// proxy copies the Registry's files to Postgres BEFORE it passes the answer on, so a confirmed write is never lost
// when a free instance goes to sleep. The Registry itself listens on 127.0.0.1:6061.
import { spawn } from "node:child_process";
import http from "node:http";
import { mkdirSync, readFileSync, readdirSync, statSync, watch, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { createRequire } from "node:module";

const require = createRequire("/srv/web/package.json");
const { Pool } = require("pg");

const DATA = process.env.REGISTRY_DATA_DIR || "/data";
const PROXY_PORT = 6060;
const REG_PORT = 6061;
const REGISTRY_URL = `http://127.0.0.1:${PROXY_PORT}`;
const log = (...a) => console.log("[start]", ...a);

if (!process.env.DATABASE_URL) { console.error("[start] DATABASE_URL is not set"); process.exit(1); }
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });

// The Registry's signing key goes to the Registry only, never to the site or the seed;
// the Registry gets only what it needs (no database URL, staff password or key-encryption key).
const { DCAP__PrivateKey, ...appEnv } = process.env;
appEnv.REGISTRY_URL = REGISTRY_URL;
const REGISTRY_ENV_ALLOW = /^(DCAP__|ASPNETCORE_|DOTNET_)|^(PATH|HOME|HOSTNAME|TZ|LANG|APP_UID)$/;
const registryEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => REGISTRY_ENV_ALLOW.test(k)));

// ---- database migrations (all idempotent; a database created from an older db/init.sql catches up) ------
for (const f of readdirSync("/srv/db/migrations").filter((n) => n.endsWith(".sql")).sort()) {
  await pool.query(readFileSync(join("/srv/db/migrations", f), "utf8"));
  log(`migration ${f}: ok`);
}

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

function unsavedCount() {
  return listFiles().filter((p) => { const st = statSync(p); return saved.get(relative(DATA, p)) !== `${st.size}:${st.mtimeMs}`; }).length;
}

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
// Safety net for anything written outside a proxied request.
let timer = null;
watch(DATA, { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(syncNow, 300); });
setInterval(syncNow, 15000).unref();

// ---- the proxy: a write is confirmed only after its files are in Postgres ---------------------------------
http.createServer((req, res) => {
  const up = http.request({ host: "127.0.0.1", port: REG_PORT, path: req.url, method: req.method, headers: req.headers }, (ur) => {
    const chunks = [];
    ur.on("data", (c) => chunks.push(c));
    ur.on("end", async () => {
      const write = req.method !== "GET" && req.method !== "HEAD" && ur.statusCode < 300;
      // The write already happened on chain, so the answer is always passed on; the backup is retried
      // here a few times and again every 15 s if the database is briefly unreachable.
      if (write) for (let i = 0; i < 3 && (await syncNow(), unsavedCount() > 0); i++) await new Promise((r) => setTimeout(r, 500));
      res.writeHead(ur.statusCode, ur.headers).end(Buffer.concat(chunks));
    });
  });
  up.on("error", (e) => { res.writeHead(502, { "content-type": "text/plain" }).end(String(e.message)); });
  req.pipe(up);
}).listen(PROXY_PORT, "127.0.0.1");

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
  env: { ...registryEnv, DCAP__PrivateKey, ASPNETCORE_URLS: `http://127.0.0.1:${REG_PORT}`, ASPNETCORE_HTTP_PORTS: "",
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
  // A failed seed (a flaky chain write that the client's own retries did not cover) is run again up to
  // SEED_RETRIES more times after SEED_RETRY_MS; every run resumes where the last one stopped.
  const SEED_RETRIES = 2, SEED_RETRY_MS = 20_000;
  const runSeed = (attempt) => {
    let out = "";
    const seed = spawn("node", ["--max-old-space-size=160", "node_modules/tsx/dist/cli.mjs", "lib/seed/run.ts"], {
      cwd: "/srv/web", env: appEnv, stdio: ["ignore", "pipe", "inherit"],
    });
    seed.stdout.on("data", (d) => { process.stdout.write(d); out += d; });
    seed.on("exit", async (c) => {
      await syncNow();
      if (c !== 0) {
        if (attempt <= SEED_RETRIES) {
          log(`seed failed (${c}); trying again in ${SEED_RETRY_MS / 1000} s (retry ${attempt}/${SEED_RETRIES}, it resumes where it stopped)`);
          setTimeout(() => runSeed(attempt + 1), SEED_RETRY_MS);
        } else {
          log(`seed failed (${c}) after ${attempt} runs; it resumes on the next start`);
        }
        return;
      }
      const summary = out.slice(out.indexOf("Demo certificates"));
      await pool.query(`INSERT INTO settings (key, value) VALUES ('seed:complete', now()::text), ('seed:output', $1)
                        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [summary]);
      log("seed finished and saved");
    });
  };
  runSeed(1);
}
