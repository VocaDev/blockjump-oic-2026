// Writes check receipts to the Registry and remembers where they are. Server only.
// - The write goes through the existing Registry client: one write at a time, read back from the chain.
// - State lives in the existing `settings` key/value table under "receipt:<checkId>" (no new table or column):
//   first the payload (no personal data), then the TAR id and block time once the chain confirms.
// - A failed write NEVER fails the check: the saved check stays, the receipt shows as pending, and a retry
//   sends the SAME payload (same claimed time). A receipt already recorded is never written twice.
import type { Pool } from "pg";
import { parseTarId } from "@/lib/chain/client";
import { safeMessage } from "@/lib/chain/safe-message";
import type { CheckReceipt } from "@/lib/api/types";
import type { WriteResult } from "@/lib/registry/client";
import { ensureSettings, getSetting, PROFILE_RECEIPT_KEY, setSetting } from "@/lib/seed/settings";
import { buildReceiptTar, receiptProfile, type ReceiptPayload } from "./receipt";

export type Kv = { get(key: string): Promise<string | null>; set(key: string, value: string): Promise<void> };
export type ReceiptDeps = {
  kv: Kv;
  registry: { post(data: unknown): Promise<WriteResult> };
  explorerBase?: string;
};

export const pgKv = (pool: Pool): Kv => {
  let ready: Promise<void> | undefined;
  const init = () => (ready ??= ensureSettings(pool));
  return {
    get: async (k) => { await init(); return getSetting(pool, k); },
    set: async (k, v) => { await init(); await setSetting(pool, k, v); },
  };
};

type Recorded = Extract<CheckReceipt, { state: "recorded" }>;
type Stored = { payload: ReceiptPayload; receipt?: Omit<Recorded, "state" | "explorerUrl">; error?: string };

const keyOf = (checkId: string) => `receipt:${checkId}`;
const running = new Map<string, Promise<CheckReceipt>>();
const profileOnce = new WeakMap<Kv, Promise<string>>();

/** The receipt profile TAR: env override, else the one stored, else created once (lazily, so existing stacks need no reseed). */
async function profileTar(d: ReceiptDeps): Promise<string> {
  if (process.env.RECEIPT_PROFILE_TAR) return process.env.RECEIPT_PROFILE_TAR;
  const have = await d.kv.get(PROFILE_RECEIPT_KEY);
  if (have) return have;
  let p = profileOnce.get(d.kv);
  if (!p) {
    p = d.registry.post(receiptProfile).then(async (w) => { await d.kv.set(PROFILE_RECEIPT_KEY, w.tarId); return w.tarId; });
    profileOnce.set(d.kv, p);
    p.catch(() => profileOnce.delete(d.kv));
  }
  return p;
}

function view(d: ReceiptDeps, r: NonNullable<Stored["receipt"]>): Recorded {
  let explorerUrl: string | undefined;
  try { if (d.explorerBase) explorerUrl = `${d.explorerBase.replace(/\/+$/, "")}/address/${parseTarId(r.tarId).contract}`; } catch { /* no link */ }
  return { state: "recorded", ...r, ...(explorerUrl ? { explorerUrl } : {}) };
}

const pending = (message: string): CheckReceipt => ({ state: "pending", message });

/** Remember the payload before anything is written, so a failed write can be retried later. */
export async function planReceipt(d: ReceiptDeps, payload: ReceiptPayload): Promise<void> {
  await d.kv.set(keyOf(payload.checkId), JSON.stringify({ payload } satisfies Stored));
}

async function write(d: ReceiptDeps, checkId: string): Promise<CheckReceipt> {
  const raw = await d.kv.get(keyOf(checkId));
  if (!raw) return pending("No receipt was planned for this check");
  const st = JSON.parse(raw) as Stored;
  if (st.receipt) return view(d, st.receipt);
  try {
    const w = await d.registry.post(buildReceiptTar(await profileTar(d), st.payload));
    const receipt = { tarId: w.tarId, version: w.version, blockNumber: w.blockNumber, blockTime: w.blockTime, sha256: w.sha256 };
    // the chain has it; if only the bookkeeping fails, still report it (writing again would make a second receipt)
    await d.kv.set(keyOf(checkId), JSON.stringify({ payload: st.payload, receipt } satisfies Stored)).catch((e) => console.error("receipt state not saved", checkId, e));
    return view(d, receipt);
  } catch (e) {
    console.error("receipt write failed", checkId, e);
    const message = safeMessage(e, "The Registry did not answer");
    await d.kv.set(keyOf(checkId), JSON.stringify({ payload: st.payload, error: message } satisfies Stored)).catch(() => undefined);
    return pending(message);
  }
}

/** Write (or re-write after a failure) the receipt of one saved check. Concurrent calls share one write. */
export function attemptReceipt(d: ReceiptDeps, checkId: string): Promise<CheckReceipt> {
  const have = running.get(checkId);
  if (have) return have;
  const p = write(d, checkId).finally(() => running.delete(checkId));
  running.set(checkId, p);
  return p;
}

/** The receipt as the saved check shows it. undefined = this check has no receipt (saved before receipts existed). */
export async function getReceipt(d: ReceiptDeps, checkId: string): Promise<CheckReceipt | undefined> {
  const raw = await d.kv.get(keyOf(checkId));
  if (!raw) return undefined;
  const st = JSON.parse(raw) as Stored;
  if (st.receipt) return view(d, st.receipt);
  return pending(running.has(checkId) ? "The receipt is being written" : (st.error ?? "The receipt has not been written yet"));
}

/**
 * After a check is saved: plan the receipt and try to write it, waiting at most `budgetMs`. Never throws.
 * If the wait runs out the write goes on in the background and the saved check shows "pending" until it lands.
 */
export async function recordReceipt(d: ReceiptDeps, payload: ReceiptPayload, budgetMs = 25_000): Promise<CheckReceipt> {
  try {
    await planReceipt(d, payload);
  } catch (e) {
    console.error("receipt not planned", payload.checkId, e);
    return pending(safeMessage(e, "The receipt could not be prepared"));
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  const slow = new Promise<CheckReceipt>((r) => { timer = setTimeout(() => r(pending("The receipt is still being written")), budgetMs); });
  try {
    return await Promise.race([attemptReceipt(d, payload.checkId), slow]);
  } finally {
    clearTimeout(timer);
  }
}
