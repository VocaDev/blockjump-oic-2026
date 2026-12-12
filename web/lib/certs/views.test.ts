import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { countPublicView, countsAsCheck } from "./views";

describe("countPublicView (SQL)", () => {
  it("adds one per call, in one statement, and passes the viewer's org so the owner is skipped", async () => {
    const calls: [string, unknown[]][] = [];
    const pool = { query: async (sql: string, p: unknown[] = []) => { calls.push([sql, p]); return { rows: [] }; } };
    await countPublicView(pool as never, "URA-AAAA-BBBB", null);
    await countPublicView(pool as never, "URA-AAAA-BBBB", "org-a");
    const updates = calls.filter(([s]) => /^\s*UPDATE certificates/.test(s));
    expect(updates).toHaveLength(2);
    expect(updates[0][0]).toMatch(/checked_count = checked_count \+ 1/);
    expect(updates[0][0]).toMatch(/org_id <> \$2/);
    expect(updates[0][1]).toEqual(["URA-AAAA-BBBB", null]);
    expect(updates[1][1]).toEqual(["URA-AAAA-BBBB", "org-a"]);
    // nothing but the code and an org id is ever sent: no IP, no user agent, no name
    expect(JSON.stringify(updates)).not.toMatch(/user-agent|ip|holder/i);
  });
  it("never throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(countPublicView({ query: async () => { throw new Error("db down"); } } as never, "X", null)).resolves.toBeUndefined();
  });
  it("rule: only the owning school's own views are skipped", () => {
    expect(countsAsCheck(null, "org-a")).toBe(true);
    expect(countsAsCheck("org-b", "org-a")).toBe(true);
    expect(countsAsCheck("org-a", "org-a")).toBe(false);
  });
});

describe("public record route (mock mode)", () => {
  beforeEach(() => { vi.resetModules(); process.env.NEXT_PUBLIC_API_MOCK = "1"; });
  const get = async (cookie?: string) => {
    const { GET } = await import("@/app/api/public/records/[code]/route");
    const { store } = await import("@/lib/api/mock/store");
    const code = Object.keys(store().records)[0];
    const owner = store().certs.find((c) => c.summary.code === code);
    const run = (c?: string) => GET(new NextRequest(`http://x/api/public/records/${code}`, c ? { headers: { cookie: c } } : {}), { params: Promise.resolve({ code }) });
    return { run, owner };
  };

  it("counts a public check and not the school's own staff", async () => {
    const { run, owner } = await get();
    expect(owner, "mock data has a certificate with a public record").toBeTruthy();
    const before = owner!.summary.checkedCount ?? 0;
    expect((await run()).status).toBe(200);
    expect(owner!.summary.checkedCount).toBe(before + 1);
    expect(owner!.summary.lastCheckedAt).toBeTruthy();
    const staff = owner!.orgId === "org-a" ? "u-a-staff" : "u-b-staff";
    await run(`ura_session=mock:${staff}`);
    expect(owner!.summary.checkedCount).toBe(before + 1);
    // another school's staff is just another verifier
    const other = owner!.orgId === "org-a" ? "u-b-staff" : "u-a-staff";
    await run(`ura_session=mock:${other}`);
    expect(owner!.summary.checkedCount).toBe(before + 2);
  });
});
