// Wiring for the route handlers (server only): one Pool, one Registry with the Postgres index.
import { NextResponse } from "next/server";
import { RegistryError } from "@/lib/registry/errors";
import { registryFromEnv } from "@/lib/registry/client";
import { PgTarIndex } from "@/lib/db/tar-index";
import { getPool } from "@/lib/db/pool";
import { apiError } from "@/lib/api/server";
import { HttpError, type Deps } from "./service";

const g = globalThis as unknown as { __uraDeps?: Deps };

export function getDeps(): Deps {
  if (!g.__uraDeps) {
    const pool = getPool();
    const certProfileTar = process.env.CERT_PROFILE_TAR;
    const issuerProfileTar = process.env.ISSUER_PROFILE_TAR;
    if (!certProfileTar || !issuerProfileTar)
      throw new HttpError(500, "config_missing", "CERT_PROFILE_TAR and ISSUER_PROFILE_TAR are not set: run the seed and copy them from its output into .env");
    g.__uraDeps = {
      pool,
      registry: registryFromEnv(new PgTarIndex(pool)),
      certProfileTar,
      issuerProfileTar,
      verifyBase: process.env.NEXT_PUBLIC_VERIFY_BASE ?? "http://localhost:3000",
      rpcUrl: process.env.NEXT_PUBLIC_RPC_URL ?? "http://localhost:8545",
      explorerBase: process.env.NEXT_PUBLIC_EXPLORER_BASE || undefined,
    };
  }
  return g.__uraDeps;
}

/** Runs a handler body; maps our errors to the API's {error:{code,message}} shape. */
export async function guarded(run: (d: Deps) => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await run(getDeps());
  } catch (e) {
    if (e instanceof HttpError) return apiError(e.status, e.code, e.message);
    if (e instanceof RegistryError) return apiError(502, e.code, e.message);
    throw e;
  }
}
