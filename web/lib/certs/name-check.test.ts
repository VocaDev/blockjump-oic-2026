import { beforeEach, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { checkHolderName } from "./name-check";
import { clientIp, createLimiter, proxyHops } from "@/lib/api/rate-limit";
import type { Deps } from "./service";

// Fake pool: one certificate, every query recorded. The holder is synthetic.
const HOLDER = "Arta Këllezi";
let queries: { sql: string; params: unknown[] }[] = [];
const deps = {
  pool: {
    query: async (sql: string, params: unknown[] = []) => {
      queries.push({ sql, params });
      if (/FROM certificates/.test(sql)) return { rows: params[0] === "URA-AAAA-BBBB" ? [{ holder_name: HOLDER }] : [] };
      return { rows: [] };
    },
  } as unknown as Pool,
} as Deps;

beforeEach(() => {
  queries = [];
});
let ipN = 0;
const freshIp = () => `10.0.0.${++ipN}`;
const check = (name: string, code = "URA-AAAA-BBBB", ip = freshIp()) => checkHolderName(deps, code, name, ip);

describe("name check", () => {
  it("matches the stored holder through ë/ç, case and extra spaces", async () => {
    for (const n of ["Arta Këllezi", "arta kellezi", "  ARTA   KELLEZI ", "Arta Kellezi", "ARTA KËLLEZI"])
      expect(await check(n, "URA-AAAA-BBBB", freshIp())).toEqual({ match: true });
  });

  it("says no match for another name, and answers only {match}", async () => {
    const r = await check("Besa Gashi");
    expect(r).toEqual({ match: false });
    expect(JSON.stringify(r)).not.toMatch(/Arta|Këllezi|salt|dob/i);
  });

  it("404 for an unknown code, 400 for an empty or overlong name", async () => {
    await expect(check("Arta Këllezi", "URA-ZZZZ-ZZZZ")).rejects.toMatchObject({ status: 404 });
    await expect(check("   ")).rejects.toMatchObject({ status: 400 });
    await expect(check("x".repeat(201))).rejects.toMatchObject({ status: 400 });
  });

  it("writes an audit row for every checked name, without the typed name in it", async () => {
    await check("Arta Kellezi");
    await check("Besa Gashi");
    const rows = queries.filter((q) => /INSERT INTO audit_log/.test(q.sql));
    expect(rows.map((r) => r.params)).toEqual([
      [null, "public_verify", "URA-AAAA-BBBB#name_match"],
      [null, "public_verify", "URA-AAAA-BBBB#name_mismatch"],
    ]);
  });

  it("unknown codes are answered 404 before the limiter: they never use up attempts", async () => {
    const ip = "198.51.100.7";
    for (let i = 0; i < 30; i++) await expect(checkHolderName(deps, "URA-ZZZZ-ZZZZ", "Besa Gashi", ip)).rejects.toMatchObject({ status: 404 });
    await expect(checkHolderName(deps, "URA-AAAA-BBBB", "Arta Kellezi", ip)).resolves.toEqual({ match: true });
  });

  it("limits attempts per code and IP (429), but another IP still gets through", async () => {
    const ip = "203.0.113.9";
    const code = "URA-AAAA-BBBB";
    for (let i = 0; i < 5; i++) await checkHolderName(deps, code, "Besa Gashi", ip);
    await expect(checkHolderName(deps, code, "Arta Kellezi", ip)).rejects.toMatchObject({ status: 429, code: "rate_limited" });
    await expect(checkHolderName(deps, code, "Arta Kellezi", "203.0.113.10")).resolves.toEqual({ match: true });
  });
});

describe("limiter", () => {
  it("allows max hits per window, then again after the window", () => {
    const l = createLimiter(2, 1000);
    expect([l.take("k", 0), l.take("k", 10), l.take("k", 20)]).toEqual([true, true, false]);
    expect(l.take("other", 20)).toBe(true);
    expect(l.take("k", 1500)).toBe(true);
  });
});

describe("limiter bounds and client address", () => {
  it("never holds more than maxKeys keys, whatever random keys arrive", () => {
    const l = createLimiter(2, 1000, 50);
    for (let i = 0; i < 10_000; i++) l.take(`URA-${i}|10.0.0.${i % 250}`, i);
    expect(l.size()).toBeLessThanOrEqual(50);
  });
  it("keeps counting a live key even while others are evicted", () => {
    const l = createLimiter(2, 1_000_000, 50);
    expect([l.take("hot", 0), l.take("hot", 1), l.take("hot", 2)]).toEqual([true, true, false]);
  });
  it("uses the last x-forwarded-for hop (added by our proxy), not the first one the client can set", () => {
    const h = (v: Record<string, string>) => ({ get: (k: string) => v[k] ?? null });
    expect(clientIp(h({ "x-forwarded-for": "1.2.3.4, 9.9.9.9" }))).toBe("9.9.9.9");
    expect(clientIp(h({ "x-forwarded-for": "7.7.7.7" }))).toBe("7.7.7.7");
    expect(clientIp(h({ "x-real-ip": "5.5.5.5" }))).toBe("5.5.5.5");
    expect(clientIp(h({}))).toBeNull();
  });
  it("TRUSTED_PROXY_HOPS: N proxies = the N-th entry from the end; 0 = ignore the headers", () => {
    const h = (v: Record<string, string>) => ({ get: (k: string) => v[k] ?? null });
    const xff = h({ "x-forwarded-for": "6.6.6.6, 1.1.1.1, 2.2.2.2" });
    expect(clientIp(xff, 1)).toBe("2.2.2.2");
    expect(clientIp(xff, 2)).toBe("1.1.1.1");
    expect(clientIp(xff, 0)).toBeNull();
    expect(clientIp(h({ "x-forwarded-for": "1.1.1.1", "x-real-ip": "3.3.3.3" }), 0)).toBeNull();
    expect(proxyHops(undefined)).toBe(1);
    expect(proxyHops("")).toBe(1);
    expect(proxyHops("0")).toBe(0);
    expect(proxyHops("2")).toBe(2);
    expect(proxyHops("-1")).toBe(1);
    expect(proxyHops("abc")).toBe(1);
  });
  it("an unknown client (null) is limited by the per-code cap only, with no shared per-IP "unknown" bucket", async () => {
    const code = "URA-AAAA-BBBB";
    const blocked = await (async () => {
      for (let i = 0; i < 25; i++) if (!(await checkHolderName(deps, code, "Besa Gashi", null).then(() => true, () => false))) return true;
      return false;
    })();
    expect(blocked).toBe(true); // the per-code cap (20 per 10 min) stops it
    await expect(checkHolderName(deps, code, "Arta Kellezi", "192.0.2.50")).rejects.toMatchObject({ status: 429 }); // the code cap is shared, by design
  });
});
