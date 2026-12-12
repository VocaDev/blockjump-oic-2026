import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";
import { isHttpsRequest, withSession } from "./server";
import type { Me } from "./types";

const req = (url: string, headers: Record<string, string> = {}) => new NextRequest(url, { headers });
const me: Me = { id: "u-a-admin", email: "a@b.c", role: "issuer_admin", orgId: "o", orgName: "O" };
const cookie = (r: NextRequest) => withSession(r, NextResponse.json({}), me, "tok").headers.get("set-cookie") ?? "";

describe("session cookie (S5)", () => {
  it("is not Secure on plain http://localhost (Safari would drop it)", () => {
    expect(isHttpsRequest(req("http://localhost:3000/api/auth/login"))).toBe(false);
    const c = cookie(req("http://localhost:3000/api/auth/login"));
    expect(c).not.toMatch(/secure/i);
    expect(c).toMatch(/HttpOnly/i);
    expect(c).toMatch(/SameSite=lax/i);
  });
  it("is Secure on https, direct or behind a proxy", () => {
    expect(cookie(req("https://ura.example/api/auth/login"))).toMatch(/Secure/i);
    expect(cookie(req("http://web:3000/api/auth/login", { "x-forwarded-proto": "https" }))).toMatch(/Secure/i);
    expect(cookie(req("http://web:3000/api/auth/login", { "x-forwarded-proto": "https,http" }))).toMatch(/Secure/i);
  });
  it("a proxy saying http keeps it off", () => {
    expect(cookie(req("https://x/api", { "x-forwarded-proto": "http" }))).not.toMatch(/secure/i);
  });
});

describe("session cookie in production (fail closed)", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("is Secure on a public host even when the proxy sends no x-forwarded-proto", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(cookie(req("http://web:3000/api/auth/login", { host: "ura.example.com" }))).toMatch(/Secure/i);
    expect(cookie(req("http://web:3000/api/auth/login", { host: "192.168.1.20:3000" }))).toMatch(/Secure/i);
  });
  it("stays plain on localhost, 127.0.0.1 and ::1 (the local http demo)", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const host of ["localhost:3000", "127.0.0.1:3000", "[::1]:3000"])
      expect(cookie(req("http://web:3000/api/auth/login", { host }))).not.toMatch(/secure/i);
  });
  it("follows the forwarded host behind a proxy, and COOKIE_SECURE overrides", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(cookie(req("http://web:3000/x", { host: "localhost:3000", "x-forwarded-host": "ura.example.com" }))).toMatch(/Secure/i);
    vi.stubEnv("COOKIE_SECURE", "0");
    expect(cookie(req("http://web:3000/x", { host: "ura.example.com" }))).not.toMatch(/secure/i);
  });
  it("outside production only https makes it Secure", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(cookie(req("http://web:3000/x", { host: "ura.example.com" }))).not.toMatch(/secure/i);
  });
});
