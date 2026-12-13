// Sign-in throttle: 5 attempts per email + address per 15 minutes (in memory, one process, like the name check).
// An attempt is counted before the password is checked; a successful sign-in clears the count, so only
// runs of wrong passwords reach the limit. Without a trusted client address the key is the email alone.
import { createLimiter } from "@/lib/api/rate-limit";

export const LOGIN_MAX = 5;
export const LOGIN_WINDOW_MS = 15 * 60_000;
const attempts = createLimiter(LOGIN_MAX, LOGIN_WINDOW_MS);

export const loginKey = (email: string, ip: string | null) => `${email.trim().toLowerCase().slice(0, 200)}|${ip ?? "-"}`;
export const allowLogin = (key: string, now = Date.now()) => attempts.take(key, now);
export const loginSucceeded = (key: string) => attempts.clear(key);
/** for tests */
export const loginLimiterSize = () => attempts.size();
