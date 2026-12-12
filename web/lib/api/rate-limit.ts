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
    size: () => hits.size,
  };
}

/**
 * The client address for rate limiting. Behind our own proxy the LAST x-forwarded-for entry is the one
 * that proxy added (earlier entries are whatever the client sent); with no proxy the header is absent and
 * everyone shares "unknown", which the per-code cap still bounds.
 */
export function clientIp(h: { get(name: string): string | null }): string {
  const xff = h.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return xff?.at(-1) || h.get("x-real-ip")?.trim() || "unknown";
}
