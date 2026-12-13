// In-memory attempt limiter (one process; good enough for the name check, resets on restart).
// The key map is hard-capped: when full, the least recently used key is dropped (O(1)), so random
// keys can never make the map, or the work per call, grow without bound.
export function createLimiter(max: number, windowMs: number, maxKeys = 5000) {
  const hits = new Map<string, number[]>(); // insertion order = least recently used first
  return {
    /** true = allowed (and counted), false = over the limit */
    take(key: string, now = Date.now()): boolean {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      hits.delete(key);
      const allowed = recent.length < max;
      if (allowed) recent.push(now);
      hits.set(key, recent);
      if (hits.size > maxKeys) hits.delete(hits.keys().next().value as string);
      return allowed;
    },
    /** forget a key (a successful sign-in) */
    clear: (key: string) => { hits.delete(key); },
    size: () => hits.size,
  };
}

/**
 * The client address for rate limiting, or null when it cannot be told.
 * `hops` = how many proxies of ours sit in front of the app (env TRUSTED_PROXY_HOPS, default 1): the client
 * is then the entry that many places from the END of x-forwarded-for (earlier entries are client-supplied).
 * 0 = trust no proxy header; there is no socket address in a route handler, so the answer is null.
 * null means "key by code only" (the per-code cap), never one shared per-IP bucket.
 */
export function clientIp(h: { get(name: string): string | null }, hops = proxyHops()): string | null {
  if (hops <= 0) return null;
  const xff = h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return xff?.at(-hops) ?? xff?.[0] ?? h.get("x-real-ip")?.trim() ?? null;
}

export function proxyHops(env: string | undefined = process.env.TRUSTED_PROXY_HOPS): number {
  const n = env === undefined || env.trim() === "" ? 1 : Number(env);
  return Number.isInteger(n) && n >= 0 && n <= 10 ? n : 1;
}
