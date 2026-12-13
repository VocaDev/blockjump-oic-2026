// A4 integration test. Needs the stack:  docker compose up -d   (chain, registry, db)
//   npm run test:int          fails if the stack is down (REQUIRE_STACK=1)
//   npm test                  skips this file when the stack is down
//   A4_STOP_CHAIN=1 npm run test:int   also stops the real `chain` container for one test
import { execFileSync } from "node:child_process";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it, beforeAll } from "vitest";
import { Pool } from "pg";
import { createRegistry } from "./client";
import { RegistryError } from "./errors";
import { MemoryTarIndex } from "./index-store";
import { sha256Hex } from "./canonical";
import { PgTarIndex } from "@/lib/db/tar-index";
import { createChainClient, parseTarId, totalVersions } from "@/lib/chain/client";

const REGISTRY_URL = process.env.REGISTRY_URL ?? "http://localhost:6060";
const RPC_URL = process.env.RPC_URL ?? "http://localhost:8545";
const DATABASE_URL = process.env.DATABASE_URL ?? "postgres://ura:ura@localhost:5432/ura";
const REQUIRED = process.env.REQUIRE_STACK === "1";

async function reachable(url: string, init?: RequestInit) {
  try {
    await fetch(url, { ...init, signal: AbortSignal.timeout(2000) });
    return true;
  } catch {
    return false;
  }
}
const stackUp =
  (await reachable(`${REGISTRY_URL}/swagger/index.html`)) &&
  (await reachable(RPC_URL, { method: "POST", headers: { "content-type": "application/json" }, body: '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}' }));

if (REQUIRED && !stackUp) throw new Error("REQUIRE_STACK=1 but the Registry or the chain is not reachable: run `docker compose up -d`");

const run = run0(stackUp);
function run0(up: boolean) {
  return up ? describe : describe.skip;
}

const cert = (v: number, extra: Record<string, unknown> = {}) => ({
  "@type": "ura:Certificate",
  code: `URA-TEST-${Date.now().toString(36).toUpperCase()}`,
  issuerId: "ISS-A",
  programme: "Nursing Assistant (Level 4)",
  status: "active",
  supersedes: v - 1,
  run: String(Date.now()),
  ...extra,
});

run("Registry client against the real stack", () => {
  const index = new MemoryTarIndex();
  const registry = createRegistry({ registryUrl: REGISTRY_URL, rpcUrl: RPC_URL, index });
  const chain = createChainClient(RPC_URL);

  it("POST then PUT: both are read back from the chain and indexed", async () => {
    const base = cert(1);
    const v1 = await registry.post(base);
    expect(v1.version).toBe(1);
    expect(v1.readBack).toBe(true);
    expect(v1.sha256).toBe(sha256Hex(v1.raw));
    expect(v1.blockNumber).toBeGreaterThan(0);

    const v2 = await registry.put(v1.tarId, { ...base, status: "revoked", supersedes: 1, reason: "issued in error" });
    expect(v2.version).toBe(2);
    expect(v2.readBack).toBe(true);
    expect(v2.blockNumber).toBeGreaterThanOrEqual(v1.blockNumber);

    const { contract } = parseTarId(v1.tarId);
    expect(await totalVersions(chain, contract)).toBe(2);
    expect(await registry.getRaw(v1.tarId, 1)).toBe(v1.raw);
    expect(await registry.getRaw(v1.tarId, 2)).toBe(v2.raw);

    const rows = await index.versions(v1.tarId);
    expect(rows.map((r) => [r.n, r.readBackOk, r.sha256])).toEqual([
      [1, true, v1.sha256],
      [2, true, v2.sha256],
    ]);
  });

  it("the write queue serialises parallel PUTs: 4 versions, none lost or duplicated", async () => {
    const base = cert(1);
    const v1 = await registry.post(base);
    const results = await Promise.all([2, 3, 4].map((n) => registry.put(v1.tarId, { ...base, supersedes: n - 1, note: `parallel ${n}` })));
    expect(results.map((r) => r.version).sort()).toEqual([2, 3, 4]);
    expect(results.every((r) => r.readBack)).toBe(true);
    const { contract } = parseTarId(v1.tarId);
    expect(await totalVersions(chain, contract)).toBe(4);
  });

  it("a failed write does not block the next one", async () => {
    const bad = createRegistry({ registryUrl: "http://localhost:1", rpcUrl: RPC_URL, retryDelaysMs: [0, 0, 0] });
    await expect(bad.post(cert(1))).rejects.toMatchObject({ status: 502, code: "registry_unreachable" });
    await expect(bad.post(cert(1))).rejects.toBeInstanceOf(RegistryError);
    const ok = await registry.post(cert(1));
    expect(ok.readBack).toBe(true);
  });

  it("chain not reachable for the read-back: the write is an error (502), never success", async () => {
    const deadChain = createRegistry({ registryUrl: REGISTRY_URL, rpcUrl: "http://localhost:1" });
    await expect(deadChain.post(cert(1))).rejects.toMatchObject({ status: 502, code: "chain_unreachable" });
    const tar = await registry.post(cert(1));
    const tarId = tar.tarId;
    await expect(deadChain.put(tarId, cert(2))).rejects.toMatchObject({ status: 502, code: "chain_unreachable" });
  }, 60_000); // a closed port can take ~2 s per attempt on Windows

  it("Registry answers 201 to a PUT but nothing reached the chain (the v0.0.9 bug): 502 read_back_failed", async () => {
    // Fake Registry in front of the real one: POST/GET are forwarded, PUT is answered 201 and dropped.
    const server: Server = createServer(async (req, res) => {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      if (req.method === "PUT") {
        res.writeHead(201, { "content-type": "application/json" }).end('{"version":2}');
        return;
      }
      const up = await fetch(REGISTRY_URL + req.url, { method: req.method, headers: { "content-type": "application/json" }, body: chunks.length ? Buffer.concat(chunks) : undefined });
      res.writeHead(up.status, { "content-type": up.headers.get("content-type") ?? "text/plain" }).end(await up.text());
    });
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    try {
      const liar = createRegistry({ registryUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, rpcUrl: RPC_URL, index: new MemoryTarIndex(), readBackDelayMs: 50 });
      const v1 = await liar.post(cert(1));
      expect(v1.readBack).toBe(true);
      await expect(liar.put(v1.tarId, cert(2))).rejects.toMatchObject({ status: 502, code: "read_back_failed" });
      const rows = await liar.index.versions(v1.tarId);
      expect(rows.find((r) => r.n === 2)).toMatchObject({ readBackOk: false });
    } finally {
      server.close();
    }
  });

  it("rejects floats before anything is sent", async () => {
    await expect(registry.post({ grade: 9.5 })).rejects.toThrow(/integers only/);
  });

  it.skipIf(process.env.A4_STOP_CHAIN !== "1")(
    "REAL chain stopped: the Registry may still answer 201, our PUT returns 502",
    async () => {
      const cwd = new URL("../../../", import.meta.url);
      const base = cert(1);
      const v1 = await registry.post(base);
      execFileSync("docker", ["compose", "stop", "chain"], { cwd, stdio: "inherit" });
      try {
        const err = await registry.put(v1.tarId, { ...base, status: "revoked", supersedes: 1 }).catch((e) => e);
        expect(err).toBeInstanceOf(RegistryError);
        expect(err.status).toBe(502);
        expect(err.code).toBe("chain_unreachable");
      } finally {
        execFileSync("docker", ["compose", "start", "chain"], { cwd, stdio: "inherit" });
        for (let i = 0; i < 30 && !(await reachable(RPC_URL, { method: "POST", headers: { "content-type": "application/json" }, body: '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}' })); i++)
          await new Promise((r) => setTimeout(r, 1000));
      }
    },
    120_000,
  );
});

const dbUp = stackUp && (await new Pool({ connectionString: DATABASE_URL }).query("SELECT 1 FROM tar_versions LIMIT 1").then(() => true, () => false));
if (REQUIRED && !dbUp) throw new Error("REQUIRE_STACK=1 but Postgres or the tar_versions table is missing: `docker compose down -v && docker compose up -d`");

(dbUp ? describe : describe.skip)("TAR index in Postgres", () => {
  let pool: Pool;
  beforeAll(() => {
    pool = new Pool({ connectionString: DATABASE_URL });
    return () => pool.end();
  });

  it("registry writes land in tar_versions and re-recording is safe", async () => {
    const index = new PgTarIndex(pool);
    const registry = createRegistry({ registryUrl: REGISTRY_URL, rpcUrl: RPC_URL, index });
    const v1 = await registry.post(cert(1));
    const v2 = await registry.put(v1.tarId, cert(2));
    const rows = await index.versions(v1.tarId);
    expect(rows.map((r) => [r.n, r.readBackOk, r.sha256, r.blockNumber])).toEqual([
      [1, true, v1.sha256, v1.blockNumber],
      [2, true, v2.sha256, v2.blockNumber],
    ]);
    await index.record({ ...rows[0], readBackOk: true });
    expect((await index.versions(v1.tarId)).length).toBe(2);
    expect((await index.versions(v1.tarId))[0].raw).toBe(v1.raw);
  });
});
