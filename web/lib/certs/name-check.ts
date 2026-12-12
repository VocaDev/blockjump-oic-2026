// Candidate-name check for the single verify page. A verifier types the name printed on the paper;
// we answer match / no match and NOTHING else: never the stored name, the salt or the date of birth.
import { audit } from "@/lib/auth/service";
import { createLimiter } from "@/lib/api/rate-limit";
import { sameName } from "@/lib/tar";
import { HttpError, type Deps } from "./service";

const WINDOW = 10 * 60_000;
const perCodeAndIp = createLimiter(5, WINDOW);
const perCode = createLimiter(20, WINDOW); // IP headers can be spoofed: cap each code overall too

/** Counts one attempt; false when this code or this IP+code is over its limit. */
/** ip null = unknown client: only the per-code cap applies, so one client cannot lock everyone out of a shared bucket. */
export const allowNameCheck = (code: string, ip: string | null) => (ip === null || perCodeAndIp.take(`${code}|${ip}`)) && perCode.take(code);

export async function checkHolderName(d: Deps, code: string, name: string, ip: string | null): Promise<{ match: boolean }> {
  const candidate = typeof name === "string" ? name.trim() : "";
  if (!candidate || candidate.length > 200) throw new HttpError(400, "bad_request", "Type the name printed on the document (up to 200 characters).");
  const { rows } = await d.pool.query<{ holder_name: string }>("SELECT holder_name FROM certificates WHERE code = $1", [code]);
  if (!rows[0]) throw new HttpError(404, "not_found", `No record for ${code}`); // before the limiter: random codes never fill it
  if (!allowNameCheck(code, ip))
    throw new HttpError(429, "rate_limited", "Too many name checks for this certificate. Try again in a few minutes.");
  const match = sameName(rows[0].holder_name, candidate); // exactly the bulk-check comparison
  await audit(d.pool, null, "public_verify", `${code}#${match ? "name_match" : "name_mismatch"}`);
  return { match };
}
