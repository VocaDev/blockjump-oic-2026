// Read-only JSON-RPC pass-through to the chain (plan §2): the verify page falls back to it when the
// RPC blocks the browser (CORS). The page then says "chain read via Diplomark proxy" in the Advanced panel.
// Only the read methods the verifier uses are forwarded; no writes, no batches.
import { NextResponse, type NextRequest } from "next/server";
import { apiError, readJson } from "@/lib/api/server";

const ALLOWED = new Set(["eth_chainId", "eth_call", "eth_getLogs", "eth_getBlockByNumber", "eth_getTransactionReceipt", "eth_blockNumber"]);
const upstream = () => process.env.RPC_URL || process.env.NEXT_PUBLIC_RPC_URL || "http://localhost:8545";

type RpcCall = { jsonrpc?: string; id?: unknown; method?: unknown; params?: unknown };

export async function POST(req: NextRequest) {
  const body = await readJson<RpcCall>(req);
  if (!body || Array.isArray(body) || typeof body.method !== "string" || !ALLOWED.has(body.method))
    return apiError(400, "method_not_allowed", `Only ${[...ALLOWED].join(", ")} (one call per request)`);
  if (body.params !== undefined && !Array.isArray(body.params)) return apiError(400, "bad_request", "params must be an array");
  try {
    const res = await fetch(upstream(), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: body.id ?? 1, method: body.method, params: body.params ?? [] }),
      signal: AbortSignal.timeout(4_000),
      cache: "no-store",
    });
    return new NextResponse(await res.text(), { status: res.status, headers: { "content-type": "application/json" } });
  } catch {
    return apiError(502, "chain_unreachable", "The chain did not answer");
  }
}
