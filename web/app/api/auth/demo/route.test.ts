import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { demoEmailFor } from "@/lib/auth/demo-users";
import { POST } from "./route";

// Mock mode: the route answers from the in-memory demo store, so no database is needed.
const post = (body: unknown) =>
  POST(new NextRequest("http://localhost/api/auth/demo", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));

beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_API_MOCK", "1"); });
afterEach(() => { vi.unstubAllEnvs(); });

describe("demo login", () => {
  it("without a user it opens the first account of the role", async () => {
    const res = await post({ role: "issuer_admin" });
    expect(res.status).toBe(200);
    expect((await res.json()).email).toBe("admin@college-a.demo");
  });

  it("with a seeded demo user of that role it opens that account (the suspended College B)", async () => {
    const res = await post({ role: "issuer_admin", user: "admin@college-b.demo" });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ email: "admin@college-b.demo", orgName: "Demo College B" });
  });

  it("refuses any other email, a wrong role for the account, and odd values", async () => {
    for (const body of [
      { role: "issuer_admin", user: "someone@gmail.com" },
      { role: "issuer_admin", user: "staff@college-a.demo" }, // a seeded user, but another role
      { role: "verifier", user: "admin@college-b.demo" },
      { role: "issuer_admin", user: { email: "admin@college-b.demo" } },
      { role: "issuer_admin", user: "admin@college-b.demo' OR 1=1 --" },
    ]) {
      const res = await post(body);
      expect(res.status, JSON.stringify(body)).toBe(400);
      expect(res.headers.get("set-cookie")).toBeNull();
    }
  });
});

describe("demoEmailFor", () => {
  it("returns null for no choice, the email for an allow-listed demo user, undefined otherwise", () => {
    expect(demoEmailFor("issuer_admin")).toBeNull();
    expect(demoEmailFor("issuer_admin", "")).toBeNull();
    expect(demoEmailFor("issuer_admin", "Admin@College-B.demo")).toBe("admin@college-b.demo");
    expect(demoEmailFor("issuer_admin", "x@y.z")).toBeUndefined();
    expect(demoEmailFor("verifier", "admin@college-b.demo")).toBeUndefined();
    expect(demoEmailFor("issuer_admin", 5)).toBeUndefined();
  });
});
