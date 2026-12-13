// Sign-in throttle (in memory, one process, like the name check). An attempt is counted before the password
// is checked; a successful sign-in clears the counts, so only runs of wrong passwords reach a limit.
//  - per email + address: 5 per 15 minutes. The address comes from x-forwarded-for (TRUSTED_PROXY_HOPS); with
//    no trusted proxy (hops = 0) it is null and this becomes a per-email limit.
//  - per email alone: 20 per 15 minutes, whatever the address. Where the app is reachable without a proxy of ours
//    in front, a client can send any x-forwarded-for it likes, so the first limit alone could be walked around.
// Trade-off: someone who knows an email can lock that account's sign-in for up to 15 minutes. No password is revealed.
import { createLimiter } from "@/lib/api/rate-limit";

export const LOGIN_MAX = 5;
export const LOGIN_EMAIL_MAX = 20;
export const LOGIN_WINDOW_MS = 15 * 60_000;
const perAddress = createLimiter(LOGIN_MAX, LOGIN_WINDOW_MS);
const perEmail = createLimiter(LOGIN_EMAIL_MAX, LOGIN_WINDOW_MS);

const norm = (email: string) => email.trim().toLowerCase().slice(0, 200);
const addressKey = (email: string, ip: string | null) => `${norm(email)}|${ip ?? "-"}`;

/** true = go on and check the password (the attempt is counted); false = answer 429 */
export function allowLogin(email: string, ip: string | null, now = Date.now()): boolean {
  if (!perAddress.take(addressKey(email, ip), now)) return false;
  return perEmail.take(norm(email), now);
}
export function loginSucceeded(email: string, ip: string | null): void {
  perAddress.clear(addressKey(email, ip));
  perEmail.clear(norm(email));
}
