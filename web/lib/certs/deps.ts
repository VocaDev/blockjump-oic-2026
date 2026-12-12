// Wiring for the route handlers (server only): one Pool, one Registry with the Postgres index.
import { NextResponse } from "next/server";
import { RegistryError } from "@/lib/registry/errors";
import { registryFromEnv } from "@/lib/registry/client";
import { PgTarIndex } from "@/lib/db/tar-index";
import { getPool } from "@/lib/db/pool";
import { apiError } from "@/lib/api/server";
import { getSetting, PROFILE_CERT_KEY, PROFILE_ISSUER_KEY } from "@/lib/seed/settings";
import { HttpError, type Deps } from "./service";

const g = globalThis as unknown as { __uraDeps?: Deps };

/** Profile TAR ids: the environment wins, otherwise what the seed stored in the database. */
export async function getDeps(): Promise<Deps> {
  if (!g.__uraDeps) {
    const pool = getPool();
    const stored = async (key: string) => getSetting(pool, key).catch(() => null);
    const certProfileTar = process.env.CERT_PROFILE_TAR || (await stored(PROFILE_CERT_KEY));
    const issuerProfileTar = process.env.ISSUER_PROFILE_TAR || (await stored(PROFILE_ISSUER_KEY));
    if (!certProfileTar || !issuerProfileTar)
      throw new HttpError(500, "config_missing", "Profile TARs are not set: run `node scripts/seed.mjs` (or set CERT_PROFILE_TAR and ISSUER_PROFILE_TAR)");
    g.__uraDeps = {
      pool,
      registry: registryFromEnv(new PgTarIndex(pool)),
      certProfileTar,
      issuerProfileTar,
      verifyBase: process.env.NEXT_PUBLIC_VERIFY_BASE || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000",
      rpcUrl: process.env.NEXT_PUBLIC_RPC_URL ?? "http://localhost:8545",
      explorerBase: process.env.NEXT_PUBLIC_EXPLORER_BASE || undefined,
    };
  }
  return g.__uraDeps;
}

/** Runs a handler body; maps our errors to the API's {error:{code,message}} shape. */
export function guarded(run: (d: Deps) => Promise<NextResponse>): Promise<NextResponse> {
  return handleServiceErrors(async () => run(await getDeps()));
}

export async function handleServiceErrors(run: () => NextResponse | Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await run();
  } catch (e) {
    if (e instanceof HttpError) return apiError(e.status, e.code, e.message);
    if (e instanceof RegistryError) return apiError(502, e.code, e.message);
    throw e;
  }
}
