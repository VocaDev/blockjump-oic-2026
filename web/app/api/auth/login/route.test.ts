import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

// Mock mode: the route answers from the in-memory demo store, so no database is needed.
const post = (email: string, password: string, ip = "203.0.113.7") =>
  POST(new NextRequest("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify({ email, password }),
  }));

beforeEach(() => { vi.stubEnv("NEXT_PUBLIC_API_MOCK", "1"); });
afterEach(() => { vi.unstubAllEnvs(); });

describe("sign-in throttle", () => {
  it("answers 429 after 5 wrong passwords for the same email and address, with a code the UI translates", async () => {
    const email = "staff@college-a.demo";
    const codes: number[] = [];
    for (let i = 0; i < 6; i++) codes.push((await post(email, "wrong", "198.51.100.1")).status);
    expect(codes).toEqual([401, 401, 401, 401, 401, 429]);
    const blocked = await post(email, "demo1234", "198.51.100.1"); // even the right password waits
    expect(blocked.status).toBe(429);
    expect((await blocked.json()).error.code).toBe("login_rate_limited");
  });

  it("another address, or another email, is not affected", async () => {
    for (let i = 0; i < 6; i++) await post("admin@college-a.demo", "wrong", "198.51.100.2");
    expect((await post("admin@college-a.demo", "demo1234", "198.51.100.3")).status).toBe(200);
    expect((await post("staff@college-a.demo", "demo1234", "198.51.100.2")).status).toBe(200);
  });

  it("a successful sign-in clears the count", async () => {
    const email = "admin@college-a.demo";
    for (let i = 0; i < 4; i++) await post(email, "wrong", "198.51.100.4");
    expect((await post(email, "demo1234", "198.51.100.4")).status).toBe(200);
    for (let i = 0; i < 4; i++) expect((await post(email, "wrong", "198.51.100.4")).status).toBe(401);
  });

  it("rotating x-forwarded-for does not get around the limit: 20 failures per email, then 429", async () => {
    const email = "nobody@college-a.demo";
    const codes: number[] = [];
    for (let i = 0; i < 22; i++) codes.push((await post(email, "wrong", `192.0.2.${i + 1}`)).status);
    expect(codes.slice(0, 20).every((c) => c === 401)).toBe(true);
    expect(codes.slice(20)).toEqual([429, 429]);
  });

  it("wrong password is 401 with the bad_credentials code (translated in the UI)", async () => {
    const r = await post("staff@college-a.demo", "nope", "198.51.100.5");
    expect(r.status).toBe(401);
    expect((await r.json()).error.code).toBe("bad_credentials");
  });
});
